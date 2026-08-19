import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Activity, Eye, EyeOff, Loader2, User, Mail, Phone, Lock } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

export default function Register() {
  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  
  // UI State
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Errors & Validations
  const [formErrors, setFormErrors] = useState({});

  const { register } = useAuth();
  const navigate = useNavigate();

  // Password Requirements
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNum = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  const isLengthValid = password.length >= 8;

  const passwordScore = [hasUpper, hasLower, hasNum, hasSpecial, isLengthValid].filter(Boolean).length;
  let strengthLabel = 'Weak';
  let strengthColor = 'bg-red-500';
  if (passwordScore >= 3) { strengthLabel = 'Medium'; strengthColor = 'bg-amber-400'; }
  if (passwordScore >= 4) { strengthLabel = 'Strong'; strengthColor = 'bg-[#14B8A6]'; }
  if (passwordScore === 5) { strengthLabel = 'Very Strong'; strengthColor = 'bg-[#0D9488]'; }

  const validateEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  const isEmailValid = validateEmail(email);
  
  const validatePhone = (value) => value.replace(/\D/g, '').length >= 10;
  const isPhoneValid = validatePhone(phone);
  
  const isNameValid = name.trim().length >= 3;
  const passwordsMatch = password === confirmPassword && confirmPassword.length > 0;

  const handlePhoneChange = (e) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 5) {
      val = val.substring(0, 5) + ' ' + val.substring(5, 10);
    }
    setPhone(val);
    if (formErrors.phone) setFormErrors({...formErrors, phone: null});
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    
    const errors = {};
    if (!name.trim()) errors.name = 'Full name is required';
    if (!isEmailValid) errors.email = 'Invalid email address';
    if (!isPhoneValid) errors.phone = 'Invalid phone number';
    if (passwordScore < 4) errors.password = 'Password does not meet requirements';
    if (!passwordsMatch) errors.confirmPassword = 'Passwords do not match';

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    setIsLoading(true);

    try {
      const cleanPhone = phone.replace(/\s/g, '');
      const res = await register(name, email, password, cleanPhone);
      
      if (res.requiresOtp) {
        toast.success("Account created! Please verify your email.");
        navigate(`/verify-otp?email=${encodeURIComponent(email)}`);
      } else {
        toast.success("Account created successfully! Welcome to PharmaCare.");
        navigate('/dashboard');
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Registration failed.";
      toast.error(errorMsg);
      setFormErrors({ general: errorMsg });
    } finally {
      setIsLoading(false);
    }
  };

  // Framer Motion Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.05, delayChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#F8FAFC] dark:bg-slate-900 relative overflow-hidden">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
        className="w-full max-w-[420px] bg-white dark:bg-slate-800 p-6 rounded-[24px] shadow-[0_20px_40px_rgba(0,0,0,0.08)] relative z-10"
      >
        <div className="text-center mb-3">
          <motion.div 
            whileHover={{ translateY: -2, boxShadow: "0 10px 25px rgba(20,184,166,0.4)" }}
            className="mx-auto bg-gradient-to-tr from-[#0D9488] to-[#14B8A6] rounded-[16px] text-white shadow-lg shadow-[#14B8A6]/20 w-12 h-12 flex items-center justify-center mb-3 transition-all duration-300 cursor-default"
          >
            <Activity className="w-6 h-6 animate-pulse" />
          </motion.div>
          <h2 className="text-[32px] font-[800] text-slate-900 dark:text-white leading-[1.1] tracking-tight">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0D9488] to-[#14B8A6]">Create</span> Account
          </h2>
          <p className="mt-1.5 text-[13px] text-slate-500 dark:text-slate-400">
            Join PharmaCare and manage your healthcare smarter.
          </p>
        </div>

        <AnimatePresence>
          {formErrors.general && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }} 
              animate={{ opacity: 1, height: 'auto' }} 
              exit={{ opacity: 0, height: 0 }}
              className="mb-3 bg-red-50 text-red-600 p-2.5 rounded-xl text-sm font-medium border border-red-200"
            >
              {formErrors.general}
            </motion.div>
          )}
        </AnimatePresence>
        
        <motion.form 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col gap-[12px]" 
          onSubmit={handleRegister}
        >
          {/* Full Name */}
          <motion.div variants={itemVariants} className="flex flex-col gap-1">
            <div className="relative group">
              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#14B8A6] transition-colors z-10 pointer-events-none">
                <User className="w-[16px] h-[16px]" />
              </div>
              <input
                id="name"
                type="text"
                placeholder=" "
                className={`peer w-full h-[48px] pl-[38px] pr-[14px] pt-[14px] pb-1 rounded-[12px] border ${formErrors.name ? 'border-red-500' : 'border-slate-200'} bg-transparent text-slate-900 focus:border-[#14B8A6] focus:ring-[3px] focus:ring-[#14B8A6]/15 hover:-translate-y-[1px] transition-all outline-none`}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (formErrors.name) setFormErrors({...formErrors, name: null});
                }}
                disabled={isLoading}
              />
              <label 
                htmlFor="name" 
                className="absolute left-[38px] transition-all duration-200 pointer-events-none
                           top-[6px] text-[10px] text-slate-500
                           peer-placeholder-shown:top-[14px] peer-placeholder-shown:text-[13px] peer-placeholder-shown:text-slate-400
                           peer-focus:top-[6px] peer-focus:text-[10px] peer-focus:text-[#14B8A6]"
              >
                Full Name
              </label>
            </div>
            <div className="min-h-[14px]">
              {formErrors.name && <motion.span initial={{opacity:0}} animate={{opacity:1}} className="text-[11px] text-[#EF4444] ml-1 block">⚠ {formErrors.name}</motion.span>}
              {!formErrors.name && isNameValid && <motion.span initial={{opacity:0}} animate={{opacity:1}} className="text-[11px] text-[#22C55E] ml-1 block">✓ Looks good</motion.span>}
            </div>
          </motion.div>

          {/* Email Address */}
          <motion.div variants={itemVariants} className="flex flex-col gap-1">
            <div className="relative group">
              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#14B8A6] transition-colors z-10 pointer-events-none">
                <Mail className="w-[16px] h-[16px]" />
              </div>
              <input
                id="email"
                type="email"
                placeholder=" "
                className={`peer w-full h-[48px] pl-[38px] pr-[14px] pt-[14px] pb-1 rounded-[12px] border ${formErrors.email ? 'border-red-500' : 'border-slate-200'} bg-transparent text-slate-900 focus:border-[#14B8A6] focus:ring-[3px] focus:ring-[#14B8A6]/15 hover:-translate-y-[1px] transition-all outline-none`}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (formErrors.email) setFormErrors({...formErrors, email: null});
                }}
                disabled={isLoading}
              />
              <label 
                htmlFor="email" 
                className="absolute left-[38px] transition-all duration-200 pointer-events-none
                           top-[6px] text-[10px] text-slate-500
                           peer-placeholder-shown:top-[14px] peer-placeholder-shown:text-[13px] peer-placeholder-shown:text-slate-400
                           peer-focus:top-[6px] peer-focus:text-[10px] peer-focus:text-[#14B8A6]"
              >
                Email Address
              </label>
            </div>
            <div className="min-h-[14px]">
              {formErrors.email && <motion.span initial={{opacity:0}} animate={{opacity:1}} className="text-[11px] text-[#EF4444] ml-1 block">⚠ {formErrors.email}</motion.span>}
              {!formErrors.email && email.length > 0 && !isEmailValid && <motion.span initial={{opacity:0}} animate={{opacity:1}} className="text-[11px] text-[#EF4444] ml-1 block">⚠ Invalid email format</motion.span>}
              {!formErrors.email && isEmailValid && <motion.span initial={{opacity:0}} animate={{opacity:1}} className="text-[11px] text-[#22C55E] ml-1 block">✓ Valid email address</motion.span>}
            </div>
          </motion.div>

          {/* Phone Number */}
          <motion.div variants={itemVariants} className="flex flex-col gap-1">
            <div className="relative group">
              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#14B8A6] transition-colors z-10 pointer-events-none">
                <Phone className="w-[16px] h-[16px]" />
              </div>
              <input
                id="phone"
                type="tel"
                placeholder=" "
                maxLength={11}
                className={`peer w-full h-[48px] pl-[38px] pr-[14px] pt-[14px] pb-1 rounded-[12px] border ${formErrors.phone ? 'border-red-500' : 'border-slate-200'} bg-transparent text-slate-900 focus:border-[#14B8A6] focus:ring-[3px] focus:ring-[#14B8A6]/15 hover:-translate-y-[1px] transition-all outline-none`}
                value={phone}
                onChange={handlePhoneChange}
                disabled={isLoading}
              />
              <label 
                htmlFor="phone" 
                className="absolute left-[38px] transition-all duration-200 pointer-events-none
                           top-[6px] text-[10px] text-slate-500
                           peer-placeholder-shown:top-[14px] peer-placeholder-shown:text-[13px] peer-placeholder-shown:text-slate-400
                           peer-focus:top-[6px] peer-focus:text-[10px] peer-focus:text-[#14B8A6]"
              >
                Phone Number
              </label>
            </div>
            <div className="min-h-[14px]">
              {formErrors.phone && <motion.span initial={{opacity:0}} animate={{opacity:1}} className="text-[11px] text-[#EF4444] ml-1 block">⚠ {formErrors.phone}</motion.span>}
              {!formErrors.phone && isPhoneValid && <motion.span initial={{opacity:0}} animate={{opacity:1}} className="text-[11px] text-[#22C55E] ml-1 block">✓ Valid Indian mobile number</motion.span>}
            </div>
          </motion.div>

          {/* Password */}
          <motion.div variants={itemVariants} className="flex flex-col gap-1">
            <div className="relative group">
              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#14B8A6] transition-colors z-10 pointer-events-none">
                <Lock className="w-[16px] h-[16px]" />
              </div>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder=" "
                className={`peer w-full h-[48px] pl-[38px] pr-10 pt-[14px] pb-1 rounded-[12px] border ${formErrors.password ? 'border-red-500' : 'border-slate-200'} bg-transparent text-slate-900 focus:border-[#14B8A6] focus:ring-[3px] focus:ring-[#14B8A6]/15 hover:-translate-y-[1px] transition-all outline-none`}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (formErrors.password) setFormErrors({...formErrors, password: null});
                }}
                disabled={isLoading}
              />
              <label 
                htmlFor="password" 
                className="absolute left-[38px] transition-all duration-200 pointer-events-none
                           top-[6px] text-[10px] text-slate-500
                           peer-placeholder-shown:top-[14px] peer-placeholder-shown:text-[13px] peer-placeholder-shown:text-slate-400
                           peer-focus:top-[6px] peer-focus:text-[10px] peer-focus:text-[#14B8A6]"
              >
                Password
              </label>
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-[#14B8A6] transition-colors z-10"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isLoading}
              >
                {showPassword ? <EyeOff className="h-[16px] w-[16px]" /> : <Eye className="h-[16px] w-[16px]" />}
              </button>
            </div>

            <AnimatePresence>
              {password.length > 0 && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }} 
                  animate={{ opacity: 1, height: 'auto' }} 
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-0.5 flex flex-col gap-1.5 overflow-hidden"
                >
                  <div className="flex gap-1 h-1">
                    {[1, 2, 3, 4, 5].map(level => (
                      <div 
                        key={level} 
                        className={`flex-1 rounded-full transition-colors duration-300 ${passwordScore >= level ? strengthColor : 'bg-slate-200'}`}
                      />
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-y-0.5 gap-x-2 text-[10px] font-medium text-slate-500">
                    <span className={hasUpper ? 'text-[#22C55E]' : ''}>{hasUpper ? '✓' : '○'} Uppercase</span>
                    <span className={hasLower ? 'text-[#22C55E]' : ''}>{hasLower ? '✓' : '○'} Lowercase</span>
                    <span className={hasNum ? 'text-[#22C55E]' : ''}>{hasNum ? '✓' : '○'} Number</span>
                    <span className={hasSpecial ? 'text-[#22C55E]' : ''}>{hasSpecial ? '✓' : '○'} Special</span>
                    <span className={isLengthValid ? 'text-[#22C55E]' : ''}>{isLengthValid ? '✓' : '○'} 8+ Chars</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            {!password && formErrors.password && <span className="text-[11px] text-[#EF4444] ml-1 block">⚠ {formErrors.password}</span>}
          </motion.div>

          {/* Confirm Password */}
          <motion.div variants={itemVariants} className="flex flex-col gap-1">
            <div className="relative group">
              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#14B8A6] transition-colors z-10 pointer-events-none">
                <Lock className="w-[16px] h-[16px]" />
              </div>
              <input
                id="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                placeholder=" "
                className={`peer w-full h-[48px] pl-[38px] pr-[14px] pt-[14px] pb-1 rounded-[12px] border ${formErrors.confirmPassword ? 'border-red-500' : 'border-slate-200'} bg-transparent text-slate-900 focus:border-[#14B8A6] focus:ring-[3px] focus:ring-[#14B8A6]/15 hover:-translate-y-[1px] transition-all outline-none`}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (formErrors.confirmPassword) setFormErrors({...formErrors, confirmPassword: null});
                }}
                disabled={isLoading}
              />
              <label 
                htmlFor="confirmPassword" 
                className="absolute left-[38px] transition-all duration-200 pointer-events-none
                           top-[6px] text-[10px] text-slate-500
                           peer-placeholder-shown:top-[14px] peer-placeholder-shown:text-[13px] peer-placeholder-shown:text-slate-400
                           peer-focus:top-[6px] peer-focus:text-[10px] peer-focus:text-[#14B8A6]"
              >
                Confirm Password
              </label>
            </div>
            <div className="min-h-[14px]">
              {formErrors.confirmPassword && <motion.span initial={{opacity:0}} animate={{opacity:1}} className="text-[11px] text-[#EF4444] ml-1 block">⚠ {formErrors.confirmPassword}</motion.span>}
              {!formErrors.confirmPassword && confirmPassword.length > 0 && !passwordsMatch && <motion.span initial={{opacity:0}} animate={{opacity:1}} className="text-[11px] text-[#EF4444] ml-1 block">⚠ Passwords do not match</motion.span>}
              {!formErrors.confirmPassword && passwordsMatch && <motion.span initial={{opacity:0}} animate={{opacity:1}} className="text-[11px] text-[#22C55E] ml-1 block">✓ Passwords match</motion.span>}
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="mt-4">
            <button 
              type="submit" 
              className="w-full h-[48px] rounded-[12px] bg-gradient-to-br from-[#0D9488] to-[#14B8A6] hover:-translate-y-[2px] hover:shadow-lg hover:shadow-[#14B8A6]/30 text-white font-bold text-[15px] transition-all active:scale-[0.98] flex items-center justify-center disabled:opacity-70 disabled:hover:translate-y-0"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center gap-2"><Loader2 className="w-5 h-5 animate-spin" /> Creating Account...</span>
              ) : (
                "Create Account"
              )}
            </button>
          </motion.div>
        </motion.form>

        <div className="text-center mt-3">
          <p className="text-[13px] text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-[#0D9488] hover:text-[#14B8A6] hover:underline transition-all">
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
