import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { updateProfile } from '../redux/slices/authSlice';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const ProfilePage = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ name: user?.name || '', bio: user?.bio || '', avatar: user?.avatar || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);
  const [changingPw, setChangingPw] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    await dispatch(updateProfile(form));
    setSaving(false);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (pwForm.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setChangingPw(true);
    try {
      await authAPI.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed successfully');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setChangingPw(false);
    }
  };

  const avatarSeeds = ['Felix', 'Aneka', 'Jasper', 'Luna', 'Zara', 'Max', 'Aria', 'Leo'];

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-2xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="font-display text-3xl font-bold text-white">Profile Settings</h1>
          <p className="text-white/40 mt-1">Manage your account information</p>
        </motion.div>

        {/* Tabs */}
        <div className="flex border-b border-white/5 mb-6">
          {['profile', 'security'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-3 text-sm font-medium capitalize transition-all border-b-2 ${
                activeTab === tab
                  ? 'text-gold-400 border-gold-500'
                  : 'text-white/40 border-transparent hover:text-white/70'
              }`}
            >
              {tab === 'profile' ? '👤 Profile' : '🔒 Security'}
            </button>
          ))}
        </div>

        {activeTab === 'profile' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <form onSubmit={handleProfileSave} className="space-y-6">
              {/* Avatar section */}
              <div className="glass rounded-2xl p-6">
                <h2 className="font-semibold text-white mb-4">Avatar</h2>
                <div className="flex items-center gap-5 mb-5">
                  <img
                    src={form.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name}`}
                    alt="Avatar"
                    className="w-20 h-20 rounded-2xl object-cover bg-obsidian-800 border-2 border-gold-500/30"
                    onError={(e) => { e.target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name}`; }}
                  />
                  <div>
                    <p className="text-sm text-white font-medium">{user?.name}</p>
                    <p className="text-xs text-white/40 mt-1">{user?.email}</p>
                  </div>
                </div>

                {/* Quick avatar options */}
                <p className="text-xs text-white/40 mb-3">Quick avatars</p>
                <div className="flex gap-2 flex-wrap mb-4">
                  {avatarSeeds.map((seed) => (
                    <button
                      key={seed}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}` }))}
                      className={`w-12 h-12 rounded-xl overflow-hidden border-2 transition-all ${
                        form.avatar.includes(`seed=${seed}`) ? 'border-gold-500' : 'border-white/10 hover:border-white/30'
                      }`}
                    >
                      <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`} alt={seed} />
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-xs text-white/40 mb-2">Or custom avatar URL</label>
                  <input
                    type="url"
                    value={form.avatar}
                    onChange={(e) => setForm((f) => ({ ...f, avatar: e.target.value }))}
                    className="input-field text-sm"
                    placeholder="https://example.com/avatar.png"
                  />
                </div>
              </div>

              {/* Personal info */}
              <div className="glass rounded-2xl p-6 space-y-4">
                <h2 className="font-semibold text-white">Personal Information</h2>

                <div>
                  <label className="block text-sm font-medium text-white/60 mb-2">Display Name</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    className="input-field"
                    placeholder="Your name"
                    minLength={2}
                    maxLength={50}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/60 mb-2">Email</label>
                  <input
                    type="email"
                    value={user?.email}
                    disabled
                    className="input-field opacity-50 cursor-not-allowed"
                  />
                  <p className="text-xs text-white/30 mt-1">Email cannot be changed</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/60 mb-2">Bio</label>
                  <textarea
                    value={form.bio}
                    onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                    rows={3}
                    className="input-field resize-none"
                    placeholder="Tell other users a bit about yourself..."
                    maxLength={200}
                  />
                  <p className="text-xs text-white/30 mt-1">{form.bio.length}/200</p>
                </div>
              </div>

              <motion.button
                type="submit"
                disabled={saving}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="btn-primary w-full py-4 flex items-center justify-center gap-2"
              >
                {saving ? (
                  <>
                    <div className="w-5 h-5 border-2 border-obsidian-950/30 border-t-obsidian-950 rounded-full animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save Changes'
                )}
              </motion.button>
            </form>
          </motion.div>
        )}

        {activeTab === 'security' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <form onSubmit={handlePasswordChange} className="glass rounded-2xl p-6 space-y-5">
              <h2 className="font-semibold text-white">Change Password</h2>

              {[
                { label: 'Current Password', key: 'currentPassword', auto: 'current-password' },
                { label: 'New Password', key: 'newPassword', auto: 'new-password' },
                { label: 'Confirm New Password', key: 'confirmPassword', auto: 'new-password' },
              ].map(({ label, key, auto }) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-white/60 mb-2">{label}</label>
                  <input
                    type="password"
                    value={pwForm[key]}
                    onChange={(e) => setPwForm((f) => ({ ...f, [key]: e.target.value }))}
                    autoComplete={auto}
                    className="input-field"
                    placeholder="••••••••"
                    required
                    minLength={key !== 'currentPassword' ? 6 : 1}
                  />
                </div>
              ))}

              <motion.button
                type="submit"
                disabled={changingPw}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="btn-primary w-full py-4 flex items-center justify-center gap-2"
              >
                {changingPw ? (
                  <>
                    <div className="w-5 h-5 border-2 border-obsidian-950/30 border-t-obsidian-950 rounded-full animate-spin" />
                    Changing Password...
                  </>
                ) : (
                  '🔒 Update Password'
                )}
              </motion.button>
            </form>

            {/* Account stats */}
            <div className="glass rounded-2xl p-6 mt-6">
              <h2 className="font-semibold text-white mb-4">Account Info</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-white/40">Account ID</span>
                  <span className="text-white/60 font-mono text-xs">{user?._id}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-white/40">Role</span>
                  <span className="badge bg-gold-500/20 text-gold-400 text-xs capitalize">{user?.role}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-white/40">Member Since</span>
                  <span className="text-white/60">
                    {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
