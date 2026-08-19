import { useState } from 'react';
import axios from '@/lib/axios';
import { Pill, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

export default function PrescriptionGuidance() {
  const [formData, setFormData] = useState({ symptoms: '', predictedDisease: '' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.symptoms || !formData.predictedDisease) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await axios.post('/ai/prescription-guidance', formData);
      setResult(response.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Guidance failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8 animate-in fade-in zoom-in duration-500">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white tracking-tight flex items-center justify-center gap-3">
          <Pill className="h-10 w-10 text-primary" />
          AI Educational Guidance
        </h1>
        <p className="mt-4 text-lg text-gray-500 dark:text-gray-400">
          Get educational guidance on hydration, diet, and rest based on symptoms.
        </p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-100 dark:border-gray-700">
        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Predicted Disease / Condition</label>
                <input
                  type="text"
                  required
                  value={formData.predictedDisease}
                  onChange={(e) => setFormData({ ...formData, predictedDisease: e.target.value })}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary dark:bg-gray-700 dark:border-gray-600 sm:text-sm p-3"
                  placeholder="e.g., Viral Fever"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Symptoms</label>
                <input
                  type="text"
                  required
                  value={formData.symptoms}
                  onChange={(e) => setFormData({ ...formData, symptoms: e.target.value })}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary dark:bg-gray-700 dark:border-gray-600 sm:text-sm p-3"
                  placeholder="e.g., headache, body pain"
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
                  Generating Guidance...
                </div>
              ) : (
                <span className="flex items-center gap-2">Get Guidance <ArrowRight size={18} /></span>
              )}
            </button>
          </form>
        </div>

        {result && (
          <div className="p-8 border-t bg-gray-50 dark:bg-gray-800/50 border-gray-100">
            <div className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-700 p-5 rounded-xl shadow-sm border border-gray-100 dark:border-gray-600">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <CheckCircle2 className="text-green-500" /> Hydration Advice
                  </h3>
                  <ul className="space-y-2">
                    {result.hydrationAdvice?.map((r, i) => (
                      <li key={i} className="text-gray-700 dark:text-gray-300 text-sm flex gap-2">
                         <span className="text-gray-400">•</span> {r}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-white dark:bg-gray-700 p-5 rounded-xl shadow-sm border border-gray-100 dark:border-gray-600">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <CheckCircle2 className="text-green-500" /> Diet Suggestions
                  </h3>
                  <ul className="space-y-2">
                    {result.dietSuggestions?.map((r, i) => (
                      <li key={i} className="text-gray-700 dark:text-gray-300 text-sm flex gap-2">
                         <span className="text-gray-400">•</span> {r}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-white dark:bg-gray-700 p-5 rounded-xl shadow-sm border border-gray-100 dark:border-gray-600">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <CheckCircle2 className="text-green-500" /> Rest Recommendations
                  </h3>
                  <ul className="space-y-2">
                    {result.restRecommendations?.map((r, i) => (
                      <li key={i} className="text-gray-700 dark:text-gray-300 text-sm flex gap-2">
                         <span className="text-gray-400">•</span> {r}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-white dark:bg-gray-700 p-5 rounded-xl shadow-sm border border-gray-100 dark:border-gray-600">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <CheckCircle2 className="text-green-500" /> Wellness Guidance
                  </h3>
                  <ul className="space-y-2">
                    {result.wellnessGuidance?.map((r, i) => (
                      <li key={i} className="text-gray-700 dark:text-gray-300 text-sm flex gap-2">
                         <span className="text-gray-400">•</span> {r}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="bg-red-50 dark:bg-red-900/20 p-5 rounded-xl border border-red-100 dark:border-red-800">
                 <h3 className="text-lg font-bold text-red-700 dark:text-red-400 mb-3 flex items-center gap-2">
                    <AlertCircle /> Seek Medical Attention If:
                 </h3>
                 <ul className="list-disc pl-5 space-y-1 text-red-600 dark:text-red-300">
                    {result.seekMedicalAttentionIf?.map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ul>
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
