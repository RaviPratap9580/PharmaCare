import { Download, AlertCircle, CheckCircle2, FileSearch, Clock, RefreshCw, Loader2 } from 'lucide-react';
import { jsPDF } from 'jspdf';

export default function ReportAnalysis({ result, loading, progressText, onRetry, canRetry }) {
  const downloadPDF = () => {
    if (!result) return;
    const doc = new jsPDF();
    let y = 10;
    doc.setFontSize(16);
    doc.text('PharmaCare - Medical Report Analysis', 10, y);
    y += 10;
    
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('Summary:', 10, y);
    y += 6;
    doc.setFont(undefined, 'normal');
    const summaryLines = doc.splitTextToSize(result.summary || "", 180);
    doc.text(summaryLines, 10, y);
    y += (summaryLines.length * 5) + 5;

    doc.setFont(undefined, 'bold');
    doc.text('Key Findings:', 10, y);
    y += 6;
    doc.setFont(undefined, 'normal');
    result.keyFindings?.forEach(f => {
      doc.text(`- ${f}`, 15, y);
      y += 6;
    });
    y += 5;

    doc.setFont(undefined, 'bold');
    doc.text('Recommendations:', 10, y);
    y += 6;
    doc.setFont(undefined, 'normal');
    result.recommendations?.forEach(r => {
      const recLines = doc.splitTextToSize(`- ${r}`, 180);
      doc.text(recLines, 15, y);
      y += (recLines.length * 5);
    });

    doc.save('Medical_Report_Analysis.pdf');
  };

  if (!result && !loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 min-h-[500px] flex flex-col items-center justify-center text-gray-500 p-8">
        <FileSearch className="w-16 h-16 mb-4 text-gray-300" />
        <p className="text-lg">No report selected</p>
        <p className="text-sm mt-2 text-center">Upload a new report or select one from your history to view the AI analysis.</p>
      </div>
    );
  }

  const isFallback = result?.summary && result.summary.includes('could not be fully analyzed');

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 min-h-[500px] flex flex-col relative overflow-hidden">
      {loading && (
        <div className="absolute inset-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Analyzing Report</h3>
          <p className="text-gray-500 dark:text-gray-400 mt-2">{progressText || 'Processing...'}</p>
        </div>
      )}

      {result && (
        <div className="p-8 flex-1">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              Analysis Results
              {isFallback && <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded-full uppercase tracking-wider font-semibold">Incomplete</span>}
            </h2>
            <div className="flex items-center gap-4">
              {canRetry && (
                <button 
                  onClick={onRetry} 
                  disabled={loading}
                  className="flex items-center gap-2 text-sm text-orange-600 hover:text-orange-700 bg-orange-50 hover:bg-orange-100 px-3 py-1.5 rounded-md transition-colors font-medium border border-orange-200"
                >
                  <RefreshCw className="w-4 h-4" /> Retry Analysis
                </button>
              )}
              <button onClick={downloadPDF} className="flex items-center gap-2 text-sm text-primary hover:underline font-medium">
                <Download className="w-4 h-4" /> Download PDF
              </button>
            </div>
          </div>
          
          <div className="space-y-6">
            {isFallback && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-start gap-3">
                <AlertCircle className="shrink-0 h-5 w-5 mt-0.5" />
                <div>
                  <p className="font-semibold">Analysis Timeout</p>
                  <p className="text-sm mt-1">The AI was unable to complete the full analysis of this document. You can click <b>Retry Analysis</b> to try again without re-uploading.</p>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-3 mb-6">
              {result.severity && (
                <div className="px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 rounded-lg text-sm font-semibold border border-red-200 dark:border-red-800 flex items-center gap-2">
                  <AlertCircle size={16} /> Severity: {result.severity}
                </div>
              )}
              {result.specialistRecommendation && (
                <div className="px-4 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg text-sm font-semibold border border-blue-200 dark:border-blue-800 flex items-center gap-2">
                  <FileSearch size={16} /> Specialist: {result.specialistRecommendation}
                </div>
              )}
            </div>

            {/* Summary */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Summary</h3>
              <p className="text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg">
                {result.summary || "Summary not available."}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Key Findings */}
              <div>
                <h3 className="text-lg font-semibold text-blue-600 mb-3 flex items-center gap-2">
                  <FileSearch size={20} /> Key Findings
                </h3>
                <ul className="space-y-2">
                  {result.keyFindings?.map((r, i) => (
                    <li key={i} className="text-blue-700 dark:text-blue-300 text-sm flex gap-2 bg-blue-50 dark:bg-blue-900/20 p-2 rounded">
                        <span className="text-blue-400">•</span> {r}
                    </li>
                  ))}
                  {(!result.keyFindings || result.keyFindings.length === 0) && (
                    <p className="text-gray-500">None detected.</p>
                  )}
                </ul>
              </div>

              {/* Abnormal Values */}
              <div>
                <h3 className="text-lg font-semibold text-red-600 mb-3 flex items-center gap-2">
                  <AlertCircle size={20} /> Abnormal Values
                </h3>
                <ul className="space-y-2">
                  {result.abnormalValues?.map((r, i) => (
                    <li key={i} className="text-red-700 dark:text-red-300 text-sm flex gap-2 bg-red-50 dark:bg-red-900/20 p-2 rounded">
                        <span className="text-red-400">•</span> {r}
                    </li>
                  ))}
                  {(!result.abnormalValues || result.abnormalValues.length === 0) && (
                    <p className="text-gray-500">None identified.</p>
                  )}
                </ul>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Recommendations */}
              <div>
                <h3 className="text-lg font-semibold text-green-600 mb-3 flex items-center gap-2">
                  <CheckCircle2 size={20} /> Recommendations
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-gray-700 dark:text-gray-300">
                  {result.recommendations?.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>

              {/* Follow Up */}
            <div>
              <h3 className="text-lg font-semibold text-purple-600 mb-3 flex items-center gap-2">
                <Clock size={20} /> Follow-Up Suggestions
              </h3>
              <ul className="list-disc pl-5 space-y-1 text-gray-700 dark:text-gray-300">
                {result.followUpSuggestions?.length > 0 ? (
                  result.followUpSuggestions.map((w, i) => <li key={i}>{w}</li>)
                ) : (
                  <li className="text-gray-500 italic">Monitor symptoms and follow up with your doctor.</li>
                )}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            {/* Precautions */}
            <div>
              <h3 className="text-lg font-semibold text-orange-600 mb-3 flex items-center gap-2">
                <AlertCircle size={20} /> Precautions
              </h3>
              <ul className="list-disc pl-5 space-y-1 text-gray-700 dark:text-gray-300">
                {result.precautions?.length > 0 ? (
                  result.precautions.map((w, i) => <li key={i}>{w}</li>)
                ) : (
                  <li className="text-gray-500 italic">No specific precautions noted.</li>
                )}
              </ul>
            </div>

            {/* Estimated Recovery Time */}
            <div>
              <h3 className="text-lg font-semibold text-teal-600 mb-3 flex items-center gap-2">
                <Clock size={20} /> Estimated Recovery Time
              </h3>
              <div className="bg-teal-50 dark:bg-teal-900/20 border border-teal-200 dark:border-teal-800 p-4 rounded-lg h-full">
                <p className="text-teal-800 dark:text-teal-300 font-medium">
                  {result.estimatedRecoveryTime || "Ongoing management may be required. Consult your doctor for an accurate timeline."}
                </p>
              </div>
            </div>
          </div>

            <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
              <p className="text-sm text-yellow-800 flex gap-2 font-medium">
                <AlertCircle className="shrink-0 h-5 w-5" />
                {result.disclaimer || "Educational purposes only. Not a medical diagnosis."}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
