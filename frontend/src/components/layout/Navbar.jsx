import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Moon, Sun, Stethoscope, Activity } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const location = useLocation();

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Disease Predictor', path: '/disease-predictor', icon: <Activity className="w-4 h-4 mr-2" /> },
    { name: 'Hospital Finder', path: '/hospital-finder' },
    { name: 'Medical Reports', path: '/medical-reports' },
    { name: 'BMI Analyzer', path: '/bmi-analyzer' }
  ];

  return (
    <nav className="sticky top-0 z-50 w-full glass border-b border-border/40">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-gradient-brand p-2 rounded-xl text-white shadow-lg">
              <Activity className="w-6 h-6" />
            </div>
            <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-600 to-blue-600 dark:from-teal-400 dark:to-blue-400 tracking-tight">
              PharmaCare
            </span>
          </Link>

          <div className="flex-1"></div>

          <div className="hidden md:flex items-center gap-6">
            <div className="flex items-center space-x-6 mr-4">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link key={link.name} to={link.path} className={`flex items-center text-sm font-medium transition-colors ${isActive ? 'text-teal-600 dark:text-teal-400' : 'text-slate-600 hover:text-teal-600 dark:text-slate-300 dark:hover:text-teal-400'}`}>
                    {link.icon && link.icon}
                    {link.name}
                  </Link>
                );
              })}
            </div>

            <div className="flex items-center gap-4 border-l border-border pl-6">
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="p-2 text-slate-500 hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400 transition-colors"
                aria-label="Toggle Theme"
              >
                {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>

              {user ? (
                <div className="relative group">
                  <Link to="/profile" className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-full bg-gradient-brand p-[2px]">
                      <div className="w-full h-full rounded-full border-2 border-white dark:border-slate-900 overflow-hidden bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-teal-600 font-bold">
                        {user.name.charAt(0)}
                      </div>
                    </div>
                  </Link>
                </div>
              ) : (
                <Button asChild className="bg-teal-600 hover:bg-teal-700 text-white rounded-xl shadow-lg shadow-teal-500/30">
                  <Link to="/login">Sign In</Link>
                </Button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4 md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {isMenuOpen && (
        <div className="md:hidden glass absolute top-full left-0 w-full border-b border-border shadow-2xl animate-in slide-in-from-top-2">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`block px-3 py-2 rounded-md text-base font-medium ${isActive ? 'text-teal-600 bg-teal-50 dark:bg-teal-900/20' : 'text-slate-700 hover:text-teal-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'}`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  <div className="flex items-center">
                    {link.icon && link.icon}
                    {link.name}
                  </div>
                </Link>
              );
            })}
            {user ? (
              <>
                <Link
                  to="/profile"
                  className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-teal-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                  onClick={() => setIsMenuOpen(false)}
                >
                  My Profile
                </Link>
                <button
                  onClick={() => { logout(); setIsMenuOpen(false); }}
                  className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="block px-3 py-2 rounded-md text-base font-medium text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/20"
                onClick={() => setIsMenuOpen(false)}
              >
                Sign In
              </Link>
            )}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="flex items-center w-full px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <><Sun className="w-5 h-5 mr-3" /> Light Mode</> : <><Moon className="w-5 h-5 mr-3" /> Dark Mode</>}
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
