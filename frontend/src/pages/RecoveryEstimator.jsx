import { useState } from 'react';
import axios from '@/lib/axios';
import { Clock, ArrowRight, AlertCircle, Calendar } from 'lucide-react';
import { toast } from 'sonner';

export default function RecoveryEstimator() {
  const [formData, setFormData] = useState({ age: '', gender: 'Male', disease: '', symptomsDuration: '' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.age || !formData.disease || !formData.symptomsDuration) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await axios.post('/ai/recovery-estimation', formData);
      setResult(response.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Estimation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8 animate-in fade-in zoom-in duration-500">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white tracking-tight flex items-center justify-center gap-3">
          <Clock className="h-10 w-10 text-primary" />
          AI Recovery Estimator
        </h1>
        <p className="mt-4 text-lg text-gray-500 dark:text-gray-400">
          Get an AI-estimated timeline for recovery based on your condition.
        </p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-100 dark:border-gray-700">
        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Age</label>
                <input
                  type="number"
                  required
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary dark:bg-gray-700 dark:border-gray-600 sm:text-sm p-3"
                  placeholder="e.g., 25"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Gender</label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary dark:bg-gray-700 dark:border-gray-600 sm:text-sm p-3"
                >
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Predicted Disease / Condition</label>
                <input
                  type="text"
                  required
                  value={formData.disease}
                  onChange={(e) => setFormData({ ...formData, disease: e.target.value })}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary dark:bg-gray-700 dark:border-gray-600 sm:text-sm p-3"
                  placeholder="e.g., Viral Fever"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Symptoms Duration</label>
                <input
                  type="text"
                  required
                  value={formData.symptomsDuration}
                  onChange={(e) => setFormData({ ...formData, symptomsDuration: e.target.value })}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary dark:bg-gray-700 dark:border-gray-600 sm:text-sm p-3"
                  placeholder="e.g., 2 days"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 transition-all"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-t-2 border-white rounded-full animate-spin"></div>
                  Estimating...
                </div>
              ) : (
                <span className="flex items-center gap-2">Estimate Recovery <ArrowRight size={18} /></span>
              )}
            </button>
          </form>
        </div>

        {result && (
          <div className="p-8 border-t bg-gray-50 dark:bg-gray-800/50 border-gray-100">
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-6 rounded-xl text-white shadow-lg">
                <div className="flex items-center gap-4">
                  <Calendar className="h-12 w-12 opacity-80" />
                  <div>
                    <p className="text-blue-100 font-medium">Estimated Recovery Time</p>
                    <h2 className="text-3xl font-bold">{result.recoveryTime}</h2>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white dark:bg-gray-700 p-4 rounded-lg shadow-sm">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Severity</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">{result.severity}</p>
                </div>
                <div className="bg-white dark:bg-gray-700 p-4 rounded-lg shadow-sm">
                  <p className="text-sm text-gray-500 dark:text-gray-400">AI Confidence</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">{result.confidence}</p>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Daily Recommendations</h3>
                <ul className="space-y-2">
                  {result.dailyRecommendations?.map((r, i) => (
                    <li key={i} className="flex gap-3 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 p-3 rounded-lg shadow-sm">
                      <span className="text-primary mt-1">•</span> {r}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Self Care Guidelines</h3>
                  <ul className="list-disc pl-5 space-y-1 text-gray-700 dark:text-gray-300">
                    {result.selfCare?.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-red-600 mb-2">Consult Doctor If:</h3>
                  <ul className="list-disc pl-5 space-y-1 text-red-700 dark:text-red-400">
                    {result.consultDoctorIf?.map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ul>
                </div>
              </div>
              
              <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
                <p className="text-sm text-yellow-800 flex gap-2 font-medium">
                  <AlertCircle className="shrink-0 h-5 w-5" />
                  {result.disclaimer}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
