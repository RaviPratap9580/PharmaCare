import { useEffect, useState } from 'react';
import { Activity } from 'lucide-react';

export default function Splash({ onComplete }) {
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    // Start fade out at 4.5s
    const fadeTimer = setTimeout(() => {
      setFadeOut(true);
    }, 4500);

    return () => clearTimeout(fadeTimer);
  }, []);

  return (
    <div className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white dark:bg-[#0B1120] transition-opacity duration-500 ${fadeOut ? 'opacity-0' : 'opacity-100'}`}>
      <div className="relative flex flex-col items-center animate-in zoom-in duration-1000">
        <div className="absolute inset-0 bg-teal-500/20 blur-3xl rounded-full scale-150 animate-pulse"></div>
        
        <div className="relative bg-gradient-brand p-6 rounded-3xl text-white shadow-2xl shadow-teal-500/50 mb-6 group">
          <Activity className="w-20 h-20 animate-[spin_3s_linear_infinite]" />
        </div>
        
        <h1 className="text-4xl md:text-5xl font-bold text-gradient mb-4 animate-in slide-in-from-bottom-4 duration-700 delay-300 fill-mode-backwards">
          PharmaCare
        </h1>
        
        <p className="text-slate-500 dark:text-slate-400 font-medium tracking-wide animate-in slide-in-from-bottom-4 duration-700 delay-500 fill-mode-backwards">
          Your Health, Our Priority
        </p>

        <div className="mt-12 flex gap-2 animate-in fade-in duration-700 delay-700 fill-mode-backwards">
          <div className="w-2.5 h-2.5 rounded-full bg-teal-500 animate-[bounce_1s_infinite_0ms]"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-[bounce_1s_infinite_200ms]"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-[bounce_1s_infinite_400ms]"></div>
        </div>
      </div>
    </div>
  );
}
