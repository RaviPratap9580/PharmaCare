import { useState } from 'react';
import api from '@/lib/axios';
import { Pill, Search, AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { toast } from 'sonner';
import MedicalDisclaimer from '@/components/MedicalDisclaimer';

export default function MedicineRecommendation() {
  const [disease, setDisease] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!disease.trim()) {
      toast.error('Please enter a disease or condition');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await api.get(`/ai/medicines/recommend?disease=${encodeURIComponent(disease)}`);
      setResult(response.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch recommendations.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-12 px-4 sm:px-6 lg:px-8 animate-in fade-in zoom-in duration-500">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white tracking-tight flex items-center justify-center gap-3">
          <Pill className="h-10 w-10 text-primary" />
          Generic Medicine Guide
        </h1>
        <p className="mt-4 text-lg text-gray-500 dark:text-gray-400">
          Learn about common generic medicines associated with specific conditions.
        </p>
      </div>

      <div className="max-w-2xl mx-auto mb-10">
        <form onSubmit={handleSubmit} className="relative">
          <div className="flex shadow-sm rounded-md">
            <div className="relative flex-grow focus-within:z-10">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                className="focus:ring-primary focus:border-primary block w-full rounded-none rounded-l-md pl-10 sm:text-sm border-gray-300 dark:bg-gray-800 dark:border-gray-700 p-4"
                placeholder="E.g. Viral Fever, Cold, Acid Reflux..."
                value={disease}
                onChange={(e) => setDisease(e.target.value)}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="-ml-px relative inline-flex items-center space-x-2 px-6 py-4 border border-transparent text-sm font-medium rounded-r-md text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 border-t-2 border-white rounded-full animate-spin"></div>
              ) : (
                'Search'
              )}
            </button>
          </div>
        </form>
      </div>

      {result && (
        <div className="space-y-6 animate-in slide-in-from-bottom-8 duration-500">
          
          <MedicalDisclaimer />

          {result.generalAdvice && (
            <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-xl border border-blue-100 dark:border-blue-800 mt-6">
              <div className="flex items-start gap-3">
                <Info className="h-6 w-6 text-blue-500 shrink-0 mt-1" />
                <div>
                  <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-2">General Advice</h3>
                  <p className="text-blue-800 dark:text-blue-200">{result.generalAdvice}</p>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            {result.genericMedicines?.map((med, index) => (
              <div key={index} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow">
                <div className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 p-4">
                  <span className="text-xs font-semibold text-primary uppercase tracking-wider">{med.category}</span>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mt-1">{med.name}</h3>
                </div>
                
                <div className="p-5 space-y-4">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-200 flex items-center gap-2 mb-2">
                      <CheckCircle2 className="h-4 w-4 text-green-500" /> Guidance
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 pl-6">{med.dosageGuidance}</p>
                  </div>
                  
                  {med.precautions && med.precautions.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-200 flex items-center gap-2 mb-2">
                        <AlertCircle className="h-4 w-4 text-yellow-500" /> Precautions
                      </h4>
                      <ul className="text-sm text-gray-600 dark:text-gray-400 pl-6 space-y-1">
                        {med.precautions.map((p, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-yellow-500 mt-1">•</span> {p}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {med.sideEffects && med.sideEffects.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-200 flex items-center gap-2 mb-2">
                        <AlertCircle className="h-4 w-4 text-red-500" /> Possible Side Effects
                      </h4>
                      <ul className="text-sm text-gray-600 dark:text-gray-400 pl-6 space-y-1">
                        {med.sideEffects.map((s, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-red-500 mt-1">•</span> {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

        </div>
      )}
    </div>
  );
}
