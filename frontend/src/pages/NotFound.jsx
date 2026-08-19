import { Link } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center py-20 px-4 text-center">
      <AlertCircle className="w-24 h-24 text-teal-200 dark:text-teal-900 mb-6" />
      <h1 className="text-6xl font-black text-slate-900 dark:text-white mb-4">404</h1>
      <h2 className="text-2xl font-bold text-slate-700 dark:text-slate-300 mb-2">Page Not Found</h2>
      <p className="text-slate-500 max-w-md mx-auto mb-8">
        The page you are looking for doesn't exist or has been moved.
      </p>
      <Button asChild className="bg-teal-600 hover:bg-teal-700 rounded-xl px-8 shadow-lg shadow-teal-500/20">
        <Link to="/">Back to Home</Link>
      </Button>
    </div>
  );
}
