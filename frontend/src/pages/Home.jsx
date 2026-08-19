import { Link, useNavigate } from 'react-router-dom';
import { Search, ShieldPlus, Droplet, Star, Activity, Brain, FileText, Scale, MapPin, Pill, HeartPulse } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const categories = [
    { name: 'AI Disease Predictor', icon: <Activity className="w-8 h-8" />, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20', path: '/disease-predictor' },
    { name: 'Medical Reports', icon: <ShieldPlus className="w-8 h-8" />, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20', path: '/medical-reports' },
    { name: 'Hospital Finder', icon: <Droplet className="w-8 h-8" />, color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-900/20', path: '/hospital-finder' },
    { name: 'AI Health Assistant', icon: <Star className="w-8 h-8" />, color: 'text-rose-500', bg: 'bg-rose-50 dark:bg-rose-900/20', path: '/ai-health-assistant' },
  ];


  return (
    <div className="flex flex-col min-h-screen">
      <section className="relative pt-24 pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-teal-50/80 via-white to-blue-50/80 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 pointer-events-none"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-teal-400/10 dark:bg-teal-500/5 rounded-full blur-[100px] pointer-events-none"></div>
        
        <div className="container relative z-10 px-4 mx-auto text-center">
          <Badge className="mb-6 bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-200 border-teal-200 dark:border-teal-800 px-4 py-1 text-sm rounded-full inline-flex">
            ✨ Trusted healthcare services for every need
          </Badge>
          <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 dark:text-white mb-6 tracking-tight">
            Your Health, <br className="md:hidden" />
            <span className="text-gradient">Made Simple</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mb-12">
            Book lab tests and explore personalized wellness plans in one seamless experience.
          </p>

          <div className="max-w-3xl mx-auto glass-card p-2 rounded-full relative shadow-2xl shadow-teal-500/10">
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-center gap-4">
              <div className="flex-1 flex items-center pl-6 py-4 rounded-full bg-white/90 dark:bg-slate-900/80">
                <Search className="w-6 h-6 text-teal-600 dark:text-teal-400" />
                <input
                  type="text"
                  placeholder="Search doctors, specialties, or healthcare services..."
                  className="w-full bg-transparent border-none focus:outline-none focus:ring-0 text-lg px-4 text-slate-900 dark:text-white placeholder:text-slate-400"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button type="submit" size="lg" className="rounded-full bg-teal-600 hover:bg-teal-700 text-white px-8 py-4 text-lg font-semibold shadow-lg shadow-teal-600/30">
                Search
              </Button>
            </form>
          </div>

          <div className="mt-12 flex flex-wrap justify-center gap-4">
            <Button asChild size="lg" className="rounded-full bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-lg">
              <Link to="/ai-health-assistant">Talk To AI Assistant</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full font-semibold shadow-lg bg-white/50 dark:bg-slate-900/50">
              <Link to="/disease-predictor">Analyze Symptoms</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full font-semibold shadow-lg bg-white/50 dark:bg-slate-900/50">
              <Link to="/medical-reports">Upload Medical Report</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full font-semibold shadow-lg bg-white/50 dark:bg-slate-900/50">
              <Link to="/hospital-finder">Find Nearby Hospitals</Link>
            </Button>
          </div>
        </div>
      </section>


      <section className="py-20 bg-slate-50 dark:bg-[#0B1120]">
        <div className="container px-4 mx-auto">
          <div className="max-w-[1400px] mx-auto text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">Explore Healthcare Services</h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">Browse top services for lab diagnostics and holistic care.</p>
          </div>
          
          <div className="flex flex-wrap justify-center items-center gap-6 md:gap-8 max-w-[1400px] mx-auto">
            {categories.map((cat, i) => (
              <Link key={i} to={cat.path} className="group w-full sm:w-[calc(50%-2rem)] lg:w-[calc(25%-2rem)] min-w-[260px] max-w-[400px]">
                <Card className="glass-card border-none bg-white/50 dark:bg-slate-900/50 hover:bg-white dark:hover:bg-slate-900 transition-all cursor-pointer h-full">
                  <CardContent className="p-8 flex flex-col items-center text-center h-full justify-center">
                    <div className={`w-16 h-16 rounded-2xl ${cat.bg} ${cat.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                      {cat.icon}
                    </div>
                    <h3 className="font-semibold text-lg text-slate-900 dark:text-white">{cat.name}</h3>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-white dark:bg-slate-950 relative overflow-hidden">
        <div className="container px-4 mx-auto relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">Why Choose PharmaCare?</h2>
            <p className="text-slate-500 dark:text-slate-400">Experience the future of healthcare with our advanced AI-powered tools designed to provide personalized medical insights.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: <Brain className="w-8 h-8" />, title: 'AI Disease Prediction', desc: 'Get accurate symptom analysis and possible conditions instantly using our advanced AI models.' },
              { icon: <FileText className="w-8 h-8" />, title: 'Medical Report Analysis', desc: 'Upload your lab reports and let our AI break down complex medical jargon into simple terms.' },
              { icon: <Scale className="w-8 h-8" />, title: 'BMI Analyzer', desc: 'Calculate your BMI and receive tailored diet, hydration, and exercise plans instantly.' },
              { icon: <MapPin className="w-8 h-8" />, title: 'Hospital Finder', desc: 'Locate top-rated nearby hospitals and clinics based on your specific medical needs.' },
              { icon: <Pill className="w-8 h-8" />, title: 'Medicine Recommendations', desc: 'Learn about generic medicines, dosages, and precautions for various health conditions.' },
              { icon: <HeartPulse className="w-8 h-8" />, title: 'Recovery Estimation', desc: 'Receive evidence-based recovery timelines and self-care advice for your conditions.' }
            ].map((feature, i) => (
              <div key={i} className="glass-card p-8 text-center group bg-slate-50/50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 rounded-3xl hover:shadow-xl hover:shadow-teal-500/5 transition-all duration-300">
                <div className="w-16 h-16 mx-auto bg-teal-50 dark:bg-teal-900/20 text-teal-600 dark:text-teal-400 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">{feature.title}</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
