import { Clock, Trash2 } from 'lucide-react';
import api from '@/lib/axios';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';

export default function ReportHistory({ history, historyLoading, loadPreviousReport }) {
  const queryClient = useQueryClient();

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    try {
      await api.delete(`/reports/${id}`);
      queryClient.invalidateQueries(['reportHistory']);
      toast.success('Report deleted successfully');
    } catch (error) {
      toast.error('Failed to delete report');
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 p-6">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2"><Clock className="w-5 h-5" /> Report History</h2>
      <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
        {historyLoading ? <p className="text-sm text-gray-500">Loading history...</p> : (
          history?.map(report => (
            <div 
              key={report.id} 
              onClick={() => loadPreviousReport(report)}
              className="p-3 border rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex justify-between items-center group"
            >
              <div className="overflow-hidden">
                <p className="text-sm font-semibold truncate">{report.fileName || report.original_name || "Medical Report"}</p>
                <p className="text-xs text-gray-500 mt-1">{new Date(report.createdAt || report.created_at).toLocaleDateString()}</p>
              </div>
              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                {(!report.analysis || report.analysis === 'null') && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); loadPreviousReport(report, true); }}
                    className="p-2 text-primary hover:text-primary/80"
                    title="Retry Analysis"
                  >
                    <span className="text-xs font-semibold">Retry</span>
                  </button>
                )}
                <button 
                  onClick={(e) => handleDelete(e, report.id)}
                  className="p-2 text-gray-400 hover:text-red-500"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
        {history?.length === 0 && <p className="text-sm text-gray-500">No previous reports found.</p>}
      </div>
    </div>
  );
}
