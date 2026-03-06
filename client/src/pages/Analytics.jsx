import { useEffect, useState } from 'react';
import { getAnalyticsOverview, getAnalyticsTimeline, getSalaryAnalytics } from '../lib/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend,
} from 'recharts';

const STATUS_COLORS_MAP = {
  saved: '#9ca3af',
  applied: '#3b82f6',
  phone_screen: '#eab308',
  interview: '#a855f7',
  offer: '#22c55e',
  rejected: '#ef4444',
  withdrawn: '#6b7280',
};

const PIE_COLORS = ['#3b82f6', '#22c55e', '#a855f7', '#eab308', '#ef4444', '#9ca3af', '#6b7280'];

export default function Analytics() {
  const [overview, setOverview] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [salary, setSalary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getAnalyticsOverview(),
      getAnalyticsTimeline(),
      getSalaryAnalytics(),
    ])
      .then(([ov, tl, sal]) => {
        setOverview(ov.data);
        setTimeline(tl.data);
        setSalary(sal.data);
      })
      .catch(() => {
        // Demo fallback data
        setOverview({
          total_applications: 24,
          applications_last_30_days: 8,
          response_rate: 29,
          ai_credits_used: 3,
          status_breakdown: [
            { status: 'applied', count: '10' },
            { status: 'interview', count: '5' },
            { status: 'phone_screen', count: '3' },
            { status: 'offer', count: '2' },
            { status: 'rejected', count: '3' },
            { status: 'saved', count: '1' },
          ],
          weekly_applications: [
            { week: '2026-01-05', count: '2' },
            { week: '2026-01-12', count: '3' },
            { week: '2026-01-19', count: '1' },
            { week: '2026-01-26', count: '4' },
            { week: '2026-02-02', count: '2' },
            { week: '2026-02-09', count: '3' },
            { week: '2026-02-16', count: '5' },
            { week: '2026-02-23', count: '2' },
            { week: '2026-03-02', count: '2' },
          ],
          top_companies: [
            { company: 'Google', count: '3' },
            { company: 'Microsoft', count: '2' },
            { company: 'Amazon', count: '2' },
            { company: 'Stripe', count: '1' },
            { company: 'Vercel', count: '1' },
          ],
        });
        setTimeline([
          { date: '2026-02-15', applications: '2', responses: '1', rejections: '0' },
          { date: '2026-02-20', applications: '3', responses: '0', rejections: '1' },
          { date: '2026-02-25', applications: '1', responses: '1', rejections: '0' },
          { date: '2026-03-01', applications: '4', responses: '1', rejections: '1' },
          { date: '2026-03-05', applications: '2', responses: '0', rejections: '0' },
        ]);
        setSalary({ avg_min: 95000, avg_max: 140000, lowest_min: 70000, highest_max: 200000, count: '18' });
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

  if (!overview || overview.total_applications === 0) {
    return (
      <div>
        <h1 className="text-2xl font-bold mb-2">Analytics</h1>
        <div className="card text-center py-16 mt-6">
          <div className="text-6xl mb-4">📈</div>
          <p className="text-lg font-medium text-gray-500">No data yet</p>
          <p className="text-sm text-gray-400 mt-1">Start adding applications to see your analytics</p>
        </div>
      </div>
    );
  }

  const weeklyData = overview.weekly_applications.map((w) => ({
    week: new Date(w.week).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    count: parseInt(w.count),
  }));

  const statusData = overview.status_breakdown.map((s) => ({
    name: s.status.replace('_', ' '),
    value: parseInt(s.count),
  }));

  const timelineData = timeline.map((t) => ({
    date: new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    applications: parseInt(t.applications),
    responses: parseInt(t.responses),
    rejections: parseInt(t.rejections),
  }));

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-gray-500 mt-1">Track your job search progress with data-driven insights.</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="card">
          <p className="text-sm text-gray-500">Total Applications</p>
          <p className="text-3xl font-bold mt-1">{overview.total_applications}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-500">Last 30 Days</p>
          <p className="text-3xl font-bold mt-1">{overview.applications_last_30_days}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-500">Response Rate</p>
          <p className="text-3xl font-bold mt-1 text-primary-600">{overview.response_rate}%</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-500">AI Credits Used</p>
          <p className="text-3xl font-bold mt-1">{overview.ai_credits_used}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        {/* Weekly applications chart */}
        {weeklyData.length > 0 && (
          <div className="card">
            <h2 className="font-semibold mb-4">Weekly Applications (12 Weeks)</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Status pie chart */}
        {statusData.length > 0 && (
          <div className="card">
            <h2 className="font-semibold mb-4">Status Breakdown</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                  label={({ name, value }) => `${name} (${value})`}
                >
                  {statusData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Timeline chart */}
      {timelineData.length > 0 && (
        <div className="card mb-8">
          <h2 className="font-semibold mb-4">Activity Timeline (90 Days)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={timelineData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="applications" stroke="#3b82f6" strokeWidth={2} />
              <Line type="monotone" dataKey="responses" stroke="#22c55e" strokeWidth={2} />
              <Line type="monotone" dataKey="rejections" stroke="#ef4444" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Salary insights */}
      {salary && parseInt(salary.count) > 0 && (
        <div className="card mb-8">
          <h2 className="font-semibold mb-4">Salary Insights</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-500">Avg Min Salary</p>
              <p className="text-xl font-bold">${Math.round(salary.avg_min / 1000)}k</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Avg Max Salary</p>
              <p className="text-xl font-bold">${Math.round(salary.avg_max / 1000)}k</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Lowest Found</p>
              <p className="text-xl font-bold">${Math.round(salary.lowest_min / 1000)}k</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Highest Found</p>
              <p className="text-xl font-bold">${Math.round(salary.highest_max / 1000)}k</p>
            </div>
          </div>
        </div>
      )}

      {/* Top companies */}
      {overview.top_companies?.length > 0 && (
        <div className="card">
          <h2 className="font-semibold mb-4">Top Companies Applied To</h2>
          <div className="space-y-2">
            {overview.top_companies.map((c, i) => (
              <div key={c.company} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-400 font-mono w-6">{i + 1}.</span>
                  <span className="font-medium">{c.company}</span>
                </div>
                <span className="badge bg-gray-100 text-gray-700">{c.count} apps</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
