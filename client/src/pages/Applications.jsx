import { useEffect, useState } from 'react';
import { getApplications, createApplication, updateApplication, deleteApplication } from '../lib/api';
import toast from 'react-hot-toast';

const STATUSES = [
  { value: 'saved', label: 'Saved', color: 'bg-gray-100 text-gray-700' },
  { value: 'applied', label: 'Applied', color: 'bg-blue-100 text-blue-700' },
  { value: 'phone_screen', label: 'Phone Screen', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'interview', label: 'Interview', color: 'bg-purple-100 text-purple-700' },
  { value: 'offer', label: 'Offer', color: 'bg-green-100 text-green-700' },
  { value: 'rejected', label: 'Rejected', color: 'bg-red-100 text-red-700' },
  { value: 'withdrawn', label: 'Withdrawn', color: 'bg-gray-100 text-gray-500' },
];

const emptyForm = {
  company: '', position: '', job_url: '', job_description: '',
  status: 'applied', salary_min: '', salary_max: '',
  location: '', remote: false, notes: '', applied_date: new Date().toISOString().split('T')[0],
};

export default function Applications() {
  const [apps, setApps] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [filterStatus, setFilterStatus] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchApps = (status = filterStatus) => {
    setLoading(true);
    getApplications({ status: status || undefined, limit: 100 })
      .then((res) => {
        setApps(res.data.applications);
        setTotal(res.data.total);
      })
      .catch(() => toast.error('Failed to load applications'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchApps(); }, [filterStatus]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.company || !form.position) {
      return toast.error('Company and position are required');
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        salary_min: form.salary_min ? parseInt(form.salary_min) : null,
        salary_max: form.salary_max ? parseInt(form.salary_max) : null,
      };
      if (editing) {
        await updateApplication(editing, payload);
        toast.success('Application updated');
      } else {
        await createApplication(payload);
        toast.success('Application added');
      }
      setShowForm(false);
      setEditing(null);
      setForm(emptyForm);
      fetchApps();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (app) => {
    setForm({
      company: app.company || '',
      position: app.position || '',
      job_url: app.job_url || '',
      job_description: app.job_description || '',
      status: app.status || 'applied',
      salary_min: app.salary_min || '',
      salary_max: app.salary_max || '',
      location: app.location || '',
      remote: app.remote || false,
      notes: app.notes || '',
      applied_date: app.applied_date ? new Date(app.applied_date).toISOString().split('T')[0] : '',
    });
    setEditing(app.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this application?')) return;
    try {
      await deleteApplication(id);
      toast.success('Application deleted');
      fetchApps();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleStatusQuickChange = async (id, newStatus) => {
    try {
      await updateApplication(id, { status: newStatus });
      fetchApps();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const statusColor = (status) => STATUSES.find((s) => s.value === status)?.color || 'bg-gray-100';

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Applications</h1>
          <p className="text-gray-500 text-sm">{total} total applications</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditing(null); setForm(emptyForm); }}
          className="btn-primary"
        >
          + Add Application
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setFilterStatus('')}
          className={`badge cursor-pointer ${!filterStatus ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
        >
          All
        </button>
        {STATUSES.map((s) => (
          <button
            key={s.value}
            onClick={() => setFilterStatus(s.value)}
            className={`badge cursor-pointer ${filterStatus === s.value ? s.color : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">{editing ? 'Edit Application' : 'New Application'}</h2>
              <button onClick={() => { setShowForm(false); setEditing(null); }} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Company *</label>
                  <input className="input" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Position *</label>
                  <input className="input" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} required />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Applied Date</label>
                  <input type="date" className="input" value={form.applied_date} onChange={(e) => setForm({ ...form, applied_date: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Job URL</label>
                <input type="url" className="input" value={form.job_url} onChange={(e) => setForm({ ...form, job_url: e.target.value })} placeholder="https://..." />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                  <input className="input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="City, State" />
                </div>
                <div className="flex items-end gap-4">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Salary Range</label>
                    <div className="flex items-center gap-2">
                      <input type="number" className="input" value={form.salary_min} onChange={(e) => setForm({ ...form, salary_min: e.target.value })} placeholder="Min" />
                      <span className="text-gray-400">-</span>
                      <input type="number" className="input" value={form.salary_max} onChange={(e) => setForm({ ...form, salary_max: e.target.value })} placeholder="Max" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="remote" checked={form.remote} onChange={(e) => setForm({ ...form, remote: e.target.checked })} className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                <label htmlFor="remote" className="text-sm text-gray-700">Remote position</label>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Job Description</label>
                <textarea className="textarea" rows={4} value={form.job_description} onChange={(e) => setForm({ ...form, job_description: e.target.value })} placeholder="Paste the job description here..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea className="textarea" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Any personal notes..." />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex-1" disabled={saving}>
                  {saving ? 'Saving...' : editing ? 'Update Application' : 'Add Application'}
                </button>
                <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} className="btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Applications list */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
        </div>
      ) : apps.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-400 text-lg mb-2">No applications found</p>
          <button onClick={() => setShowForm(true)} className="text-primary-600 font-medium hover:underline">
            Add your first application →
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {apps.map((app) => (
            <div key={app.id} className="card hover:shadow-md transition-shadow">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-gray-900">{app.position}</h3>
                    <span className={`badge ${statusColor(app.status)}`}>
                      {app.status.replace('_', ' ')}
                    </span>
                    {app.remote && <span className="badge bg-green-50 text-green-600">Remote</span>}
                  </div>
                  <p className="text-sm text-gray-600 mt-0.5">
                    {app.company}
                    {app.location && ` · ${app.location}`}
                    {app.salary_min && ` · $${(app.salary_min / 1000).toFixed(0)}k`}
                    {app.salary_max && `-$${(app.salary_max / 1000).toFixed(0)}k`}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <select
                    value={app.status}
                    onChange={(e) => handleStatusQuickChange(app.id, e.target.value)}
                    className="text-xs border border-gray-200 rounded-md px-2 py-1 bg-white"
                  >
                    {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                  <button onClick={() => handleEdit(app)} className="text-xs text-primary-600 hover:underline font-medium">Edit</button>
                  <button onClick={() => handleDelete(app.id)} className="text-xs text-red-600 hover:underline font-medium">Delete</button>
                  <span className="text-xs text-gray-400">{new Date(app.applied_date).toLocaleDateString()}</span>
                </div>
              </div>
              {app.notes && <p className="text-xs text-gray-500 mt-2 border-t pt-2">{app.notes}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
