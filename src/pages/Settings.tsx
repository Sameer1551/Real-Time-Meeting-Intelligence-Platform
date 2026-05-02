import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { Settings as SettingsIcon, User, Link2, Bell, Palette, Globe, Moon, Sun, Save, CheckCircle } from 'lucide-react';

type SettingsTab = 'general' | 'integrations' | 'notifications' | 'appearance';

const INTEGRATION_FIELDS = [
  { key: 'zoomApiKey', label: 'Zoom API Key', placeholder: 'Enter your Zoom API key…', type: 'password' },
  { key: 'teamsWebhookUrl', label: 'Microsoft Teams Webhook URL', placeholder: 'https://outlook.office.com/webhook/…' },
  { key: 'openAiApiKey', label: 'OpenAI API Key', placeholder: 'sk-…', type: 'password' },
  { key: 'slackWebhookUrl', label: 'Slack Webhook URL', placeholder: 'https://hooks.slack.com/services/…' },
];

const NOTIF_OPTIONS = [
  { key: 'emailOnEnd', label: 'Email summary when meeting ends' },
  { key: 'slackOnEnd', label: 'Send Slack message when meeting ends' },
  { key: 'emailWeekly', label: 'Weekly digest email' },
  { key: 'insightAlerts', label: 'Alert on critical action items' },
];

const TIMEZONES = ['UTC', 'America/New_York', 'America/Chicago', 'America/Los_Angeles', 'Europe/London', 'Europe/Paris', 'Asia/Kolkata', 'Asia/Tokyo', 'Australia/Sydney'];
const ACCENTS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4'];

export function Settings() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const [activeTab, setActiveTab] = useState<SettingsTab>('appearance');
  const [saved, setSaved] = useState(false);
  const [displayName, setDisplayName] = useState(() => localStorage.getItem('rt-mip-display-name') || '');
  const [timezone, setTimezone] = useState(() => localStorage.getItem('rt-mip-timezone') || 'UTC');
  const [integrations, setIntegrations] = useState<Record<string, string>>(() => JSON.parse(localStorage.getItem('rt-mip-integrations') || '{}'));
  const [notifications, setNotifications] = useState<Record<string, boolean>>(() => JSON.parse(localStorage.getItem('rt-mip-notifications') || '{}'));
  const [accentColor, setAccentColor] = useState(() => localStorage.getItem('rt-mip-accent') || '#3b82f6');

  useEffect(() => {
    if (!loading && !user) navigate('/login');
  }, [user, loading, navigate]);

  const handleSave = () => {
    localStorage.setItem('rt-mip-display-name', displayName);
    localStorage.setItem('rt-mip-timezone', timezone);
    localStorage.setItem('rt-mip-integrations', JSON.stringify(integrations));
    localStorage.setItem('rt-mip-notifications', JSON.stringify(notifications));
    localStorage.setItem('rt-mip-accent', accentColor);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const sidebarTabs: { id: SettingsTab; label: string; icon: typeof User }[] = [
    { id: 'general', label: 'General', icon: User },
    { id: 'integrations', label: 'Integrations', icon: Link2 },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: 'Appearance', icon: Palette },
  ];

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" /></div>;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Dark left sidebar */}
      <nav className="w-52 bg-[#1e2d4d] flex flex-col min-h-screen">
        <div className="flex items-center space-x-2 px-4 py-4 border-b border-white/10">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">M</span>
          </div>
          <span className="text-white font-semibold text-sm">MeetInsight</span>
        </div>
        <div className="flex-1 px-2 py-4 space-y-0.5">
          {[
            { label: 'Dashboard', path: '/dashboard', icon: '⊞' },
            { label: 'Meetings', path: '/dashboard', icon: '📋' },
            { label: 'Insights', path: '/dashboard', icon: '📊' },
            { label: 'Teams', path: '/dashboard', icon: '👥' },
            { label: 'Settings', path: '/settings', icon: '⚙' },
          ].map((item) => (
            <button key={item.label} onClick={() => navigate(item.path)}
              className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm transition-all ${item.path === '/settings' ? 'bg-blue-600 text-white' : 'text-blue-200 hover:bg-white/10'}`}>
              <span className="w-4 text-center">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
        <div className="px-2 pb-4 space-y-0.5">
          {[
            { label: 'Help & Support', icon: '?' },
            { label: 'Account', icon: '👤' },
          ].map((item) => (
            <button key={item.label} className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm text-blue-200 hover:bg-white/10 transition-all">
              <span className="w-4 text-center">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 h-14 flex items-center justify-between px-6">
          <div className="flex items-center space-x-3">
            <SettingsIcon className="w-5 h-5 text-gray-600" />
            <div>
              <h1 className="text-base font-bold text-gray-900 leading-none">Settings</h1>
              <p className="text-xs text-gray-400">Manage your account preferences and application experience.</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
              <span className="text-blue-700 text-xs font-semibold">{user?.email?.[0]?.toUpperCase()}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6">
          <div className="flex gap-5 max-w-4xl">
            {/* Tab sidebar */}
            <div className="w-44 bg-white rounded-xl border border-gray-200 p-2 space-y-0.5 h-fit shadow-sm">
              {sidebarTabs.map(({ id, label, icon: Icon }) => (
                <button key={id} onClick={() => setActiveTab(id)}
                  className={`w-full flex items-center space-x-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === id ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}>
                  <Icon className={`w-4 h-4 ${activeTab === id ? 'text-blue-600' : 'text-gray-400'}`} />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {/* Panel */}
            <div className="flex-1 bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
              {activeTab === 'general' && (
                <div className="space-y-5">
                  <h2 className="text-base font-semibold text-gray-900">General Settings</h2>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Display Name</label>
                    <input type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder={user?.email || ''} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
                    <input type="email" value={user?.email || ''} disabled className="w-full px-3 py-2.5 border border-gray-100 bg-gray-50 rounded-lg text-sm text-gray-400 cursor-not-allowed" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5"><Globe className="w-4 h-4 inline mr-1 text-gray-400" />Timezone</label>
                    <select value={timezone} onChange={(e) => setTimezone(e.target.value)} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none">
                      {TIMEZONES.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
                    </select>
                  </div>
                </div>
              )}

              {activeTab === 'integrations' && (
                <div className="space-y-5">
                  <h2 className="text-base font-semibold text-gray-900">Integrations</h2>
                  <p className="text-sm text-gray-500">API keys are stored locally on your device.</p>
                  {INTEGRATION_FIELDS.map((f) => (
                    <div key={f.key}>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">{f.label}</label>
                      <div className="flex gap-2">
                        <input type={f.type || 'text'} value={integrations[f.key] || ''} onChange={(e) => setIntegrations((prev) => ({ ...prev, [f.key]: e.target.value }))} placeholder={f.placeholder} className="flex-1 px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none font-mono" />
                        <button className="px-3 py-2.5 border border-gray-200 text-sm text-gray-600 rounded-lg hover:bg-gray-50 whitespace-nowrap">Test</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="space-y-4">
                  <h2 className="text-base font-semibold text-gray-900">Notifications</h2>
                  {NOTIF_OPTIONS.map((opt) => (
                    <label key={opt.key} className="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-gray-50 cursor-pointer">
                      <p className="text-sm font-medium text-gray-900">{opt.label}</p>
                      <div onClick={() => setNotifications((prev) => ({ ...prev, [opt.key]: !prev[opt.key] }))}
                        className={`relative w-11 h-6 rounded-full cursor-pointer transition-colors ${notifications[opt.key] ? 'bg-blue-600' : 'bg-gray-200'}`}>
                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${notifications[opt.key] ? 'translate-x-6' : 'translate-x-1'}`} />
                      </div>
                    </label>
                  ))}
                </div>
              )}

              {activeTab === 'appearance' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-base font-semibold text-gray-900 mb-4">Theme</h2>
                    <div className="flex items-center justify-between p-4 border border-gray-100 rounded-xl">
                      <div className="flex items-center space-x-3">
                        {isDark ? <Moon className="w-5 h-5 text-indigo-500" /> : <Sun className="w-5 h-5 text-amber-500" />}
                        <span className="text-sm font-medium text-gray-900">Dark Mode</span>
                      </div>
                      <button onClick={toggleTheme}
                        className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${isDark ? 'bg-blue-600' : 'bg-gray-200'}`}>
                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${isDark ? 'translate-x-7' : 'translate-x-1'}`} />
                      </button>
                    </div>
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-gray-900 mb-1">Accent Color</h2>
                    <p className="text-xs text-gray-400 mb-3">Choose or a color to set as your accent color for MeetInsight.</p>
                    <div className="flex items-center space-x-3">
                      {ACCENTS.map((color) => (
                        <button key={color} onClick={() => setAccentColor(color)}
                          className={`w-9 h-9 rounded-full border-2 transition-all flex items-center justify-center ${accentColor === color ? 'border-gray-900 scale-110' : 'border-transparent'}`}
                          style={{ backgroundColor: color }}>
                          {accentColor === color && <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-xl flex items-start space-x-2">
                    <span className="text-blue-600 text-sm">💡</span>
                    <p className="text-xs text-blue-700">Tip: Choosing a different accent color helps personalize your MeetInsight dashboard experience.</p>
                  </div>
                </div>
              )}

              {/* Save / Reset footer */}
              <div className="flex items-center justify-end space-x-3 mt-8 pt-5 border-t border-gray-100">
                <button onClick={() => { setDisplayName(''); setIntegrations({}); setNotifications({}); setTimezone('UTC'); setAccentColor('#3b82f6'); }}
                  className="text-sm text-gray-500 hover:text-gray-800 transition-colors">Reset to defaults</button>
                <button onClick={handleSave}
                  className={`flex items-center space-x-2 px-5 py-2 rounded-lg font-medium text-sm transition-all ${saved ? 'bg-green-600 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}>
                  {saved ? <><CheckCircle className="w-4 h-4" /><span>Saved!</span></> : <><Save className="w-4 h-4" /><span>Save Changes</span></>}
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
