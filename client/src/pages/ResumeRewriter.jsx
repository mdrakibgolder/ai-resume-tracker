import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { rewriteResume, saveResume } from '../lib/api';
import toast from 'react-hot-toast';

export default function ResumeRewriter() {
  const { user, setUser } = useOutletContext();
  const [resume, setResume] = useState(user?.resume_text || '');
  const [jobDescription, setJobDescription] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleRewrite = async () => {
    if (!resume.trim()) return toast.error('Please paste your resume');
    if (!jobDescription.trim()) return toast.error('Please paste the job description');

    setLoading(true);
    setResult(null);
    try {
      const res = await rewriteResume({
        resume: resume.trim(),
        job_description: jobDescription.trim(),
      });
      setResult(res.data);
      toast.success('Resume rewritten!');
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to rewrite resume';
      toast.error(msg);
      if (err.response?.data?.upgrade) {
        toast('Upgrade to Pro for unlimited rewrites', { icon: '⭐' });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveBaseResume = async () => {
    if (!resume.trim()) return toast.error('No resume to save');
    setSaving(true);
    try {
      const res = await saveResume(resume.trim());
      setUser(res.data);
      toast.success('Base resume saved!');
    } catch {
      toast.error('Failed to save resume');
    } finally {
      setSaving(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">AI Resume Rewriter</h1>
        <p className="text-gray-500 mt-1">
          Paste a job description and let AI tailor your resume to match. Your information stays truthful — we just optimize the presentation.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Input side */}
        <div className="space-y-4">
          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold">Your Resume</h2>
              <button
                onClick={handleSaveBaseResume}
                disabled={saving}
                className="text-xs text-primary-600 hover:underline font-medium"
              >
                {saving ? 'Saving...' : 'Save as base resume'}
              </button>
            </div>
            <textarea
              className="textarea font-mono text-sm"
              rows={14}
              value={resume}
              onChange={(e) => setResume(e.target.value)}
              placeholder="Paste your current resume text here..."
            />
          </div>

          <div className="card">
            <h2 className="font-semibold mb-3">Job Description</h2>
            <textarea
              className="textarea text-sm"
              rows={10}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description you want to tailor your resume for..."
            />
          </div>

          <button
            onClick={handleRewrite}
            disabled={loading}
            className="btn-primary w-full py-3 text-lg"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                AI is rewriting your resume...
              </span>
            ) : (
              '🤖 Rewrite Resume with AI'
            )}
          </button>
        </div>

        {/* Output side */}
        <div>
          {result ? (
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold">Tailored Resume</h2>
                <div className="flex items-center gap-3">
                  {result.match_score !== null && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm text-gray-500">Match:</span>
                      <span className={`text-lg font-bold ${
                        result.match_score >= 80 ? 'text-green-600' :
                        result.match_score >= 60 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {result.match_score}%
                      </span>
                    </div>
                  )}
                  <button
                    onClick={() => copyToClipboard(result.tailored_resume)}
                    className="btn-secondary text-xs"
                  >
                    📋 Copy
                  </button>
                </div>
              </div>

              {result.match_score !== null && (
                <div className="mb-4">
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div
                      className={`h-2.5 rounded-full ${
                        result.match_score >= 80 ? 'bg-green-500' :
                        result.match_score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${result.match_score}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="bg-gray-50 rounded-lg p-4 max-h-[60vh] overflow-y-auto">
                <pre className="whitespace-pre-wrap text-sm font-mono text-gray-800">
                  {result.tailored_resume}
                </pre>
              </div>
            </div>
          ) : (
            <div className="card flex flex-col items-center justify-center h-full min-h-[400px] text-center text-gray-400">
              <div className="text-6xl mb-4">📄</div>
              <p className="text-lg font-medium">Your tailored resume will appear here</p>
              <p className="text-sm mt-1">Paste your resume and a job description, then click rewrite</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
