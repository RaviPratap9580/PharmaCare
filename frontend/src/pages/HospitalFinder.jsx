import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from '@/lib/axios';
import { MapPin, Hospital, Phone, Star, AlertCircle, Compass, Search, Navigation, Crosshair, Map as MapIcon, Loader2, Route, ExternalLink, Clock, Stethoscope, Mail, Globe, User, Info, ArrowLeft, Banknote, ShieldAlert, Calendar, X } from 'lucide-react';
import { toast } from 'sonner';

const CATEGORIES = ['All', 'Hospital', 'Doctor', 'Clinic', 'Pharmacy'];

class HospitalErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Healthcare Finder Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 text-center bg-red-50 text-red-700 h-full flex flex-col items-center justify-center rounded-2xl m-4 border border-red-200">
          <AlertCircle className="w-16 h-16 mb-4 text-red-500 mx-auto" />
          <h2 className="text-2xl font-bold mb-2">Something went wrong</h2>
          <p className="mb-4">The healthcare finder could not display this facility.</p>
          <pre className="text-xs bg-red-100 p-4 rounded text-left overflow-auto max-w-full mb-4">
            {this.state.error?.toString()}
          </pre>
          <button 
            type="button"
            onClick={() => this.setState({ hasError: false })} 
            className="px-6 py-2 bg-red-600 text-white font-medium rounded-lg shadow-sm hover:bg-red-700 transition-colors"
          >
            Go Back
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}



function HospitalFinderContent() {
  const [location, setLocation] = useState({ lat: null, lng: null });
  const [locationStatus, setLocationStatus] = useState('pending');
  const [manualLocation, setManualLocation] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFacility, setSelectedFacility] = useState(null);
  const [facilityDetails, setFacilityDetails] = useState(null);

  const routeLocation = useLocation();
  const prefillFacility = routeLocation.state?.prefillFacility;
  const prefillDoctor = routeLocation.state?.prefillDoctor;
  const isEmergency = routeLocation.state?.isEmergency;

  useEffect(() => {
    if (prefillFacility) {
      setManualLocation(prefillFacility);
    }
  }, [prefillFacility]);

  // Booking Modal State
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    patientName: '',
    phone: '',
    email: '',
    date: '',
    time: '',
    doctorName: '',
    reason: ''
  });

  const { data: facilities = [], isLoading: facilitiesLoading, isError, error: fetchError } = useQuery({
    queryKey: ['nearbyFacilities', location.lat, location.lng, manualLocation],
    queryFn: async () => {
      let url = '/hospitals/nearby?radius=5000';
      if (location.lat && location.lng) {
        url += `&lat=${location.lat}&lng=${location.lng}`;
      } else if (manualLocation) {
        url += `&location_text=${encodeURIComponent(manualLocation)}`;
      } else {
        return [];
      }
      
      const response = await axios.get(url);
      return response.data.facilities || [];
    },
    enabled: !!((location.lat && location.lng) || manualLocation),
    staleTime: 5 * 60 * 1000,
    retry: 1
  });

  const locateUser = useCallback(() => {
    setLocationStatus('fetching');
    setManualLocation('');

    if (!navigator.geolocation) {
      setLocationStatus('error');
      toast.error('Geolocation is not supported by your browser');
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocationStatus('success');
        const newLoc = { lat: position.coords.latitude, lng: position.coords.longitude };
        setLocation(newLoc);
      },
      (error) => {
        setLocationStatus('error');
        toast.error('Unable to retrieve location.');
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );
  }, []);

  useEffect(() => {
    locateUser();
  }, [locateUser]);

  const handleManualSearch = (e) => {
    e.preventDefault();
    const trimmedLocation = manualLocation.trim();
    if (!trimmedLocation) {
      toast.error("Please enter a city or area");
      return;
    }
    setLocation({ lat: null, lng: null });
    setLocationStatus('success');
  };

  const filteredFacilities = useMemo(() => {
    return facilities.filter(f => {
      if (activeCategory !== 'All' && f.primaryType !== activeCategory.toLowerCase()) return false;
      if (searchQuery.trim() && !(f.name || '').toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    });
  }, [facilities, activeCategory, searchQuery]);

  const handleFacilityClick = useCallback((facility) => {
    if (!facility) return;
    try {
      setSelectedFacility(facility);
      // No more fake fallback details
      setFacilityDetails(facility);
    } catch (err) {
      console.error("Error setting facility:", err);
      toast.error("Unable to load facility details");
    }
  }, []);

  useEffect(() => {
    if (prefillFacility && facilities.length > 0) {
      const match = facilities.find(f => (f.name || '').toLowerCase().includes(prefillFacility.toLowerCase()));
      if (match && selectedFacility?.id !== match.id) {
        handleFacilityClick(match);
        setBookingForm(prev => ({ ...prev, doctorName: prefillDoctor || '' }));
        setShowBookingModal(true);
      }
    }
  }, [prefillFacility, facilities, selectedFacility, handleFacilityClick, prefillDoctor]);

  const openDirections = (facility) => {
    if (!facility || !facility.lat || !facility.lng) {
      toast.error('Directions unavailable for this location (missing coordinates)');
      return;
    }
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${facility.lat},${facility.lng}`, '_blank');
  };

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    if (!bookingForm.patientName || !bookingForm.phone || !bookingForm.date || !bookingForm.time) {
      toast.error('Please fill in all required fields');
      return;
    }

    setBookingLoading(true);
    try {
      const payload = {
        facilityId: selectedFacility?.id || 'unknown',
        facilityName: selectedFacility?.name || 'Unknown Facility',
        doctorName: bookingForm.doctorName,
        patientName: bookingForm.patientName,
        phone: bookingForm.phone,
        email: bookingForm.email,
        date: bookingForm.date,
        time: bookingForm.time,
        reason: bookingForm.reason
      };

      const res = await axios.post('/appointments', payload);
      if (res.data.success) {
        toast.success(`Appointment Confirmed with ${selectedFacility?.name}`);
        setShowBookingModal(false);
        setBookingForm({
          patientName: '',
          phone: '',
          email: '',
          date: '',
          time: '',
          doctorName: '',
          reason: ''
        });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to book appointment');
    } finally {
      setBookingLoading(false);
    }
  };

  const renderBookingModal = () => {
    if (!showBookingModal) return null;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-lg overflow-hidden border border-gray-200 dark:border-gray-800 flex flex-col max-h-[90vh]">
          <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-slate-900/50">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" /> Book Appointment
              </h2>
              <p className="text-sm text-gray-500 mt-1">{selectedFacility?.name}</p>
            </div>
            <button type="button" onClick={() => setShowBookingModal(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-2">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <form onSubmit={handleBookAppointment} className="p-6 overflow-y-auto space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Patient Name *</label>
              <input type="text" required value={bookingForm.patientName} onChange={(e) => setBookingForm({...bookingForm, patientName: e.target.value})} className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-primary text-gray-900 dark:text-white" placeholder="John Doe" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone Number *</label>
                <input type="tel" required value={bookingForm.phone} onChange={(e) => setBookingForm({...bookingForm, phone: e.target.value})} className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-primary text-gray-900 dark:text-white" placeholder="+91 98765 43210" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                <input type="email" value={bookingForm.email} onChange={(e) => setBookingForm({...bookingForm, email: e.target.value})} className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-primary text-gray-900 dark:text-white" placeholder="john@example.com" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date *</label>
                <input type="date" required value={bookingForm.date} onChange={(e) => setBookingForm({...bookingForm, date: e.target.value})} className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-primary text-gray-900 dark:text-white" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Time Slot *</label>
                <input type="time" required value={bookingForm.time} onChange={(e) => setBookingForm({...bookingForm, time: e.target.value})} className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-primary text-gray-900 dark:text-white" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Select Doctor (Optional)</label>
              <select value={bookingForm.doctorName} onChange={(e) => setBookingForm({...bookingForm, doctorName: e.target.value})} className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-primary text-gray-900 dark:text-white">
                <option value="">Any Available Doctor</option>
                {(facilityDetails?.doctors || []).map((doc, i) => (
                  <option key={i} value={doc.name}>{doc.name} - {doc.spec}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Reason for Visit</label>
              <textarea value={bookingForm.reason} onChange={(e) => setBookingForm({...bookingForm, reason: e.target.value})} className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-primary text-gray-900 dark:text-white resize-none" rows="3" placeholder="Briefly describe your symptoms or reason for visit..."></textarea>
            </div>

            <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
              <button type="submit" disabled={bookingLoading} className="w-full flex items-center justify-center py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-70 disabled:cursor-not-allowed">
                {bookingLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm Booking'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  // Render Detailed Panel
  const renderDetailsPanel = () => {
    if (!selectedFacility || !facilityDetails) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-8 text-center h-full min-h-[400px]">
           <Hospital className="w-16 h-16 text-gray-300 dark:text-gray-700 mb-4" />
           <h3 className="text-xl font-bold text-gray-500 dark:text-gray-400">Select a facility to view details</h3>
           <p className="mt-2 text-gray-400">Detailed information, doctors, and routes will appear here.</p>
        </div>
      );
    }

    return (
      <div className="flex-1 flex flex-col bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden h-full">
        {/* Header Section */}
        <div className="p-6 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-slate-900/50">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{selectedFacility?.name || "Information not available"}</h2>
              <div className="flex items-center text-sm font-bold mt-2 text-gray-600 dark:text-gray-400">
                {selectedFacility?.rating > 0 ? (
                  <>
                    <Star className="w-4 h-4 mr-1 text-amber-500 fill-current" />
                    <span className="text-amber-500">{selectedFacility.rating} Rating</span>
                    <span className="ml-1">({selectedFacility?.numReviews || 0} Reviews)</span>
                  </>
                ) : (
                  <span>No ratings available</span>
                )}
              </div>
            </div>
            <div className={`px-3 py-1 rounded text-sm font-bold uppercase tracking-wider ${
              selectedFacility?.openNow === true ? 'bg-green-100 text-green-700' : 
              selectedFacility?.openNow === false ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
            }`}>
              {selectedFacility?.openNow === true ? 'Open Now' : selectedFacility?.openNow === false ? 'Closed' : 'Status Unknown'}
            </div>
          </div>
          
          <div className="flex flex-wrap gap-3">
            {selectedFacility?.phone && (
              <button type="button" onClick={() => toast.success(`Calling ${selectedFacility.phone}...`)} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-white dark:bg-slate-800 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors shadow-sm">
                <Phone className="w-4 h-4" /> Call Now
              </button>
            )}
            <button type="button" onClick={() => openDirections(selectedFacility)} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-white dark:bg-slate-800 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors shadow-sm">
              <Route className="w-4 h-4 text-primary" /> Get Directions
            </button>
            {selectedFacility?.primaryType !== 'pharmacy' ? (
              <button type="button" onClick={() => setShowBookingModal(true)} className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors shadow-sm">
                <Calendar className="w-4 h-4" /> Book Appointment
              </button>
            ) : (
              <div className="flex-1 sm:flex-none flex items-center justify-center px-4 py-2 text-xs font-medium text-amber-700 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                Appointments are available only for hospitals, clinics, and doctors.
              </div>
            )}
          </div>
        </div>

        {/* Content Section */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Left Col Details */}
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Overview</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                  {facilityDetails?.description || "Information not available"}
                </p>
              </div>

              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <Info className="w-5 h-5 text-primary" /> Contact Details
                </h3>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3 text-sm text-gray-700 dark:text-gray-300">
                    <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>{selectedFacility?.address || "Address not available"}</span>
                  </li>
                  <li className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
                    <Phone className="w-4 h-4 text-primary shrink-0" />
                    <span>{selectedFacility?.phone || "Phone number unavailable"}</span>
                  </li>
                  <li className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
                    <Globe className="w-4 h-4 text-primary shrink-0" />
                    <span>{selectedFacility?.website || "Website not available"}</span>
                  </li>
                  <li className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
                    <Clock className="w-4 h-4 text-primary shrink-0" />
                    <span>Timings: <span className="font-medium">{selectedFacility?.openNow === true ? "Open Now" : selectedFacility?.openNow === false ? "Closed" : "Hours not available"}</span></span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Right Col Details */}
            <div className="space-y-6">
              {selectedFacility?.emergencyAvailable && (
                <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 p-4 rounded-xl border border-red-100 dark:border-red-800 flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-sm">24/7 Emergency Care</h4>
                    <p className="text-xs mt-1">This facility provides round-the-clock emergency medical services.</p>
                  </div>
                </div>
              )}

              <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <Stethoscope className="w-5 h-5 text-primary" /> Specializations
                  </h3>
                  {(selectedFacility?.specializations || []).length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {(selectedFacility?.specializations || []).map((spec, i) => (
                        <span key={i} className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-xs font-medium px-2.5 py-1 rounded-md">
                          {spec}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 italic">Specialization information not available</p>
                  )}
                </div>

              {selectedFacility?.primaryType !== 'pharmacy' ? (
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <User className="w-5 h-5 text-primary" /> Available Doctors
                  </h3>
                  {(selectedFacility?.doctors || []).length > 0 ? (
                    <div className="space-y-3">
                      {(selectedFacility?.doctors || []).map((doc, i) => (
                        <div key={i} className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-xl border border-gray-100 dark:border-gray-700">
                          <div className="flex justify-between items-start mb-1">
                            <h4 className="font-bold text-sm text-gray-900 dark:text-white">{doc?.name || "Doctor"}</h4>
                            <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded font-bold">{doc?.experience || "N/A"}</span>
                          </div>
                          <p className="text-xs text-gray-500 font-medium mb-2">{doc?.specialization || "Specialist"} • {doc?.qualification || "Qualification"}</p>
                          <div className="text-[11px] text-gray-600 dark:text-gray-400 space-y-1">
                            <p className="flex items-center gap-1.5"><Clock className="w-3 h-3" /> {doc?.availability || "Contact facility"}</p>
                            <p className="flex items-center gap-1.5"><Globe className="w-3 h-3" /> {doc?.languages || "Multilingual"}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 italic">Doctor information currently unavailable</p>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-[1600px] mx-auto py-8 px-4 sm:px-6 lg:px-8 h-[calc(100vh-4rem)] flex flex-col relative">
      {renderBookingModal()}
      
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <Hospital className="h-8 w-8 text-primary" />
            Healthcare Finder
          </h1>
          <p className="mt-2 text-gray-500 dark:text-gray-400">
            Find hospitals, doctors, and pharmacies within a 5KM radius.
          </p>
        </div>

        <div className="flex gap-2">
          <form onSubmit={handleManualSearch} className="flex gap-2">
            <input
              type="text"
              placeholder="City, Area, or Pincode"
              value={manualLocation}
              onChange={(e) => setManualLocation(e.target.value)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary outline-none"
            />
            <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 transition-colors shadow-sm">
              Search Area
            </button>
          </form>
          <button 
            type="button"
            onClick={(e) => { e.preventDefault(); locateUser(); }}
            className="px-4 py-2 bg-primary/10 text-primary border border-primary/20 rounded-lg hover:bg-primary/20 transition-colors flex items-center gap-2 font-medium"
            title="Use my current GPS location"
          >
            <Crosshair className="w-5 h-5" />
            <span className="hidden sm:inline">My Location</span>
          </button>
        </div>
      </div>

      {(locationStatus === 'fetching' || (facilitiesLoading && locationStatus === 'success')) ? (
        <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-800">
          <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
          <p className="text-lg text-gray-600 dark:text-gray-400 font-medium">
            {locationStatus === 'fetching' ? 'Detecting your high-accuracy location...' : 'Scanning 5KM radius for healthcare facilities...'}
          </p>
        </div>
      ) : locationStatus === 'error' && !manualLocation ? (
        <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-800 p-8 text-center">
          <AlertCircle className="h-16 w-16 text-red-500 mb-6" />
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Location Access Failed</h3>
          <p className="text-gray-500 dark:text-gray-400 max-w-md mb-8">
            We couldn't detect your GPS location automatically. Please enable location services or manually enter your city/area in the search bar above.
          </p>
          <button 
            type="button"
            onClick={(e) => { e.preventDefault(); locateUser(); }}
            className="px-6 py-3 bg-primary text-white font-medium rounded-xl shadow-md hover:bg-primary/90 transition-all flex items-center gap-2"
          >
            <Compass className="w-5 h-5" /> Try Detecting Again
          </button>
        </div>
      ) : (
        <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
          
          {/* Left Panel: Results & Filters */}
          <div className={`w-full lg:w-[400px] xl:w-[500px] flex-col gap-4 min-h-0 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-4 ${selectedFacility ? 'hidden lg:flex' : 'flex'}`}>
            
            <div className="flex flex-col gap-3 shrink-0">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Filter by name or specialty..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary outline-none text-gray-900 dark:text-white"
                />
              </div>
              <div className="flex flex-wrap gap-2 pb-2 border-b border-gray-100 dark:border-gray-800">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                      activeCategory === cat 
                        ? 'bg-primary text-white' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar">
              {isError && (
                <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium">
                  {fetchError?.response?.data?.message || fetchError?.message || "Failed to fetch facilities. Please try a different location."}
                </div>
              )}
              {!isError && filteredFacilities.length === 0 && (
                <div className="text-center py-10 text-gray-500">
                  <MapIcon className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  <p className="font-medium">No facilities found within 5KM.</p>
                  <p className="text-sm mt-1">Try adjusting your filters or location.</p>
                </div>
              )}
              {filteredFacilities.map((facility) => {
                return (
                  <div 
                    key={facility.id} 
                    onClick={() => handleFacilityClick(facility)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer ${
                      selectedFacility?.id === facility.id 
                        ? 'border-primary ring-1 ring-primary shadow-md bg-primary/5 dark:bg-primary/10' 
                        : 'border-gray-200 dark:border-gray-700 hover:border-primary/50 bg-white dark:bg-gray-800 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2 gap-2">
                      <h3 className="font-bold text-gray-900 dark:text-white leading-tight">
                        {facility?.name || "Unnamed Facility"}
                      </h3>
                      <div className="flex items-center text-sm font-bold text-amber-500 bg-amber-50 dark:bg-amber-500/10 px-2 py-0.5 rounded shrink-0">
                        <Star className="w-3.5 h-3.5 mr-1 fill-current" />
                        {facility?.rating || 0}
                      </div>
                    </div>
                    
                    <div className="space-y-2 mb-3">
                      <div className="flex items-start text-sm text-gray-600 dark:text-gray-400">
                        <MapPin className="w-4 h-4 mr-2 mt-0.5 text-gray-400 shrink-0" />
                        <span className="line-clamp-2 leading-snug">{facility?.address || "Address not available"}</span>
                      </div>
                      <div className="flex items-center text-sm font-medium">
                        <Navigation className="w-4 h-4 mr-2 text-primary shrink-0" />
                        <span className="text-primary">{facility?.distance || 0} km away</span>
                        <span className="mx-2 text-gray-300">•</span>
                        <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider ${
                          facility?.openNow === true ? 'bg-green-100 text-green-700' : 
                          facility?.openNow === false ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {facility?.openNow === true ? 'Open' : facility?.openNow === false ? 'Closed' : 'Status Unknown'}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-3">
                      <span className="text-[10px] font-bold px-2 py-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded uppercase tracking-wider">
                        {facility?.primaryType || "Facility"}
                      </span>
                      {(facility?.specializations || []).slice(0, 2).map((spec, i) => (
                        <span key={i} className="text-[10px] font-medium px-2 py-1 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 rounded">
                          {spec}
                        </span>
                      ))}
                    </div>

                    <div className="flex justify-between items-center pt-3 border-t border-gray-100 dark:border-gray-700">
                      <div className="text-xs font-medium text-gray-500 flex items-center gap-1.5">
                         <Phone className="w-3 h-3" /> {facility?.phone || "No phone"}
                      </div>
                      <button 
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleFacilityClick(facility);
                        }}
                        className="text-xs font-bold text-primary hover:text-primary/80 flex items-center gap-1 transition-colors"
                      >
                        VIEW DETAILS <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Panel: Information Details or Fallback Map */}
          <div className={`w-full lg:flex-1 h-full relative flex-col ${!selectedFacility ? 'hidden lg:flex' : 'flex'}`}>
            {/* Mobile Back Button */}
            {selectedFacility && (
              <button type="button" onClick={() => setSelectedFacility(null)} className="lg:hidden mb-4 flex items-center justify-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-primary bg-white dark:bg-slate-900 px-4 py-2 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800">
                <ArrowLeft className="w-4 h-4" /> Back to List
              </button>
            )}
            
            {renderDetailsPanel()}
          </div>
        </div>
      )}
    </div>
  );
}

export default function HospitalFinder() {
  return (
    <HospitalErrorBoundary>
      <HospitalFinderContent />
    </HospitalErrorBoundary>
  );
}
