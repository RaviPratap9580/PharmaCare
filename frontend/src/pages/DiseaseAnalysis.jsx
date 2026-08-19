import React, { useState } from 'react';
import axios from '@/lib/axios';
import { AlertCircle, Activity, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

export default function DiseaseAnalysis() {
  const [formData, setFormData] = useState({ age: '', gender: 'Male', symptoms: '' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.age || !formData.symptoms) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      // Assuming axios instance is configured with baseURL
      const response = await axios.post('/ai/disease-analysis', formData);
      setResult(response.data);
      if (response.data.emergency) {
        toast.error('Emergency detected. Please seek medical attention instantly.', { duration: 10000 });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8 animate-in fade-in zoom-in duration-500">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white tracking-tight flex items-center justify-center gap-3">
          <Activity className="h-10 w-10 text-primary" />
          AI Disease Analysis
        </h1>
        <p className="mt-4 text-lg text-gray-500 dark:text-gray-400">
          Describe your symptoms to receive an educational AI analysis.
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
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Symptoms</label>
              <textarea
                required
                rows={4}
                value={formData.symptoms}
                onChange={(e) => setFormData({ ...formData, symptoms: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary dark:bg-gray-700 dark:border-gray-600 sm:text-sm p-3"
                placeholder="Describe your symptoms in detail (e.g., fever, headache, body pain)"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 transition-all"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-t-2 border-white rounded-full animate-spin"></div>
                  Analyzing...
                </div>
              ) : (
                <span className="flex items-center gap-2">Analyze Symptoms <ArrowRight size={18} /></span>
              )}
            </button>
          </form>
        </div>

        {result && (
          <div className={`p-8 border-t ${result.emergency ? 'bg-red-50 dark:bg-red-900/20 border-red-200' : 'bg-gray-50 dark:bg-gray-800/50 border-gray-100'}`}>
            {result.emergency ? (
              <div className="text-center space-y-4">
                <AlertCircle className="h-16 w-16 text-red-500 mx-auto animate-pulse" />
                <h3 className="text-2xl font-bold text-red-700 dark:text-red-400">MEDICAL EMERGENCY DETECTED</h3>
                <p className="text-red-600 font-semibold">{result.message}</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Possible Conditions</h3>
                  <div className="flex flex-wrap gap-2">
                    {result.possibleConditions?.map((c, i) => (
                      <span key={i} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">{c}</span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white dark:bg-gray-700 p-4 rounded-lg shadow-sm">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Severity</p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">{result.severity}</p>
                  </div>
                  <div className="bg-white dark:bg-gray-700 p-4 rounded-lg shadow-sm">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Confidence</p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">{result.confidence}</p>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Recommended Action</h3>
                  <p className="text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 p-4 rounded-lg">{result.recommendedAction}</p>
                </div>

                {result.warningSigns && result.warningSigns.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-red-600 mb-2 flex items-center gap-2">
                      <AlertCircle size={18} /> Warning Signs to Watch For
                    </h3>
                    <ul className="list-disc pl-5 space-y-1 text-red-700 dark:text-red-400">
                      {result.warningSigns.map((w, i) => (
                        <li key={i}>{w}</li>
                      ))}
                    </ul>
                  </div>
                )}
                
                <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
                  <p className="text-sm text-yellow-800 flex gap-2 font-medium">
                    <AlertCircle className="shrink-0 h-5 w-5" />
                    {result.disclaimer}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
