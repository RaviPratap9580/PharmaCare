import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Loader2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import axios from '@/lib/axios';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const { data } = await axios.post('/email/forgot-password', { email });
      if (data.success) {
        setIsSent(true);
        toast.success(data.message || 'Reset link sent to your email');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to send reset link");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-900 relative overflow-hidden">
      <div className="w-full max-w-[420px] bg-white dark:bg-slate-800 p-6 rounded-[20px] shadow-[0_12px_30px_rgba(0,0,0,0.08)] relative z-10 animate-in fade-in zoom-in-95 duration-500">
        
        <div className="text-center">
          <div className="mx-auto bg-gradient-to-tr from-[#0D9488] to-[#14B8A6] rounded-[16px] text-white shadow-md w-[60px] h-[60px] flex items-center justify-center mb-3 transform transition-transform hover:scale-105">
            <Mail className="w-7 h-7" />
          </div>
          <h2 className="text-[32px] font-bold text-slate-900 dark:text-white leading-[1.1]">
            Forgot Password
          </h2>
          <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
            {isSent ? "Check your email for the reset link" : "Enter your email to receive a reset link"}
          </p>
        </div>
        
        {!isSent ? (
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

            <Button 
              type="submit" 
              className="w-full h-12 mt-2 rounded-xl bg-gradient-to-br from-[#0D9488] to-[#14B8A6] hover:from-[#0F766E] hover:to-[#0D9488] hover:-translate-y-[1px] text-white font-semibold text-base shadow-md transition-all active:scale-[0.98]"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Sending...</span>
              ) : "Send Reset Link"}
            </Button>
          </form>
        ) : (
          <div className="mt-6">
            <Button 
              variant="outline"
              onClick={() => setIsSent(false)}
              className="w-full h-12 rounded-xl border-slate-200 font-semibold text-slate-700 hover:bg-slate-50 transition-all"
            >
              Try another email
            </Button>
          </div>
        )}

        <div className="text-center mt-6">
          <Link to="/login" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-600 dark:text-slate-400 hover:text-[#0D9488] transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to login
          </Link>
        </div>
      </div>
    </div>
  );
}
