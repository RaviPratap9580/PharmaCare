import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { AuthProvider } from '@/contexts/AuthContext';
import Layout from '@/components/layout/Layout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';

// Pages
import Home from '@/pages/Home';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import VerifyOtp from '@/pages/VerifyOtp';
import Profile from '@/pages/Profile';
import Dashboard from '@/pages/Dashboard';
import BmiCalculator from '@/pages/BmiCalculator';
import NotFound from '@/pages/NotFound';
import About from '@/pages/About';
import Contact from '@/pages/Contact';
import Careers from '@/pages/Careers';
import Blog from '@/pages/Blog';
import Partner from '@/pages/Partner';
import SymptomChecker from '@/pages/SymptomChecker';
import DiseasePredictor from '@/pages/DiseasePredictor';

import AiHealthAssistant from '@/pages/AiHealthAssistant';
import DiseaseAnalysis from '@/pages/DiseaseAnalysis';
import RecoveryEstimator from '@/pages/RecoveryEstimator';
import PrescriptionGuidance from '@/pages/PrescriptionGuidance';
import MedicalReports from '@/pages/MedicalReports';
import HospitalFinder from '@/pages/HospitalFinder';
import MedicineRecommendation from '@/pages/MedicineRecommendation';
import BMIAnalyzer from '@/pages/BMIAnalyzer';
import AdminDashboard from '@/pages/AdminDashboard';

import Splash from '@/components/ui/Splash';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppContent() {
  const [showSplash, setShowSplash] = useState(() => {
    return !sessionStorage.getItem('hasSeenSplash');
  });

  useEffect(() => {
    if (showSplash) {
      const timer = setTimeout(() => {
        setShowSplash(false);
        sessionStorage.setItem('hasSeenSplash', 'true');
      }, 3000); // reduced from 5s to 3s to be less annoying
      return () => clearTimeout(timer);
    }
  }, [showSplash]);

  if (showSplash) {
    return <Splash onComplete={() => {
      setShowSplash(false);
      sessionStorage.setItem('hasSeenSplash', 'true');
    }} />;
  }

  return (
    <>
      <ScrollToTop />
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/verify-otp" element={<VerifyOtp />} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/bmi-calculator" element={<BmiCalculator />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/careers" element={<Careers />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/partner" element={<Partner />} />
          <Route path="/disease-predictor" element={<DiseasePredictor />} />
          <Route path="/symptom-checker" element={<SymptomChecker />} />
          <Route path="/disease-analysis" element={<DiseaseAnalysis />} />
          <Route path="/recovery-estimator" element={<RecoveryEstimator />} />
          <Route path="/prescription-guidance" element={<PrescriptionGuidance />} />
          <Route path="/medical-reports" element={<MedicalReports />} />
          <Route path="/hospital-finder" element={<HospitalFinder />} />
          <Route path="/ai-health-assistant" element={<AiHealthAssistant />} />
          <Route path="/medicine-recommendation" element={<MedicineRecommendation />} />
          <Route path="/bmi-analyzer" element={<BMIAnalyzer />} />
          <Route path="/admin" element={<ProtectedRoute adminOnly={true}><AdminDashboard /></ProtectedRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <Router>
            <AppContent />
          </Router>
          <Toaster position="top-center" richColors />
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
