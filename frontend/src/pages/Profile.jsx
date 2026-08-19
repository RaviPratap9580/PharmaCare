import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { User, Settings, LogOut, Bell, Lock, Shield, Activity, Smartphone, Mail, Download, Share2, Trash2, Camera, Edit2, Check, X, ChevronRight, AlertCircle, RefreshCw, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Navigate } from 'react-router-dom';
import { useState, useRef } from 'react';
import { toast } from 'sonner';
import api from '@/services/api';

export default function Profile() {
  const { user, logout, fetchUser } = useAuth();
  const [activeTab, setActiveTab] = useState('personal');

  const fileInputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);
  const [previewAvatar, setPreviewAvatar] = useState(null);

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Only PNG, JPG, JPEG, and WEBP files are allowed.');
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB.');
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewAvatar(objectUrl);

    const formData = new FormData();
    formData.append('image', file);

    setIsUploading(true);
    try {
      await api.post('/users/profile-picture', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      await fetchUser();
      toast.success('Profile picture updated successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload image.');
      setPreviewAvatar(null);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const getAvatarUrl = () => {
    if (previewAvatar) return previewAvatar;
    const path = user?.profile?.avatar;
    if (path) {
      return path.startsWith('http') ? path : `http://localhost:5000${path}`;
    }
    return null;
  };

  // Personal Info form
  const [personalInfo, setPersonalInfo] = useState({
    bloodGroup: '',
    age: '',
    height: '',
    weight: '',
  });
  const [profileUpdateStatus, setProfileUpdateStatus] = useState('');

  // Settings: Profile Info editing
  const [editingField, setEditingField] = useState(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [settingsForm, setSettingsForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.profile?.phone || user?.phone || ''
  });

  // Toggles state
  const [toggles, setToggles] = useState({
    twoFactor: false,
    orderUpdates: true,
    promotional: false,
    healthTips: true,
    appointments: true,
    aiAssistant: true,
    profileVisibility: true,
    dataSharing: false,
  });

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordData, setPasswordData] = useState({ current: '', new: '', confirm: '' });

  const [showPhoneModal, setShowPhoneModal] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');

  const handleToggle = (key) => {
    setToggles(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handlePasswordChange = async () => {
    if (passwordData.new !== passwordData.confirm) {
      toast.error('New passwords do not match');
      return;
    }
    if (passwordData.new.length < 8) {
      toast.error('Password must be at least 8 characters long');
      return;
    }

    setIsUpdatingPassword(true);
    try {
      await api.put('/users/password', {
        currentPassword: passwordData.current,
        newPassword: passwordData.new
      });
      toast.success('Password changed successfully!');
      setShowPasswordModal(false);
      setPasswordData({ current: '', new: '', confirm: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update password');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleSaveProfileField = async (fieldId) => {
    setIsSavingProfile(true);
    try {
      await api.put('/users/profile', {
        name: settingsForm.name,
        email: settingsForm.email,
        phone: settingsForm.phone
      });
      toast.success('Profile updated successfully');
      setEditingField(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const [isDownloadingData, setIsDownloadingData] = useState(false);

  const handleDownloadData = async () => {
    setIsDownloadingData(true);
    const toastId = toast.loading('Preparing PDF...');
    try {
      const response = await api.get('/users/download-data', { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('link');
      link.href = url;
      link.setAttribute('download', `pharmacare-data-${user.id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Your data has been downloaded successfully.', { id: toastId });
    } catch (error) {
      toast.error('Failed to download data', { id: toastId });
    } finally {
      setIsDownloadingData(false);
    }
  };

  if (!user) {
    return <Navigate to="/login" />;
  }

  // Helper for inline editing rows
  const renderEditRow = (label, fieldId, value) => {
    const isEditing = editingField === fieldId;
    return (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800 transition-all hover:border-slate-200 dark:hover:border-slate-700">
        <div className="flex-1 mb-3 sm:mb-0">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
          {isEditing ? (
            <input 
              type="text" 
              value={settingsForm[fieldId]}
              onChange={(e) => setSettingsForm({...settingsForm, [fieldId]: e.target.value})}
              className="mt-1.5 w-full sm:w-2/3 rounded-xl border border-teal-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 dark:border-teal-800 dark:bg-slate-900 dark:text-white transition-all shadow-sm"
              autoFocus
            />
          ) : (
            <p className="mt-1 text-base font-medium text-slate-900 dark:text-white">{settingsForm[fieldId]}</p>
          )}
        </div>
        <div className="flex gap-2">
          {isEditing ? (
            <>
              <Button size="sm" variant="outline" onClick={() => setEditingField(null)} className="rounded-xl border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800" disabled={isSavingProfile}>
                <X className="w-4 h-4 mr-1.5" /> Cancel
              </Button>
              <Button size="sm" className="rounded-xl bg-teal-600 hover:bg-teal-700 text-white shadow-md shadow-teal-500/20" onClick={() => handleSaveProfileField(fieldId)} disabled={isSavingProfile}>
                {isSavingProfile ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Check className="w-4 h-4 mr-1.5" />} Save
              </Button>
            </>
          ) : (
            <Button size="sm" variant="ghost" onClick={() => setEditingField(fieldId)} className="rounded-xl text-teal-600 hover:text-teal-700 hover:bg-teal-50 dark:hover:bg-teal-900/30">
              <Edit2 className="w-4 h-4 mr-1.5" /> Edit
            </Button>
          )}
        </div>
      </div>
    );
  };

  const renderToggleRow = (icon, label, desc, stateKey) => (
    <div className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
      <div className="flex items-start gap-4 pr-4">
        <div className="p-2.5 bg-teal-50 dark:bg-teal-900/30 rounded-xl text-teal-600 dark:text-teal-400 shrink-0">
          {icon}
        </div>
        <div>
          <h4 className="font-semibold text-slate-900 dark:text-white">{label}</h4>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{desc}</p>
        </div>
      </div>
      <button 
        onClick={() => handleToggle(stateKey)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2 ${toggles[stateKey] ? 'bg-teal-600' : 'bg-slate-200 dark:bg-slate-700'}`}
      >
        <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${toggles[stateKey] ? 'translate-x-5' : 'translate-x-0'}`} />
      </button>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl min-h-screen">
      <div className="mb-10">
        <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">My Account</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2 text-lg">Manage your account preferences, security, and settings.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Navigation */}
        <div className="w-full lg:w-72 shrink-0 space-y-6">
          {/* Profile Widget */}
          <Card className="border-none shadow-xl shadow-slate-200/40 dark:shadow-none bg-white dark:bg-slate-900 overflow-hidden rounded-3xl">
            <div className="bg-gradient-to-br from-teal-500 via-teal-600 to-emerald-600 h-32 relative">
              <div className="absolute -bottom-12 left-1/2 -translate-x-1/2">
                <div 
                  className="w-24 h-24 bg-white dark:bg-slate-900 rounded-full border-[6px] border-white dark:border-slate-900 flex items-center justify-center shadow-lg relative group cursor-pointer overflow-hidden"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {getAvatarUrl() ? (
                    <img src={getAvatarUrl()} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-4xl font-bold text-teal-600 dark:text-teal-400">{user.name?.charAt(0) || 'U'}</span>
                  )}
                  <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <Camera className="w-6 h-6 text-white mb-1" />
                    <span className="text-[10px] text-white font-medium uppercase tracking-wider">Update</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="pt-16 pb-6 px-6 text-center">
              <h2 className="font-bold text-xl text-slate-900 dark:text-white">{user.name}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{user.email}</p>
              <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 text-xs font-semibold">
                <Shield className="w-3.5 h-3.5" /> Verified Patient
              </div>
            </div>
          </Card>

          {/* Navigation Menu */}
          <Card className="border-none shadow-xl shadow-slate-200/40 dark:shadow-none bg-white dark:bg-slate-900 rounded-3xl p-3">
            <nav className="space-y-1">
              {[
                { id: 'personal', label: 'Personal Info', icon: User },
                { id: 'settings', label: 'Settings', icon: Settings },
                { id: 'security', label: 'Account Security', icon: Shield },
                { id: 'notifications', label: 'Notifications', icon: Bell },
              ].map((item) => (
                <Button 
                  key={item.id}
                  variant="ghost" 
                  className={`w-full justify-start rounded-2xl h-14 px-4 transition-all duration-200 group ${activeTab === item.id ? 'text-teal-700 bg-teal-50/80 font-semibold dark:bg-teal-900/40 dark:text-teal-300' : 'text-slate-600 dark:text-slate-400 hover:text-teal-600 hover:bg-slate-50 dark:hover:bg-slate-800'}`} 
                  onClick={() => setActiveTab(item.id)}
                >
                  <item.icon className={`w-5 h-5 mr-3 transition-colors ${activeTab === item.id ? 'text-teal-600 dark:text-teal-400' : 'text-slate-400 group-hover:text-teal-500'}`} /> 
                  <span className="flex-1 text-left text-[15px]">{item.label}</span>
                  {activeTab === item.id && <ChevronRight className="w-4 h-4 text-teal-600/50 dark:text-teal-400/50" />}
                </Button>
              ))}

              <div className="h-px bg-slate-100 dark:bg-slate-800 my-3 mx-4"></div>

              <Button 
                variant="ghost" 
                className="w-full justify-start rounded-2xl h-14 px-4 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 hover:text-rose-700 transition-colors" 
                onClick={logout}
              >
                <LogOut className="w-5 h-5 mr-3" /> 
                <span className="text-[15px] font-medium">Logout</span>
              </Button>
            </nav>
          </Card>
        </div>

        {/* Content Area */}
        <div className="flex-1 min-w-0">
          
          {/* PERSONAL INFO */}
          {activeTab === 'personal' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <Card className="border-none shadow-xl shadow-slate-200/30 dark:shadow-none bg-white dark:bg-slate-900 rounded-3xl overflow-hidden">
                <CardHeader className="px-8 pt-8 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <CardTitle className="text-2xl">Medical Profile</CardTitle>
                  <CardDescription className="text-base mt-2">Manage your basic health information and demographics.</CardDescription>
                </CardHeader>
                <CardContent className="p-8">
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    setProfileUpdateStatus('Medical profile updated successfully.');
                    setTimeout(() => setProfileUpdateStatus(''), 3000);
                  }} className="space-y-8">
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Blood Group</label>
                        <select
                          value={personalInfo.bloodGroup}
                          onChange={(e) => setPersonalInfo({ ...personalInfo, bloodGroup: e.target.value })}
                          className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition-all hover:border-teal-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        >
                          <option value="">Select blood group</option>
                          {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => (
                            <option key={bg} value={bg}>{bg}</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Age (Years)</label>
                        <input
                          type="number"
                          value={personalInfo.age}
                          onChange={(e) => setPersonalInfo({ ...personalInfo, age: e.target.value })}
                          placeholder="e.g. 35"
                          min="1"
                          className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition-all hover:border-teal-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Height (cm)</label>
                        <input
                          type="number"
                          value={personalInfo.height}
                          onChange={(e) => setPersonalInfo({ ...personalInfo, height: e.target.value })}
                          placeholder="e.g. 175"
                          min="0"
                          className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition-all hover:border-teal-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Weight (kg)</label>
                        <input
                          type="number"
                          value={personalInfo.weight}
                          onChange={(e) => setPersonalInfo({ ...personalInfo, weight: e.target.value })}
                          placeholder="e.g. 70"
                          min="0"
                          className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition-all hover:border-teal-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-4 pt-4 sm:flex-row sm:items-center sm:justify-between border-t border-slate-100 dark:border-slate-800">
                      <div className="min-h-[24px]">
                        {profileUpdateStatus && (
                          <span className="inline-flex items-center text-sm font-medium text-teal-600 bg-teal-50 px-3 py-1 rounded-full dark:bg-teal-900/30 dark:text-teal-400">
                            <Check className="w-4 h-4 mr-1.5" /> {profileUpdateStatus}
                          </span>
                        )}
                      </div>
                      <Button type="submit" className="w-full sm:w-auto rounded-2xl bg-teal-600 px-8 py-6 text-base font-semibold shadow-lg shadow-teal-500/30 text-white hover:bg-teal-700 transition-all hover:-translate-y-0.5">
                        Save Medical Info
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>
          )}

          {/* SETTINGS DASHBOARD */}
          {activeTab === 'settings' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              
              {/* Profile Information */}
              <Card className="border-none shadow-xl shadow-slate-200/30 dark:shadow-none bg-white dark:bg-slate-900 rounded-3xl overflow-hidden">
                <CardHeader className="px-8 pt-8 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <CardTitle className="text-2xl flex items-center gap-2">
                    <User className="w-6 h-6 text-teal-600" /> Profile Information
                  </CardTitle>
                  <CardDescription className="text-base mt-2">Update your basic profile details.</CardDescription>
                </CardHeader>
                <CardContent className="p-8 space-y-4">
                  <div className="flex items-center gap-6 mb-6 p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <div className="w-16 h-16 rounded-full bg-teal-100 dark:bg-teal-900/50 flex items-center justify-center text-teal-600 overflow-hidden shrink-0">
                      {getAvatarUrl() ? (
                        <img src={getAvatarUrl()} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        user.name ? <span className="text-2xl font-bold">{user.name.charAt(0)}</span> : <User className="w-8 h-8" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-slate-900 dark:text-white">Profile Picture</h4>
                      <p className="text-sm text-slate-500 mt-1">PNG, JPG under 5MB</p>
                    </div>
                    <div>
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleImageChange} 
                        accept="image/png,image/jpeg,image/jpg,image/webp"
                        className="hidden" 
                      />
                      <Button 
                        variant="outline" 
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading}
                        className="rounded-xl border-slate-200 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                      >
                        {isUploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                        Change
                      </Button>
                    </div>
                  </div>
                  {renderEditRow("Full Name", "name", settingsForm.name)}
                  {renderEditRow("Email Address", "email", settingsForm.email)}
                  {renderEditRow("Phone Number", "phone", settingsForm.phone)}
                </CardContent>
              </Card>

              {/* Contact Information */}
              <Card className="border-none shadow-xl shadow-slate-200/30 dark:shadow-none bg-white dark:bg-slate-900 rounded-3xl overflow-hidden">
                <CardHeader className="p-6 border-b border-slate-100 dark:border-slate-800">
                  <CardTitle className="text-xl font-bold text-slate-900 dark:text-white">
                    Contact Information
                  </CardTitle>
                  <CardDescription className="text-sm mt-1 text-slate-500">
                    Manage your contact details and account verification.
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                    
                    {/* Phone Card */}
                    <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 hover:-translate-y-[2px] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] transition-all flex flex-col justify-between h-full">
                      <div>
                        <div className="flex items-center gap-2 mb-4">
                          <Smartphone className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                          <h4 className="font-semibold text-slate-900 dark:text-white">Phone Number</h4>
                        </div>
                        <p className="text-slate-800 dark:text-slate-200 font-medium text-[15px] mb-8">{settingsForm.phone || 'No phone provided'}</p>
                      </div>
                      <Button 
                        variant="outline" 
                        onClick={() => { setNewPhone(settingsForm.phone); setShowPhoneModal(true); }}
                        className="w-full h-[44px] rounded-[12px] border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shrink-0 font-medium"
                      >
                        Change Number
                      </Button>
                    </div>

                    {/* Email Card */}
                    <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 hover:-translate-y-[2px] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] transition-all flex flex-col justify-between h-full">
                      <div>
                        <div className="flex items-center gap-2 mb-4">
                          <Mail className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                          <h4 className="font-semibold text-slate-900 dark:text-white">Email Address</h4>
                        </div>
                        <p className="text-slate-800 dark:text-slate-200 font-medium text-[15px] mb-8 truncate" title={settingsForm.email}>{settingsForm.email}</p>
                      </div>
                      <Button 
                        variant="outline" 
                        onClick={() => { setNewEmail(settingsForm.email); setShowEmailModal(true); }}
                        className="w-full h-[44px] rounded-[12px] border border-[#CBD5E1] dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shrink-0 font-medium"
                      >
                        Change Email
                      </Button>
                    </div>

                  </div>
                </CardContent>
              </Card>

              {/* Privacy Settings */}
              <Card className="border-none shadow-xl shadow-slate-200/30 dark:shadow-none bg-white dark:bg-slate-900 rounded-3xl overflow-hidden">
                <CardHeader className="px-8 pt-8 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <CardTitle className="text-2xl flex items-center gap-2">
                    <Shield className="w-6 h-6 text-teal-600" /> Privacy Settings
                  </CardTitle>
                  <CardDescription className="text-base mt-2">Control your data and visibility preferences.</CardDescription>
                </CardHeader>
                <CardContent className="p-8 space-y-4">
                  {renderToggleRow(<User className="w-5 h-5"/>, "Profile Visibility", "Make profile visible to clinic staff", "profileVisibility")}
                  {renderToggleRow(<Share2 className="w-5 h-5"/>, "Data Sharing Preferences", "Allow sharing anonymized data for research", "dataSharing")}
                  
                  <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-5 bg-rose-50 dark:bg-rose-900/10 rounded-2xl border border-rose-100 dark:border-rose-900/30">
                      <div>
                        <h4 className="font-semibold text-rose-700 dark:text-rose-400 flex items-center gap-2"><Trash2 className="w-4 h-4" /> Delete Account</h4>
                        <p className="text-sm text-rose-600/70 dark:text-rose-400/70 mt-1">Permanently remove your account and all data.</p>
                      </div>
                      <Button variant="destructive" className="mt-4 sm:mt-0 rounded-xl bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/20">Delete Account</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

            </div>
          )}

          {/* ACCOUNT SECURITY */}
          {activeTab === 'security' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <Card className="border-none shadow-xl shadow-slate-200/30 dark:shadow-none bg-white dark:bg-slate-900 rounded-3xl overflow-hidden">
                <CardHeader className="px-8 pt-8 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <CardTitle className="text-2xl flex items-center gap-2">
                    <Lock className="w-6 h-6 text-teal-600" /> Account Security
                  </CardTitle>
                  <CardDescription className="text-base mt-2">Manage your password and protect your account.</CardDescription>
                </CardHeader>
                <CardContent className="p-8 space-y-6">
                  
                  <div className="flex flex-col md:flex-row gap-6 p-6 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <div className="flex-1">
                      <h4 className="font-semibold text-slate-900 dark:text-white text-lg">Change Password</h4>
                      <p className="text-sm text-slate-500 mt-2">Ensure your account is using a long, random password to stay secure.</p>
                    </div>
                    <div className="w-full md:w-auto self-center">
                      <Button onClick={() => setShowPasswordModal(true)} className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white dark:text-slate-900 text-white px-6 py-5 h-auto shadow-md">
                        Update Password
                      </Button>
                    </div>
                  </div>

                  {renderToggleRow(<Shield className="w-5 h-5"/>, "Two-Factor Authentication", "Add an extra layer of security to your account", "twoFactor")}
                  
                  <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Recent Activity & Sessions</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 rounded-2xl border border-teal-100 dark:border-teal-900/30 shadow-sm ring-1 ring-teal-500/10">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-teal-50 dark:bg-teal-900/30 flex items-center justify-center">
                            <Activity className="w-5 h-5 text-teal-600" />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-white">Windows PC • Chrome</p>
                            <p className="text-xs text-slate-500 mt-0.5">Mumbai, India • Active Now</p>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 bg-teal-100 text-teal-700 text-xs font-bold rounded-md dark:bg-teal-900/50 dark:text-teal-300">Current</span>
                      </div>
                      
                      <div className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                            <Smartphone className="w-5 h-5 text-slate-500" />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-white">iPhone 13 • Safari</p>
                            <p className="text-xs text-slate-500 mt-0.5">Delhi, India • Last active 2 hours ago</p>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg">Logout</Button>
                      </div>
                    </div>
                    
                    <Button variant="outline" className="w-full mt-6 rounded-xl border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 py-6 h-auto text-slate-700 dark:text-slate-300 font-medium shadow-sm">
                      <LogOut className="w-4 h-4 mr-2" /> Logout Other Devices
                    </Button>
                  </div>
                  
                </CardContent>
              </Card>
            </div>
          )}

          {/* NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <Card className="border-none shadow-xl shadow-slate-200/30 dark:shadow-none bg-white dark:bg-slate-900 rounded-3xl overflow-hidden">
                <CardHeader className="px-8 pt-8 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <CardTitle className="text-2xl flex items-center gap-2">
                    <Bell className="w-6 h-6 text-teal-600" /> Notification Preferences
                  </CardTitle>
                  <CardDescription className="text-base mt-2">Choose what updates you want to receive.</CardDescription>
                </CardHeader>
                <CardContent className="p-8 space-y-4 bg-slate-50/50 dark:bg-slate-900/50">
                  {renderToggleRow(<RefreshCw className="w-5 h-5"/>, "Order Updates", "Get notified about your medication orders and delivery status.", "orderUpdates")}
                  {renderToggleRow(<Activity className="w-5 h-5"/>, "Health Tips", "Receive personalized health advice and wellness articles.", "healthTips")}
                  {renderToggleRow(<AlertCircle className="w-5 h-5"/>, "Appointment Reminders", "Get alerts for your upcoming doctor consultations.", "appointments")}
                  {renderToggleRow(<Smartphone className="w-5 h-5"/>, "Promotional Offers", "Hear about discounts, new features, and special offers.", "promotional")}
                  {renderToggleRow(<Shield className="w-5 h-5"/>, "AI Health Assistant", "Important notifications from your personalized health AI.", "aiAssistant")}
                </CardContent>
              </Card>
            </div>
          )}
          
        </div>
      </div>

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <Card className="w-full max-w-md bg-white dark:bg-slate-900 border-none shadow-2xl rounded-3xl overflow-hidden animate-in zoom-in-95 duration-200">
            <CardContent className="p-8 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Change Password</h2>
                <button onClick={() => setShowPasswordModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
                  <X className="w-5 h-5 text-slate-500" />
                </button>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Current Password</label>
                  <input
                    type="password"
                    value={passwordData.current}
                    onChange={(e) => setPasswordData({ ...passwordData, current: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all outline-none"
                    placeholder="Enter current password"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">New Password</label>
                  <input
                    type="password"
                    value={passwordData.new}
                    onChange={(e) => setPasswordData({ ...passwordData, new: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all outline-none"
                    placeholder="Enter new password"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Confirm Password</label>
                  <input
                    type="password"
                    value={passwordData.confirm}
                    onChange={(e) => setPasswordData({ ...passwordData, confirm: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all outline-none"
                    placeholder="Confirm new password"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button variant="outline" className="flex-1 rounded-xl py-6 h-auto border-slate-200 dark:border-slate-700" onClick={() => setShowPasswordModal(false)} disabled={isUpdatingPassword}>
                  Cancel
                </Button>
                <Button className="flex-1 bg-teal-600 hover:bg-teal-700 text-white rounded-xl py-6 h-auto shadow-md shadow-teal-500/20" onClick={handlePasswordChange} disabled={isUpdatingPassword}>
                  {isUpdatingPassword ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                  Update Password
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Change Phone Modal */}
      {showPhoneModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <Card className="w-full max-w-sm bg-white dark:bg-slate-900 border-none shadow-2xl rounded-[24px] overflow-hidden animate-in zoom-in-95 duration-200">
            <CardContent className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Change Number</h2>
                <button onClick={() => setShowPhoneModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
                  <X className="w-5 h-5 text-slate-500" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">New Phone Number</label>
                  <input
                    type="tel"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full px-4 py-3 h-[48px] border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all outline-none"
                    placeholder="Enter new number"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <Button variant="outline" className="flex-1 rounded-[12px] h-[44px] border-slate-200 dark:border-slate-700" onClick={() => setShowPhoneModal(false)}>
                  Cancel
                </Button>
                <Button className="flex-1 bg-[#0D9488] hover:bg-[#0F766E] text-white rounded-[12px] h-[44px] shadow-sm" onClick={() => {
                  setSettingsForm(prev => ({...prev, phone: newPhone}));
                  setShowPhoneModal(false);
                  toast.success('Phone number updated successfully.');
                }}>
                  Save
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Change Email Modal */}
      {showEmailModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <Card className="w-full max-w-sm bg-white dark:bg-slate-900 border-none shadow-2xl rounded-[24px] overflow-hidden animate-in zoom-in-95 duration-200">
            <CardContent className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Change Email</h2>
                <button onClick={() => setShowEmailModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
                  <X className="w-5 h-5 text-slate-500" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">New Email Address</label>
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full px-4 py-3 h-[48px] border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all outline-none"
                    placeholder="Enter new email"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <Button variant="outline" className="flex-1 rounded-[12px] h-[44px] border-slate-200 dark:border-slate-700" onClick={() => setShowEmailModal(false)}>
                  Cancel
                </Button>
                <Button className="flex-1 bg-[#0D9488] hover:bg-[#0F766E] text-white rounded-[12px] h-[44px] shadow-sm" onClick={() => {
                  setSettingsForm(prev => ({...prev, email: newEmail}));
                  setShowEmailModal(false);
                  toast.success('Email address updated successfully.');
                }}>
                  Save
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

    </div>
  );
}
