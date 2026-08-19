import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { KeyRound, Eye, EyeOff, Loader2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import axios from '@/lib/axios';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (!token) {
      toast.error('Invalid or missing reset token.');
      navigate('/login');
    }
  }, [token, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      return toast.error("Passwords do not match");
    }
    if (password.length < 6) {
      return toast.error("Password must be at least 6 characters");
    }

    setIsLoading(true);
    try {
      const { data } = await axios.post('/email/reset-password', { 
        token, 
        newPassword: password 
      });
      if (data.success) {
        setIsSuccess(true);
        toast.success(data.message || 'Password reset successfully');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to reset password");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-900 relative overflow-hidden">
      <div className="w-full max-w-[420px] bg-white dark:bg-slate-800 p-6 rounded-[20px] shadow-[0_12px_30px_rgba(0,0,0,0.08)] relative z-10 animate-in fade-in zoom-in-95 duration-500">
        
        <div className="text-center">
          <div className="mx-auto bg-gradient-to-tr from-[#0D9488] to-[#14B8A6] rounded-[16px] text-white shadow-md w-[60px] h-[60px] flex items-center justify-center mb-3 transform transition-transform hover:scale-105">
            {isSuccess ? <CheckCircle2 className="w-7 h-7" /> : <KeyRound className="w-7 h-7" />}
          </div>
          <h2 className="text-[32px] font-bold text-slate-900 dark:text-white leading-[1.1]">
            {isSuccess ? "Password Reset" : "Reset Password"}
          </h2>
          <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
            {isSuccess ? "Your password has been changed successfully" : "Enter a new password for your account"}
          </p>
        </div>
        
        {!isSuccess ? (
          <form className="mt-6 flex flex-col gap-3" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">New Password</label>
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

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Confirm Password</label>
              <div className="relative">
                <Input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  className="h-12 px-[14px] pr-10 rounded-xl text-sm border-slate-200 dark:border-slate-700 focus:border-[#0D9488] focus:ring-[3px] focus:ring-[#0D9488]/15 transition-all"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={isLoading}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-[#0D9488] transition-colors"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  disabled={isLoading}
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 mt-2 rounded-xl bg-gradient-to-br from-[#0D9488] to-[#14B8A6] hover:from-[#0F766E] hover:to-[#0D9488] hover:-translate-y-[1px] text-white font-semibold text-base shadow-md transition-all active:scale-[0.98]"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Resetting...</span>
              ) : "Reset Password"}
            </Button>
          </form>
        ) : (
          <div className="mt-6">
            <Link to="/login">
              <Button 
                className="w-full h-12 rounded-xl bg-gradient-to-br from-[#0D9488] to-[#14B8A6] hover:from-[#0F766E] hover:to-[#0D9488] text-white font-semibold text-base shadow-md transition-all"
              >
                Go to Login
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
