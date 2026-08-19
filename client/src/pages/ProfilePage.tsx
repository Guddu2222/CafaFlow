import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { UserCheck, Mail, Phone, Calendar, Shield, Save, Key } from 'lucide-react';
import { RootState } from '../store';
import { setUser } from '../store/authSlice';
import { authApi } from '../services/authApi';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';

export const ProfilePage: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [isSaving, setIsSaving] = useState(false);

  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isChangingPass, setIsChangingPass] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await authApi.updateProfile({ name, phone });
      if (res.success && res.data) {
        dispatch(setUser(res.data.user));
        showToast('success', 'Profile Updated', 'Your profile details have been saved.');
        setIsEditing(false);
      }
    } catch (err: any) {
      showToast('error', 'Update Error', err.message || 'Could not update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsChangingPass(true);
    try {
      const res = await authApi.changePassword({ currentPassword, newPassword });
      if (res.success) {
        showToast('success', 'Password Updated', 'Your password has been changed successfully.');
        setIsPasswordModalOpen(false);
        setCurrentPassword('');
        setNewPassword('');
      }
    } catch (err: any) {
      showToast('error', 'Password Error', err.message || 'Check your current password.');
    } finally {
      setIsChangingPass(false);
    }
  };

  const formattedCreated = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Recently';

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fadeIn">
      {/* Header Banner */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-espresso-200/80 shadow-subtle flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
        <Avatar name={user?.name || 'User'} size="xl" className="shadow-md" />
        <div className="flex-1 space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 justify-center sm:justify-start">
            <h1 className="font-display text-2xl font-bold text-espresso-950">{user?.name}</h1>
            <Badge variant="primary">{user?.role}</Badge>
          </div>
          <p className="text-xs text-espresso-500 flex items-center justify-center sm:justify-start gap-1.5">
            <Mail className="w-3.5 h-3.5" />
            {user?.email}
          </p>
          <p className="text-xs text-espresso-500 flex items-center justify-center sm:justify-start gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            Member since {formattedCreated}
          </p>
        </div>
        <div className="flex flex-col gap-2 w-full sm:w-auto">
          <Button
            variant={isEditing ? 'outline' : 'primary'}
            size="sm"
            onClick={() => setIsEditing(!isEditing)}
          >
            {isEditing ? 'Cancel Edit' : 'Edit Profile'}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Key className="w-3.5 h-3.5" />}
            onClick={() => setIsPasswordModalOpen(true)}
          >
            Change Password
          </Button>
        </div>
      </div>

      {/* Main Profile Info Card */}
      <Card>
        <CardHeader>
          <CardTitle>Account Specifications</CardTitle>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <form onSubmit={handleSaveProfile} className="space-y-4 max-w-lg">
              <Input label="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
              <Input
                label="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 019-2831"
              />
              <Button type="submit" variant="primary" isLoading={isSaving} leftIcon={<Save className="w-4 h-4" />}>
                Save Profile
              </Button>
            </form>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
              <div className="p-4 rounded-xl bg-espresso-50/70 border border-espresso-200 space-y-1">
                <span className="font-semibold text-espresso-500 uppercase tracking-wider text-[10px]">
                  Full Name
                </span>
                <p className="text-sm font-semibold text-espresso-900">{user?.name}</p>
              </div>

              <div className="p-4 rounded-xl bg-espresso-50/70 border border-espresso-200 space-y-1">
                <span className="font-semibold text-espresso-500 uppercase tracking-wider text-[10px]">
                  Email Address
                </span>
                <p className="text-sm font-semibold text-espresso-900">{user?.email}</p>
              </div>

              <div className="p-4 rounded-xl bg-espresso-50/70 border border-espresso-200 space-y-1">
                <span className="font-semibold text-espresso-500 uppercase tracking-wider text-[10px]">
                  Phone Number
                </span>
                <p className="text-sm font-semibold text-espresso-900">{user?.phone || 'Not provided'}</p>
              </div>

              <div className="p-4 rounded-xl bg-espresso-50/70 border border-espresso-200 space-y-1">
                <span className="font-semibold text-espresso-500 uppercase tracking-wider text-[10px]">
                  System Role
                </span>
                <p className="text-sm font-semibold text-espresso-900">{user?.role}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Password Change Modal */}
      <Modal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        title="Change Password"
      >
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
            helperText="At least 8 characters, one uppercase, one number."
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setIsPasswordModalOpen(false)} type="button">
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isChangingPass}>
              Update Password
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
