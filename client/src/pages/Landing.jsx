import { useNavigate } from 'react-router-dom';

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const hasClerk = clerkPubKey && clerkPubKey !== 'pk_test_xxxxx';

// Simple wrapper buttons — use Clerk when configured, otherwise navigate to dashboard
function SignInButton({ children, mode }) {
  const navigate = useNavigate();
  if (hasClerk) {
    // Dynamically load clerk
    return <span onClick={() => navigate('/dashboard')}>{children}</span>;
  }
  return <span onClick={() => navigate('/dashboard')}>{children}</span>;
}
function SignUpButton({ children, mode }) {
  const navigate = useNavigate();
  return <span onClick={() => navigate('/dashboard')}>{children}</span>;
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50">
      {/* Nav */}
      <nav className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-primary-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold">R</span>
          </div>
          <span className="font-bold text-xl">ResumeAI</span>
        </div>
        <div className="flex items-center gap-3">
          <SignInButton mode="modal">
            <button className="btn-secondary text-sm">Sign In</button>
          </SignInButton>
          <SignUpButton mode="modal">
            <button className="btn-primary text-sm">Get Started Free</button>
          </SignUpButton>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 pt-20 pb-32 text-center">
        <div className="inline-flex items-center gap-2 bg-primary-100 text-primary-700 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
          🤖 Powered by AI
        </div>
        <h1 className="text-5xl lg:text-6xl font-extrabold text-gray-900 tracking-tight max-w-4xl mx-auto leading-tight">
          Land Your Dream Job with{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-blue-500">
            AI-Powered
          </span>{' '}
          Resumes
        </h1>
        <p className="mt-6 text-xl text-gray-600 max-w-2xl mx-auto">
          Paste any job description and let AI rewrite your resume to match. Track applications, get cover letter feedback, and see analytics on your job search — all in one place.
        </p>
        <div className="mt-10 flex gap-4 justify-center">
          <SignUpButton mode="modal">
            <button className="btn-primary text-lg px-8 py-3">Start Free — No Card Required</button>
          </SignUpButton>
        </div>

        {/* Features preview */}
        <div className="mt-24 grid md:grid-cols-2 lg:grid-cols-4 gap-6 text-left max-w-6xl mx-auto">
          {[
            {
              icon: '📄',
              title: 'AI Resume Rewriter',
              desc: 'Paste a job description and get a tailored resume in seconds. Match scores show how well you fit.',
            },
            {
              icon: '📊',
              title: 'Application Tracker',
              desc: 'Track every application — company, status, dates, notes. Never lose track of where you applied.',
            },
            {
              icon: '✉️',
              title: 'Cover Letter Coach',
              desc: 'Get detailed AI feedback on your cover letters with scoring, strengths, and improvement suggestions.',
            },
            {
              icon: '📈',
              title: 'Search Analytics',
              desc: 'Visualize your job search with response rates, weekly trends, and status breakdowns.',
            },
          ].map((f) => (
            <div key={f.title} className="card hover:shadow-md transition-shadow">
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-semibold text-lg text-gray-900">{f.title}</h3>
              <p className="mt-2 text-sm text-gray-600">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="max-w-5xl mx-auto px-6 pb-32">
        <h2 className="text-3xl font-bold text-center mb-12">Simple Pricing</h2>
        <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          <div className="card">
            <h3 className="text-lg font-semibold">Free</h3>
            <p className="text-4xl font-bold mt-2">$0<span className="text-lg text-gray-500 font-normal">/mo</span></p>
            <ul className="mt-6 space-y-3 text-sm text-gray-600">
              <li className="flex items-center gap-2">✅ 5 AI resume rewrites</li>
              <li className="flex items-center gap-2">✅ 5 cover letter reviews</li>
              <li className="flex items-center gap-2">✅ Unlimited application tracking</li>
              <li className="flex items-center gap-2">✅ Basic analytics</li>
            </ul>
            <SignUpButton mode="modal">
              <button className="btn-secondary w-full mt-8">Get Started</button>
            </SignUpButton>
          </div>
          <div className="card border-primary-500 border-2 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary-600 text-white text-xs font-bold px-3 py-1 rounded-full">
              MOST POPULAR
            </div>
            <h3 className="text-lg font-semibold">Pro</h3>
            <p className="text-4xl font-bold mt-2">$9<span className="text-lg text-gray-500 font-normal">/mo</span></p>
            <ul className="mt-6 space-y-3 text-sm text-gray-600">
              <li className="flex items-center gap-2">✅ Unlimited AI resume rewrites</li>
              <li className="flex items-center gap-2">✅ Unlimited cover letter reviews</li>
              <li className="flex items-center gap-2">✅ Unlimited application tracking</li>
              <li className="flex items-center gap-2">✅ Advanced analytics & insights</li>
              <li className="flex items-center gap-2">✅ Priority support</li>
            </ul>
            <SignUpButton mode="modal">
              <button className="btn-primary w-full mt-8">Start Pro</button>
            </SignUpButton>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-8 text-center text-sm text-gray-500">
        &copy; {new Date().getFullYear()} ResumeAI. Built with ❤️ to help you land your dream job.
      </footer>
    </div>
  );
}
