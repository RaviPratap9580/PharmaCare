import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Activity, Eye, EyeOff, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await login(email, password);
      toast.success("Logged in successfully!");
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || "Invalid credentials");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-900 relative overflow-hidden">
      <div className="w-full max-w-[420px] bg-white dark:bg-slate-800 p-6 rounded-[20px] shadow-[0_12px_30px_rgba(0,0,0,0.08)] relative z-10 animate-in fade-in zoom-in-95 duration-500">
        
        <div className="text-center">
          <div className="mx-auto bg-gradient-to-tr from-[#0D9488] to-[#14B8A6] rounded-[16px] text-white shadow-md w-[60px] h-[60px] flex items-center justify-center mb-3 transform transition-transform hover:scale-105">
            <Activity className="w-7 h-7" />
          </div>
          <h2 className="text-[32px] font-bold text-slate-900 dark:text-white leading-[1.1]">
            Welcome back
          </h2>
          <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
            Sign in to your account to continue
          </p>
        </div>
        
        <form className="mt-6 flex flex-col gap-3" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Email address</label>
            <Input
              type="email"
              required
              className="h-12 px-[14px] rounded-xl text-sm border-slate-200 dark:border-slate-700 focus:border-[#0D9488] focus:ring-[3px] focus:ring-[#0D9488]/15 transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
            />
          </div>
          
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Password</label>
              <Link to="/forgot-password" className="text-sm font-semibold text-[#0D9488] hover:text-[#0F766E] transition-colors">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                required
                className="h-12 px-[14px] pr-10 rounded-xl text-sm border-slate-200 dark:border-slate-700 focus:border-[#0D9488] focus:ring-[3px] focus:ring-[#0D9488]/15 transition-all"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-[#0D9488] transition-colors"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isLoading}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-1">
            <input
              id="remember-me"
              name="remember-me"
              type="checkbox"
              className="h-4 w-4 rounded text-[#0D9488] focus:ring-[#0D9488] border-gray-300 transition-colors cursor-pointer"
            />
            <label htmlFor="remember-me" className="text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
              Remember me
            </label>
          </div>

          <Button 
            type="submit" 
            className="w-full h-12 mt-2 rounded-xl bg-gradient-to-br from-[#0D9488] to-[#14B8A6] hover:from-[#0F766E] hover:to-[#0D9488] hover:-translate-y-[1px] text-white font-semibold text-base shadow-md transition-all active:scale-[0.98]"
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Signing in...</span>
            ) : "Sign in"}
          </Button>
        </form>

        <div className="text-center mt-4">
          <p className="text-[13px] text-slate-600 dark:text-slate-400">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-[#0D9488] hover:text-[#0F766E] transition-colors">
              Sign up now
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
