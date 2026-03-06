import { Outlet, NavLink } from 'react-router-dom';
import { useEffect, useState } from 'react';

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const hasClerk = clerkPubKey && clerkPubKey !== 'pk_test_xxxxx';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/applications', label: 'Applications', icon: '📋' },
  { to: '/resume', label: 'Resume AI', icon: '📄' },
  { to: '/cover-letter', label: 'Cover Letter', icon: '✉️' },
  { to: '/analytics', label: 'Analytics', icon: '📈' },
  { to: '/settings', label: 'Settings', icon: '⚙️' },
];

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState({ first_name: 'Demo', plan: 'free', ai_credits_used: 0 });

  useEffect(() => {
    if (hasClerk) {
      import('@clerk/clerk-react').then(({ useAuth }) => {
        // Auth setup would go here in production
      }).catch(() => {});
    }
  }, []);

  return (
    <div className="min-h-screen flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-200
        transform transition-transform duration-200 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex items-center gap-2 px-6 py-5 border-b border-gray-200">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">R</span>
          </div>
          <span className="font-bold text-lg text-gray-900">ResumeAI</span>
        </div>

        <nav className="p-4 space-y-1">
          {navItems.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`
              }
            >
              <span>{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>

        {user && user.plan === 'free' && (
          <div className="absolute bottom-4 left-4 right-4">
            <div className="bg-gradient-to-r from-primary-500 to-blue-600 rounded-lg p-4 text-white">
              <p className="font-semibold text-sm">Upgrade to Pro</p>
              <p className="text-xs mt-1 opacity-90">Unlimited AI rewrites & more</p>
              <NavLink
                to="/settings"
                className="mt-2 block text-center bg-white text-primary-600 text-xs font-semibold py-1.5 rounded-md hover:bg-gray-100 transition-colors"
              >
                Upgrade Now
              </NavLink>
            </div>
          </div>
        )}
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 px-4 lg:px-8 py-4 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-md hover:bg-gray-100"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="flex items-center gap-4 ml-auto">
            {user && (
              <span className={`badge ${user.plan === 'pro' ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-600'}`}>
                {user.plan === 'pro' ? '⭐ Pro' : 'Free'}
              </span>
            )}
            {hasClerk ? null : (
              <span className="text-sm text-gray-500">Demo Mode</span>
            )}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-8 overflow-auto">
          <Outlet context={{ user, setUser }} />
        </main>
      </div>
    </div>
  );
}
