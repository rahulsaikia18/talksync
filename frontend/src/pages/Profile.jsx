import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Navbar from '../components/common/Navbar';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/userService';

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [emailOtp, setEmailOtp] = useState('');
  const [awaitingEmailOtp, setAwaitingEmailOtp] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('email', email);
      if (awaitingEmailOtp && emailOtp) {
        formData.append('emailOtp', emailOtp);
      }
      if (imageFile) {
        formData.append('profilePicture', imageFile);
      }

      const res = await userService.updateProfile(formData);
      setUser(res.data.user);

      if (res.requiresEmailVerification) {
        setAwaitingEmailOtp(true);
        toast.success(res.message);
      } else {
        setAwaitingEmailOtp(false);
        setEmailOtp('');
        toast.success('Profile updated successfully!');
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      await userService.changePassword({ currentPassword, newPassword, confirmPassword });
      toast.success('Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to permanently delete your TalkSync AI account? This cannot be undone.'
    );
    if (!confirmed) return;

    try {
      await userService.deleteAccount();
      await logout();
      toast.success('Account deleted.');
      navigate('/');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f9fa] text-[#202124]">
      <Navbar />
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div>
          <h1 className="text-2xl font-normal text-[#202124]">Profile</h1>
          <p className="mt-1 text-sm text-[#5f6368]">
            Manage your personal information, email address, and account security.
          </p>
        </div>

        {/* Profile Info */}
        <form
          onSubmit={handleProfileSave}
          className="p-6 rounded-2xl bg-white border border-[#dadce0] space-y-5"
        >
          <div className="flex items-center gap-4">
            {user?.profilePicture ? (
              <img
                src={user.profilePicture}
                alt={user.name}
                className="h-16 w-16 rounded-full object-cover border border-[#dadce0]"
              />
            ) : (
              <div className="h-16 w-16 rounded-full bg-[#1a73e8] text-white flex items-center justify-center text-xl font-medium">
                {(user?.name || 'U')[0].toUpperCase()}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-[#3c4043] mb-1">
                Profile Picture
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                className="text-xs text-[#5f6368] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-[#dadce0] file:bg-[#f8f9fa] file:text-[#3c4043]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#3c4043] mb-1.5">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#dadce0] bg-white text-sm focus:outline-none focus:border-[#1a73e8]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#3c4043] mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#dadce0] bg-white text-sm focus:outline-none focus:border-[#1a73e8]"
            />
          </div>

          {awaitingEmailOtp && (
            <div>
              <label className="block text-sm font-medium text-[#1a73e8] mb-1.5">
                Enter OTP sent to {email}
              </label>
              <input
                type="text"
                value={emailOtp}
                onChange={(e) => setEmailOtp(e.target.value)}
                placeholder="6-digit OTP"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#1a73e8] bg-white text-sm"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={savingProfile}
            className="px-5 py-2.5 rounded-lg bg-[#1a73e8] text-white text-sm font-medium hover:bg-[#1557b0] disabled:opacity-60"
          >
            {savingProfile ? 'Saving...' : 'Save Profile'}
          </button>
        </form>

        {/* Change Password */}
        <form
          onSubmit={handlePasswordChange}
          className="p-6 rounded-2xl bg-white border border-[#dadce0] space-y-4"
        >
          <h2 className="text-base font-medium text-[#202124]">Change Password</h2>
          <div>
            <label className="block text-sm font-medium text-[#3c4043] mb-1.5">
              Current Password
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#dadce0] bg-white text-sm focus:outline-none focus:border-[#1a73e8]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#3c4043] mb-1.5">
                New Password
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#dadce0] bg-white text-sm focus:outline-none focus:border-[#1a73e8]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#3c4043] mb-1.5">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#dadce0] bg-white text-sm focus:outline-none focus:border-[#1a73e8]"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={savingPassword}
            className="px-5 py-2.5 rounded-lg border border-[#dadce0] bg-white text-[#1a73e8] text-sm font-medium hover:bg-[#f8f9fa] disabled:opacity-60"
          >
            {savingPassword ? 'Updating...' : 'Update Password'}
          </button>
        </form>

        {/* Danger Zone */}
        <div className="p-6 rounded-2xl border border-[#f28b82] bg-[#fce8e6]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-medium text-[#c5221f]">Delete Account</h3>
            <p className="text-xs text-[#c5221f]/80 mt-1">
              Permanently remove your profile and personal preferences.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDeleteAccount}
            className="px-4 py-2 rounded-lg bg-[#d93025] text-white text-sm font-medium hover:bg-[#b31412] shrink-0"
          >
            Delete Account
          </button>
        </div>
      </main>
    </div>
  );
}
