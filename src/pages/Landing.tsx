import { useNavigate } from 'react-router-dom';
import { Mic, Brain, Upload, ChevronRight, ChevronDown } from 'lucide-react';
import { useState } from 'react';

const features = [
  {
    icon: Mic,
    title: 'Real-time Transcription',
    description: 'Convert speech to text with accurate, live transcription.',
    link: 'Learn More',
  },
  {
    icon: Brain,
    title: 'AI Insights',
    description: 'Extract key summaries, action items, and data automatically.',
    link: 'Learn More',
  },
  {
    icon: Upload,
    title: 'Smart Export',
    description: 'Seamlessly export notes, tasks, and summaries to your favourite tools.',
    link: 'Learn More',
  },
];

const testimonials = [
  {
    quote: '"Sarah Chen is simply capture key decision, and unlock insights from an meeting insights."',
    name: 'Sarah Chen',
    title: 'Head of Product',
  },
  {
    quote: '"Mark Jansen simples, action items, and data automaticay to your favorite toolser."',
    name: 'Mark Jansen',
    title: 'COO',
  },
  {
    quote: '"MeetInsight is premium — capture key decisions, and unlock insights from every conversation in real time with the power of AI-driven meeting intelligence platform tools in the group imporants, and optimal used an accuse team."',
    name: 'Alex Carter',
    title: 'VP Engineering',
  },
];

const faqs = [
  { q: 'How does MeetInsight transcription work?' },
  { q: 'How any MeetInsight is secures?' },
  { q: 'How is MeetInsight crem:noted?' },
  { q: "What's poidtex:reior tasks?" },
];

export function Landing() {
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-white font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-base">M</span>
            </div>
            <span className="text-base font-semibold text-gray-900">MeetInsight</span>
          </div>
          <nav className="hidden md:flex items-center space-x-8 text-sm text-gray-600">
            <a href="#" className="hover:text-gray-900 transition-colors">Features</a>
            <a href="#" className="hover:text-gray-900 transition-colors">Pricing</a>
            <a href="#" className="hover:text-gray-900 flex items-center transition-colors">Resources <ChevronDown className="w-3.5 h-3.5 ml-1" /></a>
            <a href="#" className="hover:text-gray-900 transition-colors">Enterprise</a>
          </nav>
          <div className="flex items-center space-x-3">
            <button onClick={() => navigate('/login')} className="px-4 py-1.5 border border-gray-300 text-sm text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium">
              Log In
            </button>
            <button onClick={() => navigate('/login')} className="px-4 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors font-medium">
              Request Demo
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-br from-[#0f1f5c] via-[#1a2f7a] to-[#0d4f9e] text-white">
        <div className="max-w-7xl mx-auto px-6 pt-24 pb-16 flex flex-col items-center text-center relative overflow-hidden">
          {/* Background decoration */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-20 right-20 w-72 h-72 bg-blue-400 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-10 w-64 h-64 bg-cyan-300 rounded-full blur-3xl" />
          </div>

          <h1 className="relative text-5xl md:text-6xl font-bold leading-tight max-w-3xl mb-6">
            Turn Every Meeting Into Actionable Insight
          </h1>
          <p className="relative text-lg text-blue-100 max-w-2xl mb-10 leading-relaxed">
            Automate transcription, capture key decisions, and unlock insights from every conversation in real time with the power of AI-driven meeting intelligence.
          </p>
          <button
            onClick={() => navigate('/dashboard')}
            className="relative flex items-center space-x-2 px-8 py-3.5 bg-blue-500 hover:bg-blue-400 text-white rounded-full font-semibold text-base transition-all shadow-lg hover:shadow-xl"
          >
            <span>Start a Meeting</span>
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Floating app preview */}
          <div className="relative mt-16 w-full max-w-2xl">
            <div className="bg-white rounded-2xl shadow-2xl p-4 text-left">
              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                <div className="flex items-center space-x-2 mb-3">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                  <div className="ml-2 text-xs text-gray-400 bg-white px-3 py-1 rounded-full border">Transcription</div>
                </div>
                {['Automate transcription, capture key decisions, and unlock insights.', 'In real time with the power of AI-driven meeting intelligence.', 'Extract key summaries, action items and data automatically.'].map((line, i) => (
                  <div key={i} className="flex items-center space-x-2">
                    <div className="w-5 h-5 rounded-full bg-blue-100 flex-shrink-0" />
                    <div className="h-2 bg-gray-200 rounded-full flex-1" style={{ width: `${70 + i * 10}%` }} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features strip */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="text-center group">
                <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-5 group-hover:bg-blue-100 transition-colors">
                  <Icon className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed mb-3">{f.description}</p>
                <a href="#" className="text-blue-600 text-sm font-medium inline-flex items-center space-x-1 hover:text-blue-700">
                  <span>{f.link}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </a>
              </div>
            );
          })}
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">Testimonials</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <p className="text-gray-600 text-sm leading-relaxed mb-5 italic">{t.quote}</p>
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{t.name}</p>
                    <p className="text-xs text-gray-500">{t.title}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {/* Dots */}
          <div className="flex justify-center space-x-2 mt-8">
            <div className="w-2 h-2 bg-blue-600 rounded-full" />
            <div className="w-2 h-2 bg-gray-300 rounded-full" />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-7xl mx-auto px-6 py-16 grid md:grid-cols-2 gap-10">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {faqs.slice(0, 3).map((faq, i) => (
              <div
                key={i}
                className="flex items-center justify-between py-3.5 border-b border-gray-100 cursor-pointer group"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
              >
                <span className="text-gray-800 text-sm font-medium group-hover:text-blue-600 transition-colors">{faq.q}</span>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-3 md:mt-14">
          {faqs.slice(1).map((faq, i) => (
            <div
              key={i}
              className="flex items-center justify-between py-3.5 border-b border-gray-100 cursor-pointer group"
              onClick={() => setOpenFaq(openFaq === i + 10 ? null : i + 10)}
            >
              <span className="text-gray-800 text-sm font-medium group-hover:text-blue-600 transition-colors">{faq.q}</span>
              <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${openFaq === i + 10 ? 'rotate-180' : ''}`} />
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-2">
            <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">M</span>
            </div>
            <span className="text-sm font-semibold">MeetInsight</span>
          </div>
          <nav className="flex items-center space-x-8 text-sm text-gray-400">
            {['Features', 'Pricing', 'Resources', 'Enterprise'].map((l) => (
              <a key={l} href="#" className="hover:text-white transition-colors">{l}</a>
            ))}
          </nav>
          <p className="text-xs text-gray-500">© Copyright MeetInsight</p>
        </div>
      </footer>
    </div>
  );
}
