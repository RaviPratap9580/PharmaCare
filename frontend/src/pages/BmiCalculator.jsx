import { useState } from 'react';
import { Activity, Scale, Info, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from 'react-router-dom';

export default function BmiCalculator() {
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [bmi, setBmi] = useState(null);
  const [category, setCategory] = useState('');

  const calculateBMI = (e) => {
    e.preventDefault();
    if (height && weight) {
      const h = parseFloat(height) / 100; // convert cm to m
      const w = parseFloat(weight);
      const bmiValue = (w / (h * h)).toFixed(1);
      setBmi(bmiValue);
      
      if (bmiValue < 18.5) setCategory('Underweight');
      else if (bmiValue < 25) setCategory('Normal weight');
      else if (bmiValue < 30) setCategory('Overweight');
      else setCategory('Obese');
    }
  };

  const getMeterRotation = () => {
    if (!bmi) return -90;
    const value = parseFloat(bmi);
    if (value < 15) return -90;
    if (value > 40) return 90;
    return ((value - 15) / 25) * 180 - 90;
  };

  const getColorClass = () => {
    if (!bmi) return 'text-slate-400';
    if (category === 'Underweight') return 'text-blue-500';
    if (category === 'Normal weight') return 'text-emerald-500';
    if (category === 'Overweight') return 'text-orange-500';
    return 'text-red-500';
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4 flex items-center justify-center gap-3">
          <Scale className="w-10 h-10 text-teal-500" /> BMI Calculator
        </h1>
        <p className="text-slate-500 dark:text-slate-400">
          Body Mass Index (BMI) is a simple calculation using a person's height and weight to determine if their weight is healthy.
        </p>
      </div>

      <div className="flex flex-col md:flex-row max-w-4xl mx-auto gap-8 items-start">
        <Card className="glass-card border-none bg-white dark:bg-slate-900 flex-1 w-full">
          <CardContent className="p-8">
            <form onSubmit={calculateBMI} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Height (in cm)</label>
                <Input 
                  type="number" 
                  required 
                  className="rounded-xl py-6 text-lg" 
                  placeholder="170" 
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Weight (in kg)</label>
                <Input 
                  type="number" 
                  required 
                  className="rounded-xl py-6 text-lg" 
                  placeholder="65" 
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full py-6 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-lg shadow-lg shadow-teal-500/30">
                Calculate BMI
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="glass-card border-none bg-slate-50 dark:bg-slate-900/50 flex-1 w-full relative overflow-hidden">
          <CardContent className="p-8 text-center h-full flex flex-col justify-center min-h-[300px]">
            {bmi ? (
              <div className="animate-in fade-in zoom-in duration-500">
                <div className="relative w-48 h-24 mx-auto mb-6 overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-48 rounded-full border-[16px] border-slate-200 dark:border-slate-800"></div>
                  <div className="absolute top-0 left-0 w-full h-48 rounded-full border-[16px] border-transparent border-t-emerald-500 border-l-blue-500 border-r-red-500 border-b-transparent transform -rotate-45 opacity-80"></div>
                  <div 
                    className="absolute top-[88px] left-1/2 w-2 h-20 bg-slate-800 dark:bg-white rounded-full origin-bottom -translate-x-1/2 transition-transform duration-1000 ease-out"
                    style={{ transform: `translateX(-50%) rotate(${getMeterRotation()}deg)` }}
                  ></div>
                  <div className="absolute bottom-[-8px] left-1/2 w-4 h-4 bg-slate-800 dark:bg-white rounded-full -translate-x-1/2"></div>
                </div>
                
                <h3 className="text-5xl font-extrabold text-slate-900 dark:text-white mb-2">{bmi}</h3>
                <p className={`text-xl font-bold mb-6 ${getColorClass()}`}>{category}</p>
                
                <div className="bg-white dark:bg-slate-800 p-4 rounded-xl text-sm text-left">
                  <h4 className="font-semibold flex items-center gap-2 mb-2">
                    <Info className="w-4 h-4 text-teal-500" /> Recommendations
                  </h4>
                  <p className="text-slate-500 dark:text-slate-400">
                    {category === 'Normal weight' ? 'Great job! Maintain your current healthy lifestyle.' : 'Consult our doctors or dietitians for a personalized health plan.'}
                  </p>
                  {category !== 'Normal weight' && (
                    <Button asChild variant="link" className="px-0 text-teal-600">
                      <Link to="/doctors">Consult Doctor <ArrowRight className="w-4 h-4 ml-1" /></Link>
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-slate-400 dark:text-slate-500 flex flex-col items-center">
                <Activity className="w-16 h-16 mb-4 opacity-50" />
                <p>Enter your details to see your BMI result</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
