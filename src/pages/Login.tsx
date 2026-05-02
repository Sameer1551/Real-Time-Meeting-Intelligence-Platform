import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Mail, Lock, AlertCircle, Loader2, Eye, EyeOff, Mic, Brain, Shield } from 'lucide-react';

const leftFeatures = [
  { icon: Mic, title: 'Never miss a detail', desc: 'Automatically capture and transcribe all meeting audio and key points' },
  { icon: Brain, title: 'Smart insights', desc: 'Get AI-powered summaries, action items, and performance analytics' },
  { icon: Shield, title: 'Secure & private', desc: 'Enterprise-grade security, data encryption, and privacy controls' },
];

export function Login() {
  const navigate = useNavigate();
  const { signIn, signUp } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email || !password) { setError('Please fill in all fields'); setLoading(false); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters'); setLoading(false); return; }

    try {
      const { error } = isSignUp ? await signUp(email, password) : await signIn(email, password);
      if (error) { setError(error.message); } else { navigate('/dashboard'); }
    } catch {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans">
      {/* Minimal top nav */}
      <header className="border-b border-gray-100 h-14 flex items-center px-8">
        <div className="flex items-center space-x-2 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-base">M</span>
          </div>
          <span className="text-base font-semibold text-gray-900">MeetInsight</span>
        </div>
        <nav className="hidden md:flex items-center space-x-8 ml-10 text-sm text-gray-600">
          {['Features', 'Pricing', 'Enterprise'].map((l) => (
            <a key={l} href="#" className="hover:text-gray-900 transition-colors">{l}</a>
          ))}
        </nav>
        <div className="ml-auto">
          <button onClick={() => navigate('/login')} className="px-4 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 font-medium">
            Get Started
          </button>
        </div>
      </header>

      <main className="flex items-start justify-center min-h-[calc(100vh-56px)] py-10 px-6">
        <div className="w-full max-w-5xl mx-auto grid lg:grid-cols-2 gap-10 items-start">

          {/* Left illustration panel */}
          <div className="hidden lg:flex flex-col bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-8 min-h-[560px]">
            {/* Illustration placeholder area */}
            <div className="flex-1 flex items-center justify-center mb-8">
              <div className="w-64 h-44 bg-blue-200/50 rounded-xl flex items-center justify-center">
                <div className="grid grid-cols-3 gap-2 p-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      ['bg-blue-500', 'bg-orange-400', 'bg-green-500', 'bg-purple-500', 'bg-blue-400', 'bg-yellow-400'][i]
                    }`}>
                      <span className="text-white text-sm font-bold">{['J', 'S', 'D', 'E', 'M', 'A'][i]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Feature list */}
            <div className="space-y-3">
              {leftFeatures.map((f) => {
                const Icon = f.icon;
                return (
                  <div key={f.title} className="flex items-start space-x-3 bg-blue-600 rounded-xl p-4">
                    <div className="w-9 h-9 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{f.title}</p>
                      <p className="text-xs text-blue-200 mt-0.5 leading-relaxed">{f.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right form card */}
          <div className="w-full max-w-md mx-auto lg:mx-0">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
              <h1 className="text-3xl font-bold text-blue-700 mb-1">Welcome Back</h1>
              <p className="text-sm text-gray-500 mb-6">Login to manage your MeetInsight account.</p>

              {error && (
                <div className="mb-5 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-2">
                  <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="example@company.com"
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm transition-all"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type={showPw ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm transition-all"
                      required
                    />
                    <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {!isSignUp && (
                  <div className="flex items-center justify-between">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-blue-600 accent-blue-600" />
                      <span className="text-sm text-gray-600">Remember me</span>
                    </label>
                    <a href="#" className="text-sm text-blue-600 hover:text-blue-700 font-medium">Forgot password?</a>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold text-sm disabled:opacity-50 flex items-center justify-center space-x-2"
                >
                  {loading ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /><span>{isSignUp ? 'Creating…' : 'Signing In…'}</span></>
                  ) : (
                    <span>{isSignUp ? 'Create Account' : 'Sign In'}</span>
                  )}
                </button>
              </form>

              {/* Divider */}
              <div className="flex items-center my-5">
                <div className="flex-1 h-px bg-gray-200" />
                <span className="px-3 text-xs text-gray-400">Or sign in with</span>
                <div className="flex-1 h-px bg-gray-200" />
              </div>

              {/* OAuth buttons */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                <button className="flex items-center justify-center space-x-2 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  <span>Google</span>
                </button>
                <button className="flex items-center justify-center space-x-2 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M11.5 2C6.25 2 2 6.25 2 11.5S6.25 21 11.5 21c2.19 0 4.21-.73 5.83-1.96L21 22.5l1.5-1.5-3.46-3.67C20.27 15.71 21 13.69 21 11.5 21 6.25 16.75 2 11.5 2zm0 2c4.14 0 7.5 3.36 7.5 7.5S15.64 19 11.5 19 4 15.64 4 11.5 7.36 4 11.5 4z" fill="#0078D4"/>
                    <rect x="8" y="8" width="7" height="7" rx="1" fill="#0078D4"/>
                  </svg>
                  <span>Outlook</span>
                </button>
              </div>

              <p className="text-center text-sm text-gray-500">
                {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
                <button
                  onClick={() => { setIsSignUp(!isSignUp); setError(''); }}
                  className="text-blue-600 hover:text-blue-700 font-semibold"
                >
                  {isSignUp ? 'Sign In' : 'Sign Up'}
                </button>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
