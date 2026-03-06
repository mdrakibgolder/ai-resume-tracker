import { useState } from 'react';
import { getCoverLetterFeedback } from '../lib/api';
import toast from 'react-hot-toast';

export default function CoverLetterFeedback() {
  const [coverLetter, setCoverLetter] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!coverLetter.trim()) return toast.error('Please paste your cover letter');

    setLoading(true);
    setFeedback(null);
    try {
      const res = await getCoverLetterFeedback({
        cover_letter: coverLetter.trim(),
        job_description: jobDescription.trim() || undefined,
      });
      setFeedback(res.data.feedback);
      toast.success('Feedback ready!');
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to get feedback';
      toast.error(msg);
      if (err.response?.data?.upgrade) {
        toast('Upgrade to Pro for unlimited reviews', { icon: '⭐' });
      }
    } finally {
      setLoading(false);
    }
  };

  const ScoreBadge = ({ score }) => {
    if (!score) return null;
    const color = score >= 80 ? 'text-green-600 bg-green-50' :
                  score >= 60 ? 'text-yellow-600 bg-yellow-50' : 'text-red-600 bg-red-50';
    return (
      <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg ${color}`}>
        <span className="text-2xl font-bold">{score}</span>
        <span className="text-sm font-medium">/100</span>
      </div>
    );
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Cover Letter Feedback</h1>
        <p className="text-gray-500 mt-1">
          Get AI-powered feedback on your cover letter with scoring, strengths, and suggestions for improvement.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Input */}
        <div className="space-y-4">
          <div className="card">
            <h2 className="font-semibold mb-3">Your Cover Letter</h2>
            <textarea
              className="textarea text-sm"
              rows={14}
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              placeholder="Paste your cover letter here..."
            />
          </div>

          <div className="card">
            <h2 className="font-semibold mb-2">Job Description <span className="text-xs text-gray-400 font-normal">(optional)</span></h2>
            <p className="text-xs text-gray-500 mb-3">Adding the job description helps AI give more targeted feedback.</p>
            <textarea
              className="textarea text-sm"
              rows={6}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description for more targeted feedback..."
            />
          </div>

          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="btn-primary w-full py-3 text-lg"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                Analyzing your cover letter...
              </span>
            ) : (
              '🤖 Get AI Feedback'
            )}
          </button>
        </div>

        {/* Feedback output */}
        <div>
          {feedback ? (
            <div className="space-y-4">
              {/* Score */}
              {feedback.score && (
                <div className="card flex items-center justify-between">
                  <div>
                    <h2 className="font-semibold">Overall Score</h2>
                    <p className="text-sm text-gray-500 mt-0.5">{feedback.summary}</p>
                  </div>
                  <ScoreBadge score={feedback.score} />
                </div>
              )}

              {/* Strengths */}
              {feedback.strengths?.length > 0 && (
                <div className="card">
                  <h2 className="font-semibold mb-3 text-green-700">💪 Strengths</h2>
                  <ul className="space-y-2">
                    {feedback.strengths.map((s, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <span className="text-green-500 mt-0.5">✓</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Improvements */}
              {feedback.improvements?.length > 0 && (
                <div className="card">
                  <h2 className="font-semibold mb-3 text-amber-700">🔧 Improvements</h2>
                  <ul className="space-y-2">
                    {feedback.improvements.map((s, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <span className="text-amber-500 mt-0.5">→</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Missing keywords */}
              {feedback.keywords_missing?.length > 0 && (
                <div className="card">
                  <h2 className="font-semibold mb-3 text-red-700">🔑 Missing Keywords</h2>
                  <div className="flex flex-wrap gap-2">
                    {feedback.keywords_missing.map((kw, i) => (
                      <span key={i} className="badge bg-red-50 text-red-700">{kw}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Rewritten paragraphs */}
              {feedback.rewritten_paragraphs && Object.keys(feedback.rewritten_paragraphs).length > 0 && (
                <div className="card">
                  <h2 className="font-semibold mb-3">✍️ Suggested Rewrites</h2>
                  <div className="space-y-3">
                    {Object.entries(feedback.rewritten_paragraphs).map(([num, text]) => (
                      <div key={num} className="bg-gray-50 rounded-lg p-3">
                        <p className="text-xs font-medium text-gray-500 mb-1">Paragraph {num}</p>
                        <p className="text-sm">{text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Raw feedback fallback */}
              {feedback.raw_feedback && (
                <div className="card">
                  <h2 className="font-semibold mb-3">Feedback</h2>
                  <pre className="whitespace-pre-wrap text-sm text-gray-800">{feedback.raw_feedback}</pre>
                </div>
              )}
            </div>
          ) : (
            <div className="card flex flex-col items-center justify-center h-full min-h-[400px] text-center text-gray-400">
              <div className="text-6xl mb-4">✉️</div>
              <p className="text-lg font-medium">AI feedback will appear here</p>
              <p className="text-sm mt-1">Paste your cover letter and click analyze</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
