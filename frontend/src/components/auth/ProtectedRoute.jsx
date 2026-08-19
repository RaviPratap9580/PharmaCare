import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export default function ProtectedRoute({ children, requireAuth = true, adminOnly = false, redirectTo = '/dashboard' }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (import.meta.env.DEV) console.debug('[ProtectedRoute] user, loading, location:', user, loading, location.pathname);
  // Check if we have a token stored so we don't prematurely redirect while fetching user
  const hasToken = !!localStorage.getItem("token");

  if (loading && hasToken) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-slate-600 dark:text-slate-300">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  // If no user and no token, kick to login
  if (requireAuth && !user && !hasToken) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If loading is done, we have a token, but no user, it means fetching the user failed (e.g. network error)
  if (requireAuth && !loading && hasToken && !user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-slate-600 dark:text-slate-300">
        <svg className="w-16 h-16 text-red-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
        </svg>
        <h2 className="text-xl font-bold mb-2">Network Error</h2>
        <p>Could not connect to the server to verify your session. Please check your connection or try again later.</p>
        <button 
          onClick={() => window.location.reload()} 
          className="mt-6 px-4 py-2 bg-teal-600 text-white rounded hover:bg-teal-700 transition"
        >
          Retry
        </button>
      </div>
    );
  }

  if (adminOnly && String(user?.role || '').toUpperCase() !== 'ADMIN') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
