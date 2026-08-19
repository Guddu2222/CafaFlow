import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { User as UserIcon, Shield, Bell, Palette, Save } from 'lucide-react';
import { RootState } from '../store';
import { setUser } from '../store/authSlice';
import { authApi } from '../services/authApi';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useToast } from '../components/ui/Toast';

export const AdminSettings: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'notifications' | 'appearance'>('profile');

  // Profile form state
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [isSaving, setIsSaving] = useState(false);

  // Security form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isChangingPass, setIsChangingPass] = useState(false);

  // Notification toggles
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [systemAlerts, setSystemAlerts] = useState(true);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await authApi.updateProfile({ name, phone });
      if (res.success && res.data) {
        dispatch(setUser(res.data.user));
        showToast('success', 'Profile Updated', 'Admin profile saved successfully.');
      }
    } catch (err: any) {
      showToast('error', 'Update Failed', err.message || 'Could not update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) return;

    setIsChangingPass(true);
    try {
      const res = await authApi.changePassword({ currentPassword, newPassword });
      if (res.success) {
        showToast('success', 'Password Changed', 'Your password has been updated.');
        setCurrentPassword('');
        setNewPassword('');
      }
    } catch (err: any) {
      showToast('error', 'Password Change Failed', err.message || 'Check your current password');
    } finally {
      setIsChangingPass(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h1 className="font-display text-2xl font-bold text-espresso-950">Settings</h1>
        <p className="text-xs text-espresso-500">Manage account, security, and preference configurations.</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-espresso-200 gap-2 overflow-x-auto pb-0.5">
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'profile'
              ? 'border-espresso-900 text-espresso-950'
              : 'border-transparent text-espresso-500 hover:text-espresso-800'
          }`}
        >
          <UserIcon className="w-4 h-4" />
          Profile
        </button>

        <button
          onClick={() => setActiveTab('security')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'security'
              ? 'border-espresso-900 text-espresso-950'
              : 'border-transparent text-espresso-500 hover:text-espresso-800'
          }`}
        >
          <Shield className="w-4 h-4" />
          Security
        </button>

        <button
          onClick={() => setActiveTab('notifications')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'notifications'
              ? 'border-espresso-900 text-espresso-950'
              : 'border-transparent text-espresso-500 hover:text-espresso-800'
          }`}
        >
          <Bell className="w-4 h-4" />
          Notifications
        </button>

        <button
          onClick={() => setActiveTab('appearance')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'appearance'
              ? 'border-espresso-900 text-espresso-950'
              : 'border-transparent text-espresso-500 hover:text-espresso-800'
          }`}
        >
          <Palette className="w-4 h-4" />
          Appearance
        </button>
      </div>

      {/* Tab Panels */}
      {activeTab === 'profile' && (
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Profile Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <Input label="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
              <Input label="Email Address" value={user?.email || ''} disabled helperText="Email address cannot be changed." />
              <Input label="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 (555) 019-2831" />
              <Button type="submit" variant="primary" isLoading={isSaving} leftIcon={<Save className="w-4 h-4" />}>
                Save Changes
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {activeTab === 'security' && (
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Change Password</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <Input
                label="Current Password"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
              <Input
                label="New Password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                helperText="Must be 8+ chars, with one uppercase and one number."
                required
              />
              <Button type="submit" variant="primary" isLoading={isChangingPass}>
                Update Password
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {activeTab === 'notifications' && (
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Notification Preferences</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="flex items-center justify-between p-3.5 rounded-xl border border-espresso-200">
              <div>
                <p className="font-semibold text-espresso-900">Email Notifications</p>
                <p className="text-espresso-500">Receive system and security alerts via email.</p>
              </div>
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
                className="w-4 h-4 rounded border-espresso-300 text-espresso-900 focus:ring-espresso-900"
              />
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl border border-espresso-200">
              <div>
                <p className="font-semibold text-espresso-900">System Alert Banners</p>
                <p className="text-espresso-500">Show floating toast notifications for real-time events.</p>
              </div>
              <input
                type="checkbox"
                checked={systemAlerts}
                onChange={(e) => setSystemAlerts(e.target.checked)}
                className="w-4 h-4 rounded border-espresso-300 text-espresso-900 focus:ring-espresso-900"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'appearance' && (
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Theme Preference</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <p className="text-espresso-600">
              CaféFlow uses the signature Espresso & Warm Neutral palette engineered for optical clarity.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border-2 border-espresso-900 bg-white font-semibold text-espresso-900 text-center cursor-pointer">
                ☕ Warm Light (Default)
              </div>
              <div className="p-4 rounded-xl border border-espresso-200 bg-espresso-950 font-semibold text-white text-center cursor-not-allowed opacity-60">
                🌙 Dark Mode (Phase 2)
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
