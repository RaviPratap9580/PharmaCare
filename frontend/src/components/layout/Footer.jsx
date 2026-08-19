import { Link } from 'react-router-dom';
import { Activity, Globe, MessageCircle, Camera, Share2, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white dark:bg-slate-950 border-t border-border pt-16 pb-8 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-teal-500/5 blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-blue-500/5 blur-3xl"></div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 mb-12">
          <div className="space-y-6">
            <Link to="/" className="flex items-center gap-2">
              <div className="bg-gradient-brand p-2 rounded-xl text-white shadow-lg">
                <Activity className="w-6 h-6" />
              </div>
              <span className="text-2xl font-bold text-gradient tracking-tight">
                PharmaCare
              </span>
            </Link>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-xs">
              Your trusted healthcare companion in India. Connect with hospitals, doctors, medicines, reports and AI-powered health tools.
            </p>
            <div className="flex items-center gap-4">
              {[Globe, MessageCircle, Camera, Share2].map((Icon, i) => (
                <a key={i} href="#" className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-slate-500 hover:text-white hover:bg-teal-500 hover:shadow-lg hover:shadow-teal-500/30 transition-all duration-300">
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-6 text-lg">Quick Links</h3>
            <ul className="space-y-4">
              {[
                { label: 'Dashboard', to: '/dashboard' },
                { label: 'Disease Predictor', to: '/disease-predictor' },
                { label: 'Hospital Finder', to: '/hospital-finder' },
                { label: 'Medical Reports', to: '/medical-reports' },
                { label: 'BMI Analyzer', to: '/bmi-analyzer' },
                { label: 'Contact Us', to: '/contact' },
              ].map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-slate-500 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors flex items-center gap-2 text-sm font-medium group">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-500 opacity-0 group-hover:opacity-100 transition-opacity"></span>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-6 text-lg">Our Services</h3>
            <ul className="space-y-4">
              {[
                { label: 'Disease Prediction', to: '/disease-predictor' },
                { label: 'Hospital Finder', to: '/hospital-finder' },
                { label: 'Medical Report Analysis', to: '/medical-reports' },
                { label: 'BMI Analyzer', to: '/bmi-analyzer' },
                { label: 'Prescription Guidance', to: '/prescription-guidance' },
                { label: 'Medicine Recommendation', to: '/medicine-recommendation' },
                { label: 'Recovery Estimation', to: '/recovery-estimator' },
              ].map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-slate-500 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors flex items-center gap-2 text-sm font-medium group">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-500 opacity-0 group-hover:opacity-100 transition-opacity"></span>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-6 text-lg">Contact Us</h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-slate-500 dark:text-slate-400 text-sm">
                <MapPin className="w-5 h-5 text-teal-500 shrink-0 mt-0.5" />
                <span>Knowledge Park III, Greater Noida, Uttar Pradesh 201310, India</span>
              </li>
              <li className="flex items-center gap-3 text-slate-500 dark:text-slate-400 text-sm">
                <Phone className="w-5 h-5 text-teal-500 shrink-0" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-center gap-3 text-slate-500 dark:text-slate-400 text-sm">
                <Mail className="w-5 h-5 text-teal-500 shrink-0" />
                <span>support@pharmcare.in</span>
              </li>
              <li className="flex items-center gap-3 text-slate-500 dark:text-slate-400 text-sm font-semibold">
                <Activity className="w-5 h-5 text-red-500 shrink-0" />
                <span className="text-red-500">Emergency: 1800-123-4567</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            © {new Date().getFullYear()} PharmaCare Technologies. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-sm text-slate-500 dark:text-slate-400">
            <Link to="#" className="hover:text-teal-600 dark:hover:text-teal-400 transition-colors">Privacy Policy</Link>
            <Link to="#" className="hover:text-teal-600 dark:hover:text-teal-400 transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
