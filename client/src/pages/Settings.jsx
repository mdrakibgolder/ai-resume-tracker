import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { updateMe, createCheckout, createPortal } from '../lib/api';
import toast from 'react-hot-toast';

export default function Settings() {
  const { user, setUser } = useOutletContext();
  const signOut = () => { window.location.href = '/'; };
  const [firstName, setFirstName] = useState(user?.first_name || '');
  const [lastName, setLastName] = useState(user?.last_name || '');
  const [saving, setSaving] = useState(false);
  const [billingLoading, setBillingLoading] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateMe({ first_name: firstName, last_name: lastName });
      setUser(res.data);
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleUpgrade = async () => {
    setBillingLoading(true);
    try {
      const res = await createCheckout();
      window.location.href = res.data.url;
    } catch {
      toast.error('Failed to start checkout');
    } finally {
      setBillingLoading(false);
    }
  };

  const handleManageBilling = async () => {
    setBillingLoading(true);
    try {
      const res = await createPortal();
      window.location.href = res.data.url;
    } catch {
      toast.error('Failed to open billing portal');
    } finally {
      setBillingLoading(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Settings</h1>

      {/* Profile */}
      <div className="card mb-6">
        <h2 className="font-semibold text-lg mb-4">Profile</h2>
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
              <input
                className="input"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
              <input
                className="input"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input className="input bg-gray-50" value={user?.email || ''} disabled />
          </div>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>

      {/* Plan & Billing */}
      <div className="card mb-6">
        <h2 className="font-semibold text-lg mb-4">Plan & Billing</h2>
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg mb-4">
          <div>
            <p className="font-semibold">
              {user?.plan === 'pro' ? '⭐ Pro Plan' : 'Free Plan'}
            </p>
            <p className="text-sm text-gray-500 mt-0.5">
              {user?.plan === 'pro'
                ? 'Unlimited AI features'
                : `${user?.ai_credits_used || 0}/5 AI credits used`}
            </p>
          </div>
          <span className={`badge ${user?.plan === 'pro' ? 'bg-primary-100 text-primary-700' : 'bg-gray-200 text-gray-700'}`}>
            {user?.plan === 'pro' ? 'Active' : 'Free'}
          </span>
        </div>

        {user?.plan === 'pro' ? (
          <button
            onClick={handleManageBilling}
            disabled={billingLoading}
            className="btn-secondary w-full"
          >
            {billingLoading ? 'Loading...' : 'Manage Subscription'}
          </button>
        ) : (
          <div>
            <div className="bg-gradient-to-r from-primary-500 to-blue-600 rounded-lg p-6 text-white mb-4">
              <h3 className="text-lg font-bold">Upgrade to Pro — $9/month</h3>
              <ul className="mt-3 space-y-1.5 text-sm opacity-90">
                <li>✓ Unlimited AI resume rewrites</li>
                <li>✓ Unlimited cover letter reviews</li>
                <li>✓ Advanced analytics & insights</li>
                <li>✓ Priority support</li>
              </ul>
            </div>
            <button
              onClick={handleUpgrade}
              disabled={billingLoading}
              className="btn-primary w-full py-3"
            >
              {billingLoading ? 'Loading...' : 'Upgrade to Pro'}
            </button>
          </div>
        )}
      </div>

      {/* Usage stats */}
      <div className="card mb-6">
        <h2 className="font-semibold text-lg mb-4">Usage</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">AI Credits Used</span>
            <span className="font-medium">{user?.ai_credits_used || 0}</span>
          </div>
          {user?.plan === 'free' && (
            <div>
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="text-gray-500">Free credits remaining</span>
                <span className="font-medium">{Math.max(0, 5 - (user?.ai_credits_used || 0))}/5</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-primary-500 h-2 rounded-full"
                  style={{ width: `${Math.min(100, ((user?.ai_credits_used || 0) / 5) * 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Danger zone */}
      <div className="card border-red-200">
        <h2 className="font-semibold text-lg mb-4 text-red-700">Account</h2>
        <button
          onClick={() => signOut()}
          className="btn-danger"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}
