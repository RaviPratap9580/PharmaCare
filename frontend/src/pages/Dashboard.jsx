import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Activity, Clock, Pill, FileSearch, Hospital, CalendarDays, User, MapPin } from 'lucide-react';
import axios from '@/lib/axios';

export default function Dashboard() {
  const [appointments, setAppointments] = useState([]);
  const [latestBmi, setLatestBmi] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const aiModules = [
    { name: 'Disease Analysis', path: '/disease-predictor', icon: <Activity className="w-8 h-8 text-blue-500" />, desc: 'AI-powered symptom checker' },
    { name: 'Recovery Estimation', path: '/recovery-estimator', icon: <Clock className="w-8 h-8 text-green-500" />, desc: 'Predict recovery timelines' },
    { name: 'Prescription Guidance', path: '/prescription-guidance', icon: <Pill className="w-8 h-8 text-purple-500" />, desc: 'Educational guidance' },
    { name: 'Report Analysis', path: '/medical-reports', icon: <FileSearch className="w-8 h-8 text-red-500" />, desc: 'Extract insights from reports' },
    { name: 'BMI Analyzer', path: '/bmi-analyzer', icon: <Activity className="w-8 h-8 text-pink-500" />, desc: 'Personalized AI BMI Insights' },
    { name: 'Medicine Recommendation', path: '/medicine-recommendation', icon: <Pill className="w-8 h-8 text-indigo-500" />, desc: 'Generic medicine insights' },
    { name: 'Nearby Hospitals', path: '/hospital-finder', icon: <Hospital className="w-8 h-8 text-teal-500" />, desc: 'Find closest facilities' },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [appRes, bmiRes] = await Promise.allSettled([
          axios.get('/appointments'),
          axios.get('/bmi/history')
        ]);
        if (appRes.status === 'fulfilled' && appRes.value.data.success) {
          setAppointments(appRes.value.data.data);
        }
        if (bmiRes.status === 'fulfilled' && bmiRes.value.data.success && bmiRes.value.data.records?.length > 0) {
          setLatestBmi(bmiRes.value.data.records[0]);
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getUpdatedStatus = useCallback((app) => {
    if (app.status === 'CANCELLED') return 'CANCELLED';
    const appointmentDateTime = new Date(`${app.appointment_date} ${app.appointment_time}`);
    const now = new Date();
    if (appointmentDateTime < now) {
      return 'COMPLETED';
    }
    return app.status; // SCHEDULED or CONFIRMED
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setAppointments(prev => prev.map(app => {
        const newStatus = getUpdatedStatus(app);
        if (newStatus !== app.status) {
          return { ...app, status: newStatus };
        }
        return app;
      }));
    }, 60000); // Check every 60 seconds

    return () => clearInterval(interval);
  }, [getUpdatedStatus]);

  const upcomingAppointments = appointments.filter(app => app.status === 'SCHEDULED' || app.status === 'CONFIRMED' || app.status === 'CANCELLED');
  const completedAppointments = appointments.filter(app => app.status === 'COMPLETED').sort((a, b) => {
    return new Date(`${b.appointment_date} ${b.appointment_time}`) - new Date(`${a.appointment_date} ${a.appointment_time}`);
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'SCHEDULED': return 'bg-blue-100 text-blue-700';
      case 'CONFIRMED': return 'bg-green-100 text-green-700';
      case 'CANCELLED': return 'bg-red-100 text-red-700';
      case 'COMPLETED': return 'bg-teal-800 text-white'; // Dark Green
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="container mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <div className="mb-10 text-center sm:text-left">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Healthcare AI Dashboard</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">Your central hub for AI-powered health insights.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {aiModules.map((mod, i) => (
          <Link key={i} to={mod.path} className="block group">
            <Card className="h-full border border-gray-100 dark:border-gray-800 hover:shadow-lg transition-all group-hover:border-primary/50">
              <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-full group-hover:scale-110 transition-transform">
                  {mod.icon}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-primary transition-colors">{mod.name}</h3>
                  <p className="text-sm text-gray-500 mt-1">{mod.desc}</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {latestBmi && (
        <div className="mb-10">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-6">
            <Activity className="w-6 h-6 text-primary" /> Your Health Overview
          </h2>
          <div className="bg-gradient-to-r from-blue-500 to-teal-500 rounded-2xl p-6 text-white shadow-lg flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-xl font-bold mb-1">Latest BMI: {latestBmi.bmi}</h3>
              <p className="opacity-90 flex items-center gap-2">
                <span className="font-bold bg-white/20 px-2 py-1 rounded">{latestBmi.category}</span>
                Weight: {latestBmi.weight} kg
              </p>
            </div>
            <Link to="/bmi-analyzer" className="px-6 py-2 bg-white text-teal-600 font-bold rounded-lg hover:bg-gray-50 transition-colors shadow-sm">
              View Detailed AI Plan
            </Link>
          </div>
        </div>
      )}

      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-6">
          <CalendarDays className="w-6 h-6 text-primary" /> Upcoming Appointments
        </h2>
        
        {loading ? (
          <div className="text-center py-10 text-gray-500">Loading appointments...</div>
        ) : upcomingAppointments.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-800">
            <p className="text-gray-500 dark:text-gray-400">You have no upcoming appointments.</p>
            <Link to="/hospital-finder" className="mt-4 inline-block px-4 py-2 bg-primary text-white font-medium rounded-lg hover:bg-primary/90 transition-colors">
              Book Appointment
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {upcomingAppointments.map((app) => (
              <div key={app.id} className="bg-white dark:bg-gray-800 rounded-xl p-5 border border-gray-200 dark:border-gray-700 shadow-sm relative overflow-hidden">
                <div className={`absolute top-0 right-0 px-3 py-1 text-xs font-bold rounded-bl-lg ${getStatusColor(app.status)}`}>
                  {app.status}
                </div>
                <div className="flex items-start justify-between mb-4 mt-2">
                  <div>
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white">{app.facility_name}</h3>
                    {app.doctor_name && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1 mt-1">
                        <User className="w-4 h-4" /> {app.doctor_name}
                      </p>
                    )}
                  </div>
                </div>
                <div className="space-y-2 mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500 flex items-center gap-1"><Clock className="w-4 h-4" /> Date & Time</span>
                    <span className="font-medium text-gray-900 dark:text-white">{new Date(app.appointment_date).toLocaleDateString()} at {app.appointment_time}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500 flex items-center gap-1"><User className="w-4 h-4" /> Patient</span>
                    <span className="font-medium text-gray-900 dark:text-white">{app.patient_name}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {!loading && completedAppointments.length > 0 && (
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-6 border-t pt-10">
            <CalendarDays className="w-6 h-6 text-teal-700 dark:text-teal-400" /> Completed Appointments
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {completedAppointments.map((app) => (
              <Card key={app.id} className="border border-teal-100 dark:border-teal-900 bg-teal-50/30 dark:bg-teal-900/10 shadow-sm relative overflow-hidden">
                <div className={`absolute top-0 right-0 px-3 py-1 text-xs font-bold rounded-bl-lg ${getStatusColor(app.status)}`}>
                  ✓ {app.status}
                </div>
                <CardContent className="p-6">
                  <div className="mb-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-100 text-teal-800 text-sm font-bold mb-3 dark:bg-teal-900/50 dark:text-teal-300">
                      ✓ Appointment Completed Successfully
                    </div>
                    <h3 className="font-bold text-xl text-gray-900 dark:text-white">{app.facility_name}</h3>
                    {app.doctor_name && (
                      <p className="text-sm text-gray-700 dark:text-gray-300 flex items-center gap-1 mt-1">
                        <User className="w-4 h-4" /> {app.doctor_name}
                      </p>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                    <div>
                      <p className="text-gray-500 dark:text-gray-400 text-xs uppercase font-semibold">Completed On</p>
                      <p className="font-medium text-gray-900 dark:text-white">{new Date(app.appointment_date).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400 text-xs uppercase font-semibold">Completed At</p>
                      <p className="font-medium text-gray-900 dark:text-white">{app.appointment_time}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400 text-xs uppercase font-semibold">Patient Name</p>
                      <p className="font-medium text-gray-900 dark:text-white">{app.patient_name}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 dark:text-gray-400 text-xs uppercase font-semibold">Status</p>
                      <p className="font-bold text-teal-700 dark:text-teal-400">{app.status}</p>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700 mt-4">
                    <h4 className="font-bold text-gray-900 dark:text-white mb-2">Appointment Outcome</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Thank you for using PharmaCare. Your appointment has been completed successfully. 
                      If you have ongoing symptoms, consider scheduling a follow-up consultation.
                    </p>
                    <button 
                      onClick={() => navigate('/hospital-finder', { state: { prefillFacility: app.facility_name, prefillDoctor: app.doctor_name } })}
                      className="mt-4 w-full sm:w-auto px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-lg transition-colors text-sm"
                    >
                      Book Follow-Up Appointment
                    </button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
