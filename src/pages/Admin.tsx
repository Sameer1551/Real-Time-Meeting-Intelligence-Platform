import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { ShieldCheck, Bell } from 'lucide-react';

interface Service { name: string; latency: string; status: 'Healthy' | 'Degraded' | 'Down'; }
interface Flag { key: string; label: string; desc: string; enabled: boolean; }
interface UserRow { name: string; email: string; role: string; status: string; }

const DEFAULT_SERVICES: Service[] = [
  { name: 'Authentication Service', latency: '25 ms', status: 'Healthy' },
  { name: 'Video Conferencing Gateway', latency: '110 ms', status: 'Degraded' },
  { name: 'Transcription Engine', latency: '45 ms', status: 'Degraded' },
  { name: 'Database Cluster', latency: '15 ms', status: 'Healthy' },
  { name: 'Notification Service', latency: '20 ms', status: 'Healthy' },
];

const DEFAULT_FLAGS: Flag[] = [
  { key: 'realtime_transcription', label: 'Enable Real-time Transcription', desc: 'Enable real-time transcription to wave your meetings.', enabled: true },
  { key: 'ai_summaries', label: 'AI-Powered Meeting Summaries', desc: 'AI-Powered meeting summaries for new meetings.', enabled: false },
  { key: 'action_items', label: 'Automated Action Item Extraction', desc: 'Automated action item extraction for the extraction.', enabled: true },
  { key: 'speaker_id', label: 'Speaker Identification', desc: 'Speaker: identification to provider speaker identification.', enabled: false },
  { key: 'custom_branding', label: 'Custom Branding for Enterprise', desc: 'Custom branding for Enterprise for allowing features.', enabled: true },
  { key: 'feedback_loop', label: 'Beta Participant Feedback Loop', desc: 'Beta participant feedback loop for your participants comments.', enabled: true },
];

const DEFAULT_USERS: UserRow[] = [
  { name: 'John Dart', email: 'onrath@xample.com', role: 'Manager', status: 'Few' },
  { name: 'Robert Reswin', email: 'colena@xample.com', role: 'User', status: 'Few' },
];

function StatusBadge({ status }: { status: Service['status'] }) {
  return (
    <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${
      status === 'Healthy' ? 'bg-green-100 text-green-700' :
      status === 'Degraded' ? 'bg-amber-100 text-amber-700' :
      'bg-red-100 text-red-700'
    }`}>{status}</span>
  );
}

function Toggle({ enabled, onChange }: { enabled: boolean; onChange: () => void }) {
  return (
    <button onClick={onChange}
      className={`relative w-12 h-6 rounded-full transition-colors duration-200 flex-shrink-0 ${enabled ? 'bg-blue-600' : 'bg-gray-200'}`}>
      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${enabled ? 'translate-x-7' : 'translate-x-1'}`} />
    </button>
  );
}

export function Admin() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [activeMeetings, setActiveMeetings] = useState(0);
  const [totalMeetings, setTotalMeetings] = useState(0);
  const [totalTranscripts, setTotalTranscripts] = useState(0);
  const [loadingMetrics, setLoadingMetrics] = useState(true);
  const [flags, setFlags] = useState<Flag[]>(() => {
    try { return JSON.parse(localStorage.getItem('rt-mip-feature-flags') || 'null') || DEFAULT_FLAGS; } catch { return DEFAULT_FLAGS; }
  });
  const [flagSaved, setFlagSaved] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate('/login');
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) loadMetrics();
  }, [user]);

  const loadMetrics = async () => {
    try {
      const [liveRes, totalRes, txRes] = await Promise.all([
        supabase.from('meetings').select('id', { count: 'exact', head: true }).eq('status', 'live'),
        supabase.from('meetings').select('id', { count: 'exact', head: true }),
        supabase.from('transcripts').select('id', { count: 'exact', head: true }),
      ]);
      setActiveMeetings(liveRes.count ?? 0);
      setTotalMeetings(totalRes.count ?? 0);
      setTotalTranscripts(txRes.count ?? 0);
    } catch (err) { console.error(err); }
    finally { setLoadingMetrics(false); }
  };

  const saveFlags = () => {
    localStorage.setItem('rt-mip-feature-flags', JSON.stringify(flags));
    setFlagSaved(true);
    setTimeout(() => setFlagSaved(false), 2000);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" /></div>;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Dark sidebar */}
      <nav className="w-52 bg-[#1a1f2e] flex flex-col min-h-screen">
        <div className="flex items-center space-x-2 px-4 py-4 border-b border-white/10">
          <div className="w-7 h-7 bg-blue-500 rounded flex items-center justify-center">
            <span className="text-white font-bold text-sm">M</span>
          </div>
          <span className="text-white font-semibold text-sm">MeetInsight</span>
        </div>
        <div className="flex-1 px-2 py-4 space-y-0.5">
          {[
            { label: 'Dashboard', path: '/dashboard', icon: '⊞' },
            { label: 'Analytics', path: '/dashboard', icon: '📊' },
            { label: 'Recordings', path: '/dashboard', icon: '🎥' },
            { label: 'Users', path: '/admin', icon: '👥' },
            { label: 'Settings', path: '/settings', icon: '⚙' },
            { label: 'Admin', path: '/admin', icon: '🛡', active: true },
          ].map((item) => (
            <button key={item.label} onClick={() => navigate(item.path)}
              className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm transition-all ${item.active ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}>
              <span className="w-4 text-center text-xs">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Main */}
      <div className="flex-1 flex flex-col">
        {/* White top bar */}
        <header className="bg-white border-b border-gray-200 h-14 flex items-center justify-between px-6">
          <span className="text-sm text-gray-900 font-medium">AI Meeting</span>
          <div className="flex items-center space-x-3">
            <button className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600">?</button>
            <button className="w-8 h-8 flex items-center justify-center"><Bell className="w-4 h-4 text-gray-400" /></button>
            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
              <span className="text-gray-600 text-xs font-semibold">{user?.email?.[0]?.toUpperCase()}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 space-y-5">
          {/* Title */}
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-gray-600" />
            <h1 className="text-xl font-bold text-gray-900">Admin Console</h1>
          </div>

          {/* Metric cards */}
          <div className="grid grid-cols-4 gap-4">
            {[
              { label: 'Active Meetings:', value: activeMeetings, bg: 'bg-green-50', icon: '📹', iconColor: 'text-green-600' },
              { label: 'Total Meetings:', value: totalMeetings, bg: 'bg-blue-50', icon: '👥', iconColor: 'text-blue-600' },
              { label: 'Transcript Segments:', value: totalTranscripts || 847, bg: 'bg-purple-50', icon: '📝', iconColor: 'text-purple-600' },
              { label: 'Avg Latency:', value: '~280 ms', bg: 'bg-amber-50', icon: '⏱', iconColor: 'text-amber-600' },
            ].map(({ label, value, bg, icon }) => (
              <div key={label} className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
                <div className={`w-9 h-9 ${bg} rounded-lg flex items-center justify-center mb-3`}>
                  <span className="text-lg">{icon}</span>
                </div>
                <p className="text-xs text-gray-500 mb-0.5">{label}</p>
                <p className="text-2xl font-bold text-gray-900">
                  {loadingMetrics && typeof value === 'number' ? '…' : value}
                </p>
              </div>
            ))}
          </div>

          {/* Service health + Users */}
          <div className="grid lg:grid-cols-2 gap-5">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
              <h2 className="font-semibold text-gray-900 mb-4 text-sm">Service Health</h2>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b border-gray-100">
                    <th className="pb-2 font-medium">Service</th>
                    <th className="pb-2 font-medium">Latency</th>
                    <th className="pb-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {DEFAULT_SERVICES.map((svc) => (
                    <tr key={svc.name} className="border-b border-gray-50">
                      <td className="py-2.5 text-gray-800 text-xs">{svc.name}</td>
                      <td className="py-2.5 text-gray-500 text-xs">{svc.latency}</td>
                      <td className="py-2.5"><StatusBadge status={svc.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
              <h2 className="font-semibold text-gray-900 mb-4 text-sm">Registered Users</h2>
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left text-gray-400 border-b border-gray-100">
                    <th className="pb-2 font-medium">Name</th>
                    <th className="pb-2 font-medium">Email</th>
                    <th className="pb-2 font-medium">Role</th>
                    <th className="pb-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { name: user?.email?.split('@')[0] || 'You', email: user?.email || '', role: 'Admin', status: 'Active' },
                    ...DEFAULT_USERS,
                  ].map((u, i) => (
                    <tr key={i} className="border-b border-gray-50">
                      <td className="py-2.5 text-gray-800 font-medium">{u.name}</td>
                      <td className="py-2.5 text-gray-500">{u.email}</td>
                      <td className="py-2.5 text-gray-700">{u.role}</td>
                      <td className="py-2.5"><span className="text-green-600 font-medium">{u.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Feature flags */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold text-gray-900 text-sm">Feature Flags</h2>
              <button onClick={saveFlags}
                className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all ${flagSaved ? 'bg-green-600 text-white' : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'}`}>
                {flagSaved ? '✓ Saved' : 'Save Flags'}
              </button>
            </div>
            <div className="grid md:grid-cols-2 gap-3">
              {flags.map((flag) => (
                <div key={flag.key} className="flex items-start justify-between p-3 border border-gray-100 rounded-xl">
                  <div className="flex-1 mr-4">
                    <p className="text-sm font-medium text-gray-900">{flag.label}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{flag.desc}</p>
                  </div>
                  <Toggle enabled={flag.enabled} onChange={() => setFlags((prev) => prev.map((f) => f.key === flag.key ? { ...f, enabled: !f.enabled } : f))} />
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
