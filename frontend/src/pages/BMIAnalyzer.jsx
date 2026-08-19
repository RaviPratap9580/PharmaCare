import React, { useState, useEffect } from 'react';
import { 
  Activity, Scale, Ruler, User, Info, Calendar, Utensils, Droplets, 
  Dumbbell, AlertCircle, CheckCircle2, XCircle, TrendingDown, Target, 
  ChevronDown, ChevronUp, History, Loader2, Sparkles, HeartPulse, Moon
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import axios from '@/lib/axios';
import { toast } from 'sonner';

class BMIErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("BMI Analyzer caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center p-6">
          <div className="bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900 p-8 rounded-2xl max-w-md w-full text-center shadow-lg">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Unable to generate BMI report.</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">A rendering error occurred while displaying your data.</p>
            <button 
              onClick={() => this.setState({ hasError: false })}
              className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-6 rounded-xl transition-all"
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function BMIAnalyzerContent() {
  const { user } = useAuth();
  
  // Tabs: 'calculator' or 'history'
  const [activeTab, setActiveTab] = useState('calculator');
  
  // Form State
  const [formData, setFormData] = useState({
    age: '',
    gender: 'Male',
    height: '',
    weight: '',
    activityLevel: 'Sedentary',
    goal: 'Maintain Weight',
    medicalConditions: '',
    dietPreference: 'Vegetarian'
  });
  
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  
  // History State
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const fetchHistory = async () => {
    if (!user) return;
    try {
      console.log('Fetching BMI history from /bmi/history');
      setHistoryLoading(true);
      const res = await axios.get('/bmi/history');
      console.log('BMI history response:', res.data);
      if (res.data?.records) {
        setHistory(res.data.records);
      }
    } catch (err) {
      console.error('BMI History Fetch Error:', err);
      if (err.response?.status === 404) {
        toast.error('BMI service unavailable (404)');
      } else if (err.response?.status === 401) {
        toast.error('Please login again');
      } else if (err.response?.status >= 500) {
        toast.error('Server error (500)');
      } else {
        toast.error('Failed to load BMI history');
      }
    } finally {
      setHistoryLoading(false);
    }
  };

  const deleteRecord = async (id) => {
    try {
      console.log(`Deleting BMI record ${id} at /bmi/history/${id}`);
      await axios.delete(`/bmi/history/${id}`);
      toast.success('Record deleted successfully');
      setHistory(history.filter(record => record.id !== id));
    } catch (err) {
      console.error('BMI Record Delete Error:', err);
      toast.error('Failed to delete record');
    }
  };

  useEffect(() => {
    if (activeTab === 'history') {
      fetchHistory();
    }
  }, [activeTab, user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAnalyze = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (e && e.stopPropagation) e.stopPropagation();
    if (!formData.age || !formData.height || !formData.weight) {
      return toast.error("Please fill all required fields (Age, Height, Weight)");
    }
    
    setLoading(true);
    setResult(null);
    try {
      console.log('Sending BMI Analysis request to /bmi/analyze with payload:', formData);
      const res = await axios.post('/bmi/analyze', formData);
      console.log('BMI Analysis Response:', res.data);
      setResult(res.data);
      toast.success("BMI analysis complete!");
      window.scrollTo({ top: 600, behavior: 'smooth' });
    } catch (err) {
      console.error('BMI Analysis Error:', err);
      if (err.response?.status === 404) {
        toast.error('BMI service unavailable (404)');
      } else if (err.response?.status === 401) {
        toast.error('Please login again');
      } else if (err.response?.status >= 500) {
        toast.error('Server error (500)');
      } else {
        toast.error(err.response?.data?.message || "Failed to analyze BMI");
      }
    } finally {
      setLoading(false);
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'Underweight': return 'text-blue-500 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800';
      case 'Normal': return 'text-green-500 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800';
      case 'Overweight': return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800';
      case 'Obesity Class I': return 'text-orange-500 bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800';
      case 'Obesity Class II': return 'text-red-500 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800';
      case 'Severe Obesity': return 'text-red-700 bg-red-100 dark:bg-red-900/40 border-red-300 dark:border-red-900';
      default: return 'text-gray-500 bg-gray-50 border-gray-200';
    }
  };

  const renderAnalysis = () => {
    if (!result) return null;
    const { bmi, category, analysis } = result;
    const catColor = getCategoryColor(category);
    
    // Safely extract arrays
    const dietPlan = Array.isArray(analysis?.dietPlan) ? analysis.dietPlan : [];
    const exercisePlan = Array.isArray(analysis?.exercisePlan) ? analysis.exercisePlan : [];
    const precautions = Array.isArray(analysis?.precautions) ? analysis.precautions : [];
    const foodsToEat = Array.isArray(analysis?.foodsToEat) ? analysis.foodsToEat : [];
    const foodsToAvoid = Array.isArray(analysis?.foodsToAvoid) ? analysis.foodsToAvoid : [];

    return (
      <div className="mt-12 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-primary" /> Your Personalized BMI Report
        </h2>
        
        {/* Core Stats & Visual Scale */}
        <div className="grid grid-cols-1 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-800 p-6 rounded-2xl shadow-sm text-center">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">BMI Score</h3>
            <div className="flex items-end justify-center gap-2 mb-4">
              <span className={`text-6xl font-black ${catColor.split(' ')[0]}`}>{bmi}</span>
              <span className={`mb-2 px-3 py-1 rounded-full text-xs font-bold ${catColor}`}>
                {category}
              </span>
            </div>
            
            {/* Custom BMI Progress Scale */}
            <div className="mt-8 relative max-w-2xl mx-auto px-4">
              <div className="flex h-4 w-full rounded-full overflow-hidden bg-gray-200">
                <div className="w-[18.5%] bg-blue-400"></div>
                <div className="w-[6.5%] bg-green-400"></div>
                <div className="w-[5%] bg-yellow-400"></div>
                <div className="flex-1 bg-red-400"></div>
              </div>
              
              {/* Scale Labels */}
              <div className="relative w-full h-8 mt-2 text-[10px] sm:text-xs font-medium text-gray-500">
                <div className="absolute left-0">0</div>
                <div className="absolute left-[18.5%] -translate-x-1/2">18.5</div>
                <div className="absolute left-[25%] -translate-x-1/2">25</div>
                <div className="absolute left-[30%] -translate-x-1/2">30</div>
                <div className="absolute right-0">40+</div>
              </div>

              {/* Indicator Pin */}
              <div 
                className="absolute top-[-10px] w-1 h-8 bg-gray-900 dark:bg-white rounded-full shadow-md transition-all duration-1000 ease-out z-10" 
                style={{ 
                  left: `min(max(${((bmi / 40) * 100).toFixed(1)}%, 2%), 98%)`,
                  transform: 'translateX(-50%)'
                }}
              >
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs font-bold px-2 py-1 rounded">
                  You
                </div>
              </div>
            </div>

            <p className="text-gray-600 dark:text-gray-300 leading-relaxed mt-8 max-w-3xl mx-auto">
              {analysis?.summary}
            </p>
            <div className="flex flex-wrap justify-center gap-4 mt-6 pt-6 border-t border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-200">
                <Target className="w-5 h-5 text-primary" /> Ideal Range: <span className="text-primary font-bold">{analysis?.idealWeightRange}</span>
              </div>
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-200">
                <TrendingDown className="w-5 h-5 text-primary" /> Timeline: <span className="text-primary font-bold">{analysis?.estimatedTimeline}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Daily Goals */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Daily Calories', value: analysis?.dailyCalories, icon: <Activity className="w-5 h-5 text-orange-500" /> },
            { label: 'Water Intake', value: analysis?.dailyWater, icon: <Droplets className="w-5 h-5 text-blue-500" /> },
            { label: 'Protein Target', value: analysis?.dailyProtein, icon: <Utensils className="w-5 h-5 text-red-500" /> },
            { label: 'Sleep Goal', value: analysis?.sleepRecommendation ?? 'N/A', icon: <Moon className="w-5 h-5 text-indigo-500" /> }
          ].map((stat, i) => (
            <div key={i} className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-gray-800 p-4 rounded-xl flex flex-col gap-2 items-start shadow-sm">
              <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 text-sm font-medium">
                {stat.icon} {stat.label}
              </div>
              <div className="text-lg font-bold text-gray-900 dark:text-white">{stat.value}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Diet Plan */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden shadow-sm">
            <div className="bg-gradient-to-r from-emerald-500 to-teal-500 p-4 text-white flex items-center gap-2">
              <Utensils className="w-5 h-5" />
              <h3 className="font-bold text-lg">Personalized Diet Plan</h3>
            </div>
            <div className="p-6">
              <div className="space-y-6">
                {dietPlan.map((meal, index) => (
                  <div key={index} className="flex gap-4 relative">
                    {index !== dietPlan.length - 1 && (
                      <div className="absolute left-2.5 top-6 w-0.5 h-full bg-gray-100 dark:bg-gray-800"></div>
                    )}
                    <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center shrink-0 mt-1 z-10 ring-4 ring-white dark:ring-slate-900">
                      <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 dark:text-white text-sm mb-1">{meal.meal || 'Meal'}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{meal.food || 'Not specified'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Exercise Plan & Habits */}
          <div className="space-y-8">
            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-blue-500 to-indigo-500 p-4 text-white flex items-center gap-2">
                <Dumbbell className="w-5 h-5" />
                <h3 className="font-bold text-lg">Recommended Exercise</h3>
              </div>
              <ul className="p-6 space-y-3">
                {exercisePlan.map((ex, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-gray-700 dark:text-gray-300">
                    <CheckCircle2 className="w-5 h-5 text-blue-500 shrink-0" />
                    <span>{ex}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-4 text-white flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                <h3 className="font-bold text-lg">Precautions & Habits</h3>
              </div>
              <ul className="p-6 space-y-3">
                {precautions.map((p, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-gray-700 dark:text-gray-300">
                    <Info className="w-5 h-5 text-amber-500 shrink-0" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Foods To Eat/Avoid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-green-50 dark:bg-green-900/10 border border-green-100 dark:border-green-900/30 rounded-2xl p-6">
            <h3 className="font-bold text-green-800 dark:text-green-400 mb-4 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" /> Foods to Encourage
            </h3>
            <ul className="space-y-2">
              {foodsToEat.map((food, i) => (
                <li key={i} className="text-sm text-green-700 dark:text-green-300 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div> {food}
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 rounded-2xl p-6">
            <h3 className="font-bold text-red-800 dark:text-red-400 mb-4 flex items-center gap-2">
              <XCircle className="w-5 h-5" /> Foods to Avoid
            </h3>
            <ul className="space-y-2">
              {foodsToAvoid.map((food, i) => (
                <li key={i} className="text-sm text-red-700 dark:text-red-300 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div> {food}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="bg-gray-50 dark:bg-slate-800/50 p-4 rounded-xl border border-gray-200 dark:border-gray-700 text-center text-xs text-gray-500 dark:text-gray-400 font-medium">
          {analysis?.disclaimer || "This information is educational only and not a substitute for professional medical advice."}
        </div>
      </div>
    );
  };

  const renderHistory = () => {
    if (historyLoading) {
      return (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
          <p className="text-gray-500">Loading your history...</p>
        </div>
      );
    }

    if (history.length === 0) {
      return (
        <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm mt-8">
          <History className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">No history found</h3>
          <p className="text-gray-500 max-w-md mx-auto mt-2">Calculate your BMI to start tracking your health journey.</p>
          <button onClick={() => setActiveTab('calculator')} className="mt-6 text-primary font-medium hover:underline">
            Go to Calculator
          </button>
        </div>
      );
    }


    return (
      <div className="mt-8 space-y-8 animate-in fade-in duration-500">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-gray-700 text-sm text-gray-500 dark:text-gray-400">
                <th className="p-4 font-medium">Date</th>
                <th className="p-4 font-medium">Weight</th>
                <th className="p-4 font-medium">BMI</th>
                <th className="p-4 font-medium">Category</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(Array.isArray(history) ? history : []).map((record, i) => (
                <tr key={i} className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="p-4 text-sm text-gray-900 dark:text-gray-300">
                    {new Date(record.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </td>
                  <td className="p-4 text-sm font-medium text-gray-900 dark:text-white">{record.weight} kg</td>
                  <td className="p-4 text-sm font-bold text-gray-900 dark:text-white">{record.bmi}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider ${getCategoryColor(record.category)}`}>
                      {record.category}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button 
                      onClick={() => deleteRecord(record.id)}
                      className="text-red-500 hover:text-red-700 text-sm font-medium transition-colors"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-4 flex items-center justify-center gap-3">
            <HeartPulse className="w-10 h-10 text-primary" /> AI BMI Analyzer
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Calculate your Body Mass Index and receive a personalized AI-generated health, diet, and exercise plan tailored to your body type.
          </p>
        </div>

        <div className="flex justify-center mb-8">
          <div className="bg-gray-200 dark:bg-slate-800 p-1 rounded-xl flex gap-1 shadow-inner">
            <button
              onClick={() => setActiveTab('calculator')}
              className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
                activeTab === 'calculator' 
                  ? 'bg-white dark:bg-slate-900 text-primary shadow-sm' 
                  : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              Calculator
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${
                activeTab === 'history' 
                  ? 'bg-white dark:bg-slate-900 text-primary shadow-sm' 
                  : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <History className="w-4 h-4" /> History
            </button>
          </div>
        </div>

        {activeTab === 'calculator' ? (
          <div className="space-y-8">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-10 shadow-sm border border-gray-200 dark:border-gray-800">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                
                {/* Basic Stats */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <User className="w-4 h-4 text-primary" /> Age
                  </label>
                  <input
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                    placeholder="e.g. 25"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <User className="w-4 h-4 text-primary" /> Gender
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <Ruler className="w-4 h-4 text-primary" /> Height (cm)
                  </label>
                  <input
                    type="number"
                    name="height"
                    value={formData.height}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                    placeholder="e.g. 170"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <Scale className="w-4 h-4 text-primary" /> Weight (kg)
                  </label>
                  <input
                    type="number"
                    name="weight"
                    value={formData.weight}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                    placeholder="e.g. 70"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-primary" /> Activity Level
                  </label>
                  <select
                    name="activityLevel"
                    value={formData.activityLevel}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                  >
                    <option value="Sedentary">Sedentary (Little or no exercise)</option>
                    <option value="Lightly Active">Lightly Active (1-3 days/wk)</option>
                    <option value="Moderately Active">Moderately Active (3-5 days/wk)</option>
                    <option value="Very Active">Very Active (6-7 days/wk)</option>
                    <option value="Athlete">Athlete (Physical job/training)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <Target className="w-4 h-4 text-primary" /> Goal
                  </label>
                  <select
                    name="goal"
                    value={formData.goal}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                  >
                    <option value="Maintain Weight">Maintain Weight</option>
                    <option value="Weight Loss">Weight Loss</option>
                    <option value="Weight Gain">Weight Gain</option>
                    <option value="Fitness Improvement">Fitness Improvement</option>
                  </select>
                </div>

                {/* Optional Details */}
                <div className="lg:col-span-2 space-y-2">
                  <label className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-primary" /> Medical Conditions (Optional)
                  </label>
                  <input
                    type="text"
                    name="medicalConditions"
                    value={formData.medicalConditions}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                    placeholder="e.g. Diabetes, Hypertension"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <Utensils className="w-4 h-4 text-primary" /> Diet Preference
                  </label>
                  <select
                    name="dietPreference"
                    value={formData.dietPreference}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary outline-none"
                  >
                    <option value="Vegetarian">Vegetarian</option>
                    <option value="Non-Vegetarian">Non-Vegetarian</option>
                    <option value="Vegan">Vegan</option>
                    <option value="Jain">Jain</option>
                  </select>
                </div>

                <div className="md:col-span-2 lg:col-span-3 mt-4">
                  <button
                    type="button"
                    onClick={handleAnalyze}
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-600 hover:to-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-teal-500/30 transition-all flex items-center justify-center gap-3 disabled:opacity-70"
                  >
                    {loading ? (
                      <><Loader2 className="w-5 h-5 animate-spin" /> Generating BMI Report...</>
                    ) : (
                      <><Sparkles className="w-5 h-5" /> Generate Personalized BMI Report</>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {renderAnalysis()}
          </div>
        ) : (
          renderHistory()
        )}
      </div>
    </div>
  );
}

export default function BMIAnalyzer() {
  return (
    <BMIErrorBoundary>
      <BMIAnalyzerContent />
    </BMIErrorBoundary>
  );
}
