import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import api from '@/services/api';
import { Activity, AlertTriangle, MapPin } from 'lucide-react';

export default function DiseasePredictor() {
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('male');
  const [symptoms, setSymptoms] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const validateForm = () => {
    if (!age || Number(age) <= 0 || Number(age) > 120) {
      setError('Please enter a valid age between 1 and 120.');
      return false;
    }

    if (!symptoms.trim() || symptoms.trim().length < 5) {
      setError('Please describe your symptoms clearly before submitting.');
      return false;
    }

    return true;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setResults(null);

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const { data } = await api.post('/disease/predict', {
        age: Number(age),
        gender,
        symptoms: symptoms.trim(),
      });

      if (!data || data.success === false) {
        throw new Error(data?.message || 'Disease prediction request failed.');
      }

      setResults(data);
      // Save for AI Chatbot context
      localStorage.setItem('latestDiseaseAnalysis', JSON.stringify({
        symptoms: symptoms.trim(),
        prediction: data.prediction,
        severity: data.severity,
        guidance: data.guidance,
        recoveryEstimate: data.recoveryEstimate
      }));
    } catch (fetchError) {
      setError(
        fetchError.response?.data?.message || fetchError.message || 'Unable to predict disease right now.'
      );
    } finally {
      setLoading(false);
    }
  };

  const navigateToHospitalFinder = (isEmergency = false) => {
    navigate('/hospital-finder', {
      state: {
        predictedDisease: results?.prediction,
        severity: results?.severity,
        isEmergency,
      }
    });
  };

  return (
    <div className="container mx-auto px-4 py-10 max-w-6xl">
      <div className="mb-8 rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-lg dark:border-slate-800 dark:bg-slate-950">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">AI Disease Prediction</h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              AI-generated health information is for educational purposes only and is not a medical diagnosis.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-teal-500/20">
            <Activity className="h-4 w-4" /> Gemini-powered prediction
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_0.9fr]">
        <Card className="border-none shadow-xl bg-white dark:bg-slate-900 h-fit">
          <CardHeader>
            <CardTitle>Enter your details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2">
                  <span className="text-sm text-slate-500 dark:text-slate-400">Age</span>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="25"
                    className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-teal-400 dark:focus:ring-teal-500/20"
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-sm text-slate-500 dark:text-slate-400">Gender</span>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-teal-400 dark:focus:ring-teal-500/20"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                    <option value="prefer_not_to_say">Prefer not to say</option>
                  </select>
                </label>
              </div>

              <label className="space-y-2">
                <span className="text-sm text-slate-500 dark:text-slate-400">Symptoms</span>
                <textarea
                  rows="6"
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  placeholder="Example: fever, headache, body pain"
                  className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-teal-400 dark:focus:ring-teal-500/20"
                />
              </label>

              {error && <p className="text-sm text-rose-600">{error}</p>}

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  AI-generated health information is for educational purposes only and is not a medical diagnosis.
                </p>
                <Button type="submit" className="w-full sm:w-auto rounded-2xl bg-teal-600 px-6 py-3 text-white hover:bg-teal-700">
                  {loading ? 'Predicting...' : 'Predict Disease'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="border-none shadow-xl bg-white dark:bg-slate-900">
          <CardHeader>
            <CardTitle>Prediction Results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {loading && (
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                Predicting conditions via AI, please wait...
              </div>
            )}

            {!loading && !results && (
              <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                Enter your details and symptoms to receive professional AI-based guidance.
              </div>
            )}

            {results && (
              <div className="space-y-6">
                
                {/* 1. Disease Predictor Core Results */}
                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
                  <h2 className="text-xl font-bold mb-3">Predicted Condition</h2>
                  <p className="text-base text-slate-700 dark:text-slate-300">{results.prediction}</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
                    <p className="text-sm text-slate-500 dark:text-slate-400">Severity</p>
                    <p className="mt-2 text-xl font-semibold text-slate-900 dark:text-white">{results.severity || 'Unknown'}</p>
                  </div>
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
                    <p className="text-sm text-slate-500 dark:text-slate-400">Confidence</p>
                    <p className="mt-2 text-xl font-semibold text-slate-900 dark:text-white">{results.confidence || 'Unknown'}</p>
                  </div>
                </div>

                {/* 2. Emergency Detection (If triggered, hide medicine & recovery) */}
                {results.emergencyDetected ? (
                  <div className="rounded-3xl border-2 border-red-500 bg-red-50 p-6 dark:bg-red-900/20 shadow-lg animate-pulse">
                    <div className="flex items-center gap-3 mb-4">
                      <AlertTriangle className="w-8 h-8 text-red-600 dark:text-red-500" />
                      <h2 className="text-xl font-bold text-red-700 dark:text-red-400">🚨 SEEK IMMEDIATE MEDICAL ATTENTION</h2>
                    </div>
                    <p className="text-red-800 dark:text-red-300 mb-6 font-medium">
                      Your symptoms indicate a possible medical emergency. Do not wait.
                    </p>
                    <Button 
                      onClick={() => navigateToHospitalFinder(true)} 
                      className="w-full bg-red-600 hover:bg-red-700 text-white rounded-xl py-6 text-lg font-bold shadow-md"
                    >
                      <MapPin className="w-5 h-5 mr-2" /> Find Emergency Hospital
                    </Button>
                  </div>
                ) : (
                  <>
                    {/* 3. Educational Guidance */}
                    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 border-b pb-2 dark:border-slate-800">Educational Guidance</h3>
                      
                      {results.guidance && (
                        <div className="space-y-4">
                          {results.guidance.hydration && (
                            <div>
                              <p className="text-sm font-semibold text-teal-700 dark:text-teal-400 mb-1">Hydration Advice</p>
                              <p className="text-sm text-slate-700 dark:text-slate-300">{results.guidance.hydration}</p>
                            </div>
                          )}
                          {results.guidance.diet && (
                            <div>
                              <p className="text-sm font-semibold text-teal-700 dark:text-teal-400 mb-1">Diet Suggestions</p>
                              <p className="text-sm text-slate-700 dark:text-slate-300">{results.guidance.diet}</p>
                            </div>
                          )}
                          {results.guidance.rest && (
                            <div>
                              <p className="text-sm font-semibold text-teal-700 dark:text-teal-400 mb-1">Rest Recommendations</p>
                              <p className="text-sm text-slate-700 dark:text-slate-300">{results.guidance.rest}</p>
                            </div>
                          )}
                          {results.guidance.monitoring && (
                            <div>
                              <p className="text-sm font-semibold text-teal-700 dark:text-teal-400 mb-1">Monitoring Instructions</p>
                              <p className="text-sm text-slate-700 dark:text-slate-300">{results.guidance.monitoring}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* 4. Medicine Recommendation */}
                    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 border-b pb-2 dark:border-slate-800">Generic OTC Medicine Suggestions</h3>
                      <div className="space-y-4">
                        {Array.isArray(results.medicineSuggestions) && results.medicineSuggestions.length > 0 ? (
                          results.medicineSuggestions.map((med, i) => (
                            <div key={i} className="rounded-xl bg-white p-4 shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-700">
                              <p className="font-semibold text-teal-700 dark:text-teal-400 text-lg mb-2">{med.name}</p>
                              {med.purpose && <p className="text-sm text-slate-600 dark:text-slate-400 mt-1"><span className="font-medium text-slate-800 dark:text-slate-200">Purpose:</span> {med.purpose}</p>}
                              {med.dosage && <p className="text-sm text-slate-600 dark:text-slate-400 mt-1"><span className="font-medium text-slate-800 dark:text-slate-200">Dosage Guidance:</span> {med.dosage}</p>}
                              {(med.precautions || med.note) && <p className="text-sm text-slate-500 dark:text-slate-500 mt-1"><span className="font-medium text-slate-800 dark:text-slate-200">Precautions:</span> {med.precautions || med.note}</p>}
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-slate-500">No general medicine information available.</p>
                        )}
                        <p className="text-xs text-slate-500 italic mt-4">* Educational disclaimer: Please consult a pharmacist or doctor before taking any medication.</p>
                      </div>
                    </div>

                    {/* 5. Recovery Estimation */}
                    {results.recoveryEstimate && (
                      <div className="rounded-3xl border border-blue-100 bg-blue-50 p-5 dark:border-blue-900/30 dark:bg-blue-900/10">
                        <h3 className="text-lg font-bold text-blue-800 dark:text-blue-400 mb-2">Recovery Estimate</h3>
                        <div className="flex items-end gap-2 mb-3">
                          <span className="text-3xl font-black text-blue-900 dark:text-blue-300">
                            {results.recoveryEstimate.minDays}-{results.recoveryEstimate.maxDays}
                          </span>
                          <span className="text-sm font-semibold text-blue-700 dark:text-blue-400 mb-1">days</span>
                        </div>
                        <p className="text-sm text-blue-800 dark:text-blue-300 font-medium">
                          {results.recoveryEstimate.message}
                        </p>
                      </div>
                    )}
                  </>
                )}

                {/* 6. Hospital Finder Integration (Show for all non-emergency) */}
                {!results.emergencyDetected && (
                  <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800 text-center">
                    <MapPin className="w-8 h-8 text-teal-600 mx-auto mb-3" />
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Need Professional Care?</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-5">
                      Find nearby hospitals, clinics, and pharmacies based on your predicted condition.
                    </p>
                    <Button 
                      onClick={() => navigateToHospitalFinder(false)} 
                      className="bg-teal-600 hover:bg-teal-700 text-white rounded-xl py-2 px-6"
                    >
                      Find Nearby Healthcare Facilities
                    </Button>
                  </div>
                )}

                {results.disclaimer && (
                  <div className="mt-6 rounded-2xl bg-yellow-50 p-4 border border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-900/50">
                    <p className="text-xs font-medium text-yellow-800 dark:text-yellow-500 text-center">
                      {results.disclaimer}
                    </p>
                  </div>
                )}

              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
