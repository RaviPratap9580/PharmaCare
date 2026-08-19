import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import api from '@/services/api';
import { Activity, HeartPulse, ShieldCheck, Sparkles, Loader2, ClipboardList } from 'lucide-react';

const initialForm = {
  age: '',
  gender: '',
  symptoms: '',
  duration: '',
  existingConditions: '',
};

export default function SymptomChecker() {
  const [formData, setFormData] = useState(initialForm);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setAnalysis(null);

    const { age, gender, symptoms, duration } = formData;
    if (!age || !gender || !symptoms.trim() || !duration.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);

    try {
      const { data } = await api.post('/ai/analyze-symptoms', {
        age: Number(age),
        gender,
        symptoms: formData.symptoms,
        duration: formData.duration,
        existingConditions: formData.existingConditions,
      });

      setAnalysis(data.analysis);
    } catch (fetchError) {
      setError(fetchError.response?.data?.message || fetchError.message || 'Unable to analyze symptoms right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-10 max-w-6xl">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="border-none shadow-xl bg-white dark:bg-slate-900">
          <CardHeader>
            <CardTitle>AI Symptom Analyzer</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Enter your symptoms and health details to get a GPT-powered analysis. This tool provides guidance only and is not a substitute for medical care.
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-2">
                  <span className="text-sm text-slate-500">Age</span>
                  <input
                    type="number"
                    min="0"
                    value={formData.age}
                    onChange={(e) => handleChange('age', e.target.value)}
                    placeholder="Enter your age"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-teal-400 dark:focus:ring-teal-500/20"
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-sm text-slate-500">Gender</span>
                  <select
                    value={formData.gender}
                    onChange={(e) => handleChange('gender', e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-teal-400 dark:focus:ring-teal-500/20"
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                    <option value="prefer_not_to_say">Prefer not to say</option>
                  </select>
                </label>
              </div>

              <label className="space-y-2">
                <span className="text-sm text-slate-500">Symptoms</span>
                <textarea
                  value={formData.symptoms}
                  onChange={(e) => handleChange('symptoms', e.target.value)}
                  rows="4"
                  placeholder="Describe your symptoms in detail"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-teal-400 dark:focus:ring-teal-500/20"
                />
              </label>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-2">
                  <span className="text-sm text-slate-500">Duration</span>
                  <input
                    type="text"
                    value={formData.duration}
                    onChange={(e) => handleChange('duration', e.target.value)}
                    placeholder="e.g. 3 days, 2 weeks"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-teal-400 dark:focus:ring-teal-500/20"
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-sm text-slate-500">Existing Conditions</span>
                  <input
                    type="text"
                    value={formData.existingConditions}
                    onChange={(e) => handleChange('existingConditions', e.target.value)}
                    placeholder="Asthma, diabetes, etc."
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-teal-400 dark:focus:ring-teal-500/20"
                  />
                </label>
              </div>

              {error && <p className="text-sm text-rose-600">{error}</p>}

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  AI-generated information. Not a medical diagnosis.
                </p>
                <Button type="submit" className="w-full sm:w-auto rounded-2xl bg-teal-600 px-6 py-3 text-white hover:bg-teal-700">
                  {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Analyzing...</> : 'Analyze Symptoms'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="border-none shadow-xl bg-white dark:bg-slate-900">
          <CardHeader>
            <CardTitle>Results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {analysis ? (
              <div className="space-y-6">
                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
                  <div className="mb-4 flex items-center gap-3 text-teal-600">
                    <ShieldCheck className="h-5 w-5" />
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Possible Conditions</h3>
                  </div>
                  <pre className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">{Array.isArray(analysis.possible_conditions) ? analysis.possible_conditions.join(', ') : analysis.possible_conditions}</pre>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
                    <div className="mb-3 flex items-center gap-3 text-blue-600">
                      <HeartPulse className="h-5 w-5" />
                      <h4 className="font-semibold text-slate-900 dark:text-white">Severity Level</h4>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-200">{analysis.severity_level}</p>
                  </div>
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
                    <div className="mb-3 flex items-center gap-3 text-indigo-600">
                      <Activity className="h-5 w-5" />
                      <h4 className="font-semibold text-slate-900 dark:text-white">Recovery Estimate</h4>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-200">{analysis.recovery_time_estimate}</p>
                  </div>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
                  <div className="mb-4 flex items-center gap-3 text-amber-600">
                    <Sparkles className="h-5 w-5" />
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Lifestyle Recommendations</h3>
                  </div>
                  <div className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                    {Array.isArray(analysis.lifestyle_recommendations)
                      ? analysis.lifestyle_recommendations.map((item, index) => (
                          <p key={index}>• {item}</p>
                        ))
                      : <p>{analysis.lifestyle_recommendations}</p>}
                  </div>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
                  <div className="mb-4 flex items-center gap-3 text-cyan-600">
                    <ClipboardList className="h-5 w-5" />
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Medical Consultation Recommendation</h3>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-200">{analysis.doctor_consultation_recommendation}</p>
                </div>
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                Submit your symptoms above to view AI-backed guidance.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
