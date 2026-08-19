import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { FileText, UploadCloud, ArrowRight } from 'lucide-react';

export default function ReportUpload({ file, setFile, loading, progressText, onSubmit }) {
  const onDrop = useCallback(acceptedFiles => {
    if (acceptedFiles && acceptedFiles[0]) {
      setFile(acceptedFiles[0]);
    }
  }, [setFile]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg'],
      'application/pdf': ['.pdf']
    },
    maxSize: 5 * 1024 * 1024,
    multiple: false
  });

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 p-6">
      <h2 className="text-lg font-semibold mb-4">Upload New Report</h2>
      <form onSubmit={onSubmit} className="space-y-4">
        <div 
          {...getRootProps()}
          className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-md cursor-pointer hover:border-primary transition-colors ${isDragActive || file ? 'bg-primary/5 border-primary' : ''}`}
        >
          <input {...getInputProps()} />
          <div className="space-y-1 text-center">
            {file ? (
              <FileText className="mx-auto h-12 w-12 text-primary" />
            ) : (
              <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
            )}
            <div className="flex text-sm text-gray-600 dark:text-gray-300 justify-center mt-2">
              <span className="font-medium text-primary">
                {file ? file.name : (isDragActive ? 'Drop file here' : 'Drag & drop a file here, or click to select')}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-2">PDF, PNG, JPG up to 5MB</p>
          </div>
        </div>
        <button
          type="submit"
          disabled={loading || !file}
          className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 transition-all"
        >
          {loading ? (
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 border-t-2 border-white rounded-full animate-spin"></div>
              {progressText || 'Analyzing...'}
            </div>
          ) : (
            <span className="flex items-center gap-2">Analyze Report <ArrowRight size={18} /></span>
          )}
        </button>
      </form>
    </div>
  );
}
