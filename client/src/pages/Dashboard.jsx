import { useEffect, useState } from 'react';
import { useOutletContext, Link } from 'react-router-dom';
import { getAnalyticsOverview, getApplications } from '../lib/api';

const STATUS_COLORS = {
  saved: 'bg-gray-100 text-gray-700',
  applied: 'bg-blue-100 text-blue-700',
  phone_screen: 'bg-yellow-100 text-yellow-700',
  interview: 'bg-purple-100 text-purple-700',
  offer: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  withdrawn: 'bg-gray-100 text-gray-500',
};

export default function Dashboard() {
  const { user } = useOutletContext();
  const [stats, setStats] = useState(null);
  const [recentApps, setRecentApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getAnalyticsOverview(),
      getApplications({ limit: 5, sort: 'created_at' }),
    ])
      .then(([analyticsRes, appsRes]) => {
        setStats(analyticsRes.data);
        setRecentApps(appsRes.data.applications);
      })
      .catch(() => {
        // Demo fallback data
        setStats({
          total_applications: 12,
          applications_last_30_days: 5,
          response_rate: 25,
          ai_credits_used: 2,
          status_breakdown: [
            { status: 'applied', count: '5' },
            { status: 'interview', count: '3' },
            { status: 'offer', count: '1' },
            { status: 'rejected', count: '2' },
            { status: 'saved', count: '1' },
          ],
        });
        setRecentApps([
          { id: 1, position: 'Frontend Developer', company: 'TechCorp', status: 'interview', applied_date: '2026-03-01' },
          { id: 2, position: 'Full Stack Engineer', company: 'StartupXYZ', status: 'applied', applied_date: '2026-03-03' },
          { id: 3, position: 'React Developer', company: 'BigCo', status: 'offer', applied_date: '2026-02-25' },
        ]);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      </div>
    );
  }

  const statCards = stats
    ? [
        { label: 'Total Applications', value: stats.total_applications, icon: '📋' },
        { label: 'Last 30 Days', value: stats.applications_last_30_days, icon: '📅' },
        { label: 'Response Rate', value: `${stats.response_rate}%`, icon: '📬' },
        { label: 'AI Credits Used', value: stats.ai_credits_used, icon: '🤖' },
      ]
    : [];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back{user?.first_name ? `, ${user.first_name}` : ''}! 👋
        </h1>
        <p className="text-gray-500 mt-1">Here's your job search overview.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((s) => (
          <div key={s.label} className="card">
            <div className="flex items-center justify-between">
              <span className="text-2xl">{s.icon}</span>
            </div>
            <p className="text-2xl font-bold mt-2">{s.value}</p>
            <p className="text-sm text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <Link
          to="/applications"
          className="card hover:shadow-md transition-shadow flex items-center gap-4"
        >
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-2xl">📋</div>
          <div>
            <p className="font-semibold">Track Application</p>
            <p className="text-sm text-gray-500">Add a new job application</p>
          </div>
        </Link>
        <Link
          to="/resume"
          className="card hover:shadow-md transition-shadow flex items-center gap-4"
        >
          <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center text-2xl">📄</div>
          <div>
            <p className="font-semibold">Rewrite Resume</p>
            <p className="text-sm text-gray-500">AI-tailor your resume</p>
          </div>
        </Link>
        <Link
          to="/cover-letter"
          className="card hover:shadow-md transition-shadow flex items-center gap-4"
        >
          <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center text-2xl">✉️</div>
          <div>
            <p className="font-semibold">Review Cover Letter</p>
            <p className="text-sm text-gray-500">Get AI feedback</p>
          </div>
        </Link>
      </div>

      {/* Status breakdown */}
      {stats && stats.status_breakdown.length > 0 && (
        <div className="card mb-8">
          <h2 className="font-semibold text-lg mb-4">Application Status Breakdown</h2>
          <div className="flex flex-wrap gap-3">
            {stats.status_breakdown.map((s) => (
              <div key={s.status} className="flex items-center gap-2">
                <span className={`badge ${STATUS_COLORS[s.status] || 'bg-gray-100'}`}>
                  {s.status.replace('_', ' ')}
                </span>
                <span className="font-semibold text-sm">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent applications */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-lg">Recent Applications</h2>
          <Link to="/applications" className="text-primary-600 text-sm font-medium hover:underline">
            View all →
          </Link>
        </div>
        {recentApps.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p className="text-lg mb-2">No applications yet</p>
            <Link to="/applications" className="text-primary-600 font-medium hover:underline">
              Add your first application →
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {recentApps.map((app) => (
              <div key={app.id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-medium">{app.position}</p>
                  <p className="text-sm text-gray-500">{app.company}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`badge ${STATUS_COLORS[app.status] || 'bg-gray-100'}`}>
                    {app.status.replace('_', ' ')}
                  </span>
                  <span className="text-xs text-gray-400">
                    {new Date(app.applied_date).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
