import { useState } from 'react';
import api from '@/lib/axios';
import { FileSearch } from 'lucide-react';
import { toast } from 'sonner';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import ReportUpload from '@/components/reports/ReportUpload';
import ReportHistory from '@/components/reports/ReportHistory';
import ReportAnalysis from '@/components/reports/ReportAnalysis';

export default function MedicalReports() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progressText, setProgressText] = useState('');
  const [result, setResult] = useState(null);
  const [currentReportId, setCurrentReportId] = useState(null);
  const queryClient = useQueryClient();

  const { data: history, isLoading: historyLoading } = useQuery({
    queryKey: ['reportHistory'],
    queryFn: async () => {
      const { data } = await api.get('/reports');
      return data.reports;
    }
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please upload a report file');
      return;
    }

    setLoading(true);
    setProgressText('Uploading...');

    const formData = new FormData();
    formData.append('report', file);

    let progressStep = 0;
    const progressStages = [
      'Extracting text...',
      'Analyzing report...',
      'Generating insights...',
      'Finalizing...'
    ];
    
    const progressInterval = setInterval(() => {
      if (progressStep < progressStages.length) {
        setProgressText(progressStages[progressStep]);
        progressStep++;
      }
    }, 4000);

    try {
      const response = await api.post('/reports/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 180000 
      });
      clearInterval(progressInterval);
      
      const analysis = response.data.analysis;
      setResult(analysis);
      setCurrentReportId(response.data.reportId);
      queryClient.invalidateQueries(['reportHistory']);
      
      const isFallback = analysis.summary && analysis.summary.includes('could not be fully analyzed');
      if (isFallback) {
        toast.error('Analysis was incomplete due to an AI timeout. You can retry.');
        // Do not clear file so user can retry if they want to re-upload, 
        // though they can also just use the retry button since reportId is saved.
      } else {
        toast.success('Report analyzed successfully');
        setFile(null);
      }
    } catch (error) {
      console.error(error);
      const serverMessage = error.response?.data?.message || error.message || 'Analysis failed. Please try again.';
      toast.error(serverMessage);
      // We do NOT clear result or file on error, preserving UI state
    } finally {
      clearInterval(progressInterval);
      setLoading(false);
      setProgressText('');
    }
  };

  const handleRetry = async () => {
    if (!currentReportId) {
      toast.error('No saved report available to retry. Please upload again.');
      return;
    }

    setLoading(true);
    setProgressText('Retrying analysis...');
    try {
      const response = await api.post(`/reports/${currentReportId}/retry`);
      const analysis = response.data.analysis;
      setResult(analysis);
      queryClient.invalidateQueries(['reportHistory']);
      
      const isFallback = analysis.summary && analysis.summary.includes('could not be fully analyzed');
      if (isFallback) {
        toast.error('Retry completed, but analysis is still incomplete.');
      } else {
        toast.success('Report analyzed successfully on retry!');
        setFile(null); // Clear file since we succeeded
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Analysis retry failed.');
    } finally {
      setLoading(false);
      setProgressText('');
    }
  };

  const loadPreviousReport = async (report, isRetry = false) => {
    setCurrentReportId(report.id);
    if (isRetry) {
      setLoading(true);
      setProgressText('Retrying analysis...');
      try {
        const response = await api.post(`/reports/${report.id}/retry`);
        setResult(response.data.analysis);
        queryClient.invalidateQueries(['reportHistory']);
        toast.success('Report analyzed successfully');
      } catch (error) {
        console.error(error);
        toast.error(error.response?.data?.message || 'Analysis retry failed.');
      } finally {
        setLoading(false);
        setProgressText('');
      }
      return;
    }

    try {
      const analysisJson = typeof report.analysis === 'string' ? JSON.parse(report.analysis) : report.analysis;
      setResult({
        ...analysisJson,
        summary: analysisJson?.summary || report.summary || "No summary available."
      });
    } catch (e) {
      toast.error("Failed to parse previous report data.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white tracking-tight flex items-center justify-center gap-3">
          <FileSearch className="h-10 w-10 text-primary" />
          Medical Reports Analyzer
        </h1>
        <p className="mt-4 text-lg text-gray-500 dark:text-gray-400">
          Upload a medical report (PDF or Image) to extract insights using AI.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="w-full lg:w-1/3 space-y-6">
          <ReportUpload 
            file={file} 
            setFile={setFile} 
            loading={loading} 
            progressText={progressText}
            onSubmit={handleSubmit} 
          />
          <ReportHistory 
            history={history} 
            historyLoading={historyLoading} 
            loadPreviousReport={loadPreviousReport} 
          />
        </div>

        <div className="w-full lg:w-2/3">
          <ReportAnalysis 
            result={result} 
            loading={loading} 
            progressText={progressText}
            onRetry={handleRetry}
            canRetry={!!currentReportId}
          />
        </div>
      </div>
    </div>
  );
}
