import asyncHandler from 'express-async-handler';
import prisma from '../config/prisma.js';
import Tesseract from 'tesseract.js';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { createRequire } from 'module';
import { analyzeMedicalReport } from '../services/geminiService.js';

import { serializeBigInt } from '../utils/bigint.js';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

// @desc    Analyze Medical Report (Image/PDF)
// @route   POST /api/reports/analyze
// @access  Private
export const analyzeReport = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }

  const filePath = req.file.path;
  const fileName = req.file.originalname;
  const mimeType = req.file.mimetype;
  let extractedText = '';

  const startTime = Date.now();
  console.log(`\n--- STEP 1: Upload received ---`);
  console.log(`[ReportController] Processing upload: ${fileName} (${mimeType})`);

  try {
    let processStart = Date.now();
    if (mimeType === 'application/pdf') {
      try {
        console.log("--- STEP 2: PDF parsing started ---");
        const dataBuffer = fs.readFileSync(filePath);
        const pdfData = await pdfParse(dataBuffer);
        extractedText = pdfData.text || '';
        const duration = Date.now() - processStart;
        console.log(`--- STEP 3: PDF parsing completed ---`);
        console.log(`[ReportController] Extracted ${extractedText.length} chars in ${duration}ms`);
      } catch (pdfError) {
        console.error("[ReportController] PDF parsing error:", pdfError);
        return res.status(422).json({ success: false, message: 'Failed to extract text from PDF. It may be corrupted or encrypted.' });
      }
    } else if (mimeType.startsWith('image/')) {
      try {
        console.log("--- STEP 2: OCR started ---");
        
        // Optimize image with sharp
        console.log("[ReportController] Compressing and resizing image for faster OCR...");
        const optimizedImagePath = `${filePath}-optimized.png`;
        await sharp(filePath)
          .resize({ width: 1600, withoutEnlargement: true }) // Resize large images
          .grayscale() // Convert to grayscale for OCR accuracy and speed
          .normalize() // Improve contrast
          .toFile(optimizedImagePath);

        const { data: { text } } = await Tesseract.recognize(optimizedImagePath, 'eng');
        extractedText = text || '';
        
        // Clean up optimized temp file
        if (fs.existsSync(optimizedImagePath)) {
          fs.unlinkSync(optimizedImagePath);
        }

        const duration = Date.now() - processStart;
        console.log(`--- STEP 3: OCR completed ---`);
        console.log(`[ReportController] Extracted ${extractedText.length} chars in ${duration}ms`);
      } catch (ocrError) {
        console.error("[ReportController] OCR error:", ocrError);
        return res.status(422).json({ success: false, message: 'Failed to extract text from the image.' });
      }
    } else {
      return res.status(415).json({ success: false, message: 'Unsupported file format.' });
    }

    if (!extractedText || !extractedText.trim()) {
      return res.status(422).json({ success: false, message: 'Could not extract readable text from the file.' });
    }

    let dbStart = Date.now();
    let savedReport = null;
    
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized - User not found"
      });
    }

    console.log("req.user:", req.user);
    console.log("user id:", req.user?.id);
    console.log("parsed user id:", Number(req.user?.id));

    console.log(`[ReportController] Saving initial report to database for user: ${req.user.id}`);
    savedReport = await prisma.medicalReport.create({
      data: {
        user_id: Number(req.user.id),
        file_name: fileName,
        file_type: mimeType,
        file_path: filePath,
        extracted_text: extractedText,
      }
    });
    console.log(`[ReportController] Initial report saved in ${Date.now() - dbStart}ms`);

    console.log("--- STEP 4: AI request started ---");
    let aiStart = Date.now();
    const analysis = await analyzeMedicalReport(extractedText);
    const aiDuration = Date.now() - aiStart;
    console.log(`--- STEP 5: AI response received ---`);
    console.log(`[ReportController] AI analysis took ${aiDuration}ms`);

    if (savedReport) {
      console.log(`--- STEP 6: Analysis saved ---`);
      await prisma.medicalReport.update({
        where: { id: savedReport.id },
        data: { analysis_json: analysis }
      });
    }

    console.log(`--- STEP 7: Response returned ---`);
    console.log(`[ReportController] Total flow duration: ${Date.now() - startTime}ms\n`);
    return res.json(serializeBigInt({
      success: true,
      reportId: savedReport ? savedReport.id : null,
      fileName,
      analysis
    }));

  } catch (error) {
    console.error('[ReportController] SERVER ERROR:', error);
    if (!res.headersSent) {
      return res.status(500).json({ success: false, message: error.message || 'Failed to analyze the report.' });
    }
  }
});

// @desc    Get user's reports
// @route   GET /api/reports
// @access  Private
export const getReports = asyncHandler(async (req, res) => {
  const reports = await prisma.medicalReport.findMany({
    where: { user_id: Number(req.user.id) },
    orderBy: { created_at: 'desc' },
    select: {
      id: true,
      file_name: true,
      file_type: true,
      analysis_json: true,
      created_at: true
    }
  });

  const formatted = reports.map(r => ({
    id: r.id,
    fileName: r.file_name,
    fileType: r.file_type,
    analysis: r.analysis_json,
    createdAt: r.created_at
  }));

  res.json(serializeBigInt({ success: true, reports: formatted }));
});

// @desc    Get specific report
// @route   GET /api/reports/:id
// @access  Private
export const getReportById = asyncHandler(async (req, res) => {
  const report = await prisma.medicalReport.findUnique({
    where: { id: Number(req.params.id) }
  });

  if (!report || Number(report.user_id) !== Number(req.user.id)) {
    return res.status(404).json({ success: false, message: "Report not found" });
  }

  res.json(serializeBigInt({
    success: true,
    report: {
      id: report.id,
      fileName: report.file_name,
      fileType: report.file_type,
      analysis: report.analysis_json,
      createdAt: report.created_at
    }
  }));
});

// @desc    Delete a report
// @route   DELETE /api/reports/:id
// @access  Private
export const deleteReport = asyncHandler(async (req, res) => {
  const report = await prisma.medicalReport.findUnique({
    where: { id: Number(req.params.id) }
  });

  if (!report || Number(report.user_id) !== Number(req.user.id)) {
    return res.status(404).json({ success: false, message: "Report not found" });
  }

  // Delete file from disk if it exists
  try {
    if (fs.existsSync(report.file_path)) {
      fs.unlinkSync(report.file_path);
    }
  } catch (err) {
    console.error("Failed to delete file from disk:", err);
  }

  await prisma.medicalReport.delete({
    where: { id: Number(req.params.id) }
  });

  res.json({ success: true, message: "Report deleted successfully" });
});

// @desc    Retry AI analysis for a report
// @route   POST /api/reports/:id/retry
// @access  Private
export const retryReportAnalysis = asyncHandler(async (req, res) => {
  const report = await prisma.medicalReport.findUnique({
    where: { id: Number(req.params.id) }
  });

  if (!report || Number(report.user_id) !== Number(req.user.id)) {
    return res.status(404).json({ success: false, message: "Report not found" });
  }

  if (!report.extracted_text) {
    return res.status(422).json({ success: false, message: "No text was extracted for this report. Please upload it again." });
  }

  console.log(`[ReportController] Retrying Gemini AI analysis for report ${report.id}...`);
  try {
    const analysis = await analyzeMedicalReport(report.extracted_text);
    console.log("[ReportController] AI analysis retry received successfully.");

    console.log(`[ReportController] Updating report ${report.id} with retried analysis`);
    await prisma.medicalReport.update({
      where: { id: report.id },
      data: { analysis_json: analysis }
    });

    res.json(serializeBigInt({ success: true, analysis }));
  } catch (error) {
    console.error('[ReportController] Retry failed:', error);
    if (!res.headersSent) {
      res.status(500).json({ success: false, message: 'Gemini analysis failed during retry.' });
    }
  }
});
