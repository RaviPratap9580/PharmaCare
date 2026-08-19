import { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldCheck, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export default function VerifyOtp() {
  const [searchParams] = useSearchParams();
  const email = searchParams.get('email');
  const navigate = useNavigate();
  const { verifyOtp } = useAuth();
  
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const inputRefs = useRef([]);

  useEffect(() => {
    if (!email) {
      toast.error('Email parameter missing.');
      navigate('/register');
    }
  }, [email, navigate]);

  const handleChange = (index, value) => {
    if (isNaN(value)) return;
    
    const newOtp = [...otp];
    // Allow taking only the last char if they type fast
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 6).replace(/\D/g, '');
    if (pastedData) {
      const newOtp = [...otp];
      for (let i = 0; i < pastedData.length; i++) {
        newOtp[i] = pastedData[i];
      }
      setOtp(newOtp);
      // Focus last filled input
      const focusIndex = Math.min(pastedData.length, 5);
      inputRefs.current[focusIndex].focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otpValue = otp.join('');
    if (otpValue.length !== 6) {
      return toast.error("Please enter a valid 6-digit OTP");
    }

    setIsLoading(true);
    try {
      await verifyOtp(email, otpValue);
      toast.success("Email verified successfully! Welcome to your dashboard.");
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || "Invalid OTP or verification failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-900 relative overflow-hidden">
      <div className="w-full max-w-[420px] bg-white dark:bg-slate-800 p-6 rounded-[20px] shadow-[0_12px_30px_rgba(0,0,0,0.08)] relative z-10 animate-in fade-in zoom-in-95 duration-500">
        
        <div className="text-center">
          <div className="mx-auto bg-gradient-to-tr from-[#0D9488] to-[#14B8A6] rounded-[16px] text-white shadow-md w-[60px] h-[60px] flex items-center justify-center mb-3 transform transition-transform hover:scale-105">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h2 className="text-[32px] font-bold text-slate-900 dark:text-white leading-[1.1]">
            Verify Email
          </h2>
          <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
            We've sent a 6-digit code to <br/>
            <span className="font-semibold text-slate-700 dark:text-slate-300">{email}</span>
          </p>
        </div>
        
        <form className="mt-8 flex flex-col gap-6" onSubmit={handleSubmit}>
          
          <div className="flex justify-between gap-2" onPaste={handlePaste}>
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                disabled={isLoading}
                className="w-[50px] h-[60px] text-center text-2xl font-bold rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-slate-900 dark:text-white focus:border-[#0D9488] focus:ring-[3px] focus:ring-[#0D9488]/15 transition-all outline-none"
              />
            ))}
          </div>

          <button 
            type="submit" 
            disabled={isLoading || otp.join('').length !== 6}
            className="w-full h-12 rounded-xl bg-gradient-to-br from-[#0D9488] to-[#14B8A6] hover:from-[#0F766E] hover:to-[#0D9488] hover:-translate-y-[1px] text-white font-semibold text-base shadow-md transition-all active:scale-[0.98] disabled:opacity-70 disabled:hover:translate-y-0 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? (
              <span className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Verifying...</span>
            ) : "Verify Account"}
          </button>
        </form>

        <div className="text-center mt-6">
          <p className="text-[13px] text-slate-600 dark:text-slate-400">
            Didn't receive the code?{' '}
            <button 
              type="button" 
              className="font-semibold text-[#0D9488] hover:text-[#0F766E] transition-colors"
              onClick={() => toast.info('We will send a new code. (Endpoint placeholder)')}
            >
              Resend OTP
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
