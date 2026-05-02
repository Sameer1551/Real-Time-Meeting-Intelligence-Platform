import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Header } from '../components/Header';
import { SideNav } from '../components/SideNav';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import {
  ArrowLeft,
  Download,
  Calendar,
  Clock,
  Users,
  CheckCircle2,
  Circle,
  TrendingUp,
  TrendingDown,
  Minus,
  User,
  FileText,
} from 'lucide-react';

interface Meeting {
  id: string;
  title: string;
  status: string;
  duration: number;
  participant_count: number;
  created_at: string;
}

interface Transcript {
  id: string;
  speaker_name: string;
  speaker_id: number;
  content: string;
  timestamp: number;
}

interface ActionItem {
  id: string;
  content: string;
  assignee: string | null;
  completed: boolean;
}

interface Keyword {
  id: string;
  word: string;
  count: number;
}

interface SpeakerStat {
  speaker_id: number;
  speaker_name: string;
  word_count: number;
  turn_count: number;
  avg_sentiment: string;
}

const SPEAKER_COLORS = [
  'bg-blue-100 text-blue-700',
  'bg-green-100 text-green-700',
  'bg-purple-100 text-purple-700',
  'bg-orange-100 text-orange-700',
  'bg-cyan-100 text-cyan-700',
  'bg-pink-100 text-pink-700',
];

export function ArchiveSummary() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [transcripts, setTranscripts] = useState<Transcript[]>([]);
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [keywords, setKeywords] = useState<Keyword[]>([]);
  const [speakerStats, setSpeakerStats] = useState<SpeakerStat[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [activeTab, setActiveTab] = useState<'transcript' | 'insights'>('transcript');

  useEffect(() => {
    if (!loading && !user) navigate('/login');
  }, [user, loading, navigate]);

  useEffect(() => {
    if (id && user) loadAll();
  }, [id, user]);

  const loadAll = async () => {
    if (!id) return;
    try {
      const [meetingRes, txRes, aiRes, kwRes, ssRes] = await Promise.all([
        supabase.from('meetings').select('*').eq('id', id).maybeSingle(),
        supabase.from('transcripts').select('*').eq('meeting_id', id).order('timestamp'),
        supabase.from('action_items').select('*').eq('meeting_id', id).order('timestamp'),
        supabase.from('keywords').select('*').eq('meeting_id', id).order('count', { ascending: false }).limit(15),
        supabase.from('speaker_stats').select('*').eq('meeting_id', id),
      ]);

      if (meetingRes.error) throw meetingRes.error;
      if (!meetingRes.data) { navigate('/archive'); return; }

      setMeeting(meetingRes.data);
      setTranscripts(txRes.data || []);
      setActionItems(aiRes.data || []);
      setKeywords(kwRes.data || []);
      setSpeakerStats(ssRes.data || []);
    } catch (err) {
      console.error('Error loading summary:', err);
      navigate('/archive');
    } finally {
      setLoadingData(false);
    }
  };

  const fmt = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const exportSummary = () => {
    if (!meeting) return;
    const parts = [
      `MEETING SUMMARY`,
      `===============`,
      `Title: ${meeting.title}`,
      `Date: ${new Date(meeting.created_at).toLocaleString()}`,
      `Duration: ${Math.floor(meeting.duration / 60)} min`,
      `Participants: ${meeting.participant_count}`,
      ``,
      `ACTION ITEMS`,
      `------------`,
      ...actionItems.map((a, i) => `${i + 1}. [${a.completed ? 'x' : ' '}] ${a.content}${a.assignee ? ` (${a.assignee})` : ''}`),
      ``,
      `TOP KEYWORDS`,
      `------------`,
      keywords.map((k) => `${k.word} (${k.count})`).join(', '),
      ``,
      `TRANSCRIPT`,
      `----------`,
      ...transcripts.map((t) => `[${fmt(t.timestamp)}] ${t.speaker_name}: ${t.content}`),
    ];
    const blob = new Blob([parts.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `summary-${id}.txt`; a.click();
    URL.revokeObjectURL(url);
  };

  const getSentimentIcon = (s: string) => {
    if (s === 'positive') return <TrendingUp className="w-4 h-4 text-green-600" />;
    if (s === 'negative') return <TrendingDown className="w-4 h-4 text-red-600" />;
    return <Minus className="w-4 h-4 text-gray-500" />;
  };

  if (loading || loadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!meeting) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header showAuth />
      <div className="flex">
        <SideNav />
        <main className="flex-1 p-8">
          <div className="max-w-5xl mx-auto">
            {/* Back + title */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => navigate('/archive')}
                  className="flex items-center space-x-2 text-gray-500 hover:text-gray-900 transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span className="text-sm font-medium">Back to Archive</span>
                </button>
                <div className="w-px h-5 bg-gray-300" />
                <h1 className="text-2xl font-bold text-gray-900">{meeting.title}</h1>
              </div>
              <button
                onClick={exportSummary}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                <Download className="w-4 h-4" />
                <span>Export Summary</span>
              </button>
            </div>

            {/* Metadata cards */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              {[
                { icon: Calendar, label: 'Date', value: new Date(meeting.created_at).toLocaleDateString() },
                { icon: Clock, label: 'Duration', value: `${Math.floor(meeting.duration / 60)} min` },
                { icon: Users, label: 'Participants', value: String(meeting.participant_count) },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="bg-white rounded-xl border border-gray-100 p-5 flex items-center space-x-4 shadow-sm">
                  <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                    <Icon className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-0.5">{label}</p>
                    <p className="font-semibold text-gray-900">{value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
              <div className="flex border-b border-gray-100 p-1">
                {(['transcript', 'insights'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 py-2.5 rounded-lg text-sm font-medium capitalize transition-all ${
                      activeTab === tab ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {tab === 'transcript' ? (
                      <span className="flex items-center justify-center space-x-2"><FileText className="w-4 h-4" /><span>Transcript ({transcripts.length})</span></span>
                    ) : (
                      <span className="flex items-center justify-center space-x-2"><TrendingUp className="w-4 h-4" /><span>Insights</span></span>
                    )}
                  </button>
                ))}
              </div>

              <div className="p-6">
                {activeTab === 'transcript' && (
                  <>
                    {transcripts.length === 0 ? (
                      <div className="text-center py-12 text-gray-500">No transcript data available for this meeting.</div>
                    ) : (
                      <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                        {transcripts.map((t) => (
                          <div key={t.id} className="flex gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                            <div className="flex-shrink-0 text-center w-20">
                              <div className="text-xs text-gray-400 mb-1">{fmt(t.timestamp)}</div>
                              <div className={`px-2 py-0.5 rounded-full text-xs font-medium ${SPEAKER_COLORS[t.speaker_id % SPEAKER_COLORS.length]}`}>
                                {t.speaker_name}
                              </div>
                            </div>
                            <p className="flex-1 text-sm text-gray-800 leading-relaxed">{t.content}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}

                {activeTab === 'insights' && (
                  <div className="space-y-6">
                    {/* Action Items */}
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-3 flex items-center justify-between">
                        <span>Action Items</span>
                        <span className="text-sm text-gray-500 font-normal">{actionItems.filter(a => a.completed).length}/{actionItems.length} done</span>
                      </h3>
                      {actionItems.length === 0 ? (
                        <p className="text-sm text-gray-500 py-4 text-center">No action items detected.</p>
                      ) : (
                        <div className="space-y-2">
                          {actionItems.map((item) => (
                            <div key={item.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                              {item.completed ? <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" /> : <Circle className="w-5 h-5 text-gray-300 flex-shrink-0 mt-0.5" />}
                              <div>
                                <p className={`text-sm ${item.completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>{item.content}</p>
                                {item.assignee && <p className="text-xs text-gray-500 mt-0.5">Assigned to: {item.assignee}</p>}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Keywords */}
                    {keywords.length > 0 && (
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-3">Keywords</h3>
                        <div className="flex flex-wrap gap-2">
                          {keywords.map((kw) => (
                            <span key={kw.id} className="px-3 py-1 bg-blue-50 text-blue-700 text-sm rounded-full border border-blue-100">
                              {kw.word} <span className="text-blue-400 text-xs">×{kw.count}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Speaker Stats */}
                    {speakerStats.length > 0 && (
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-3">Speaker Statistics</h3>
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="border-b border-gray-200">
                                <th className="text-left pb-2 text-gray-600 font-medium">Speaker</th>
                                <th className="text-right pb-2 text-gray-600 font-medium">Words</th>
                                <th className="text-right pb-2 text-gray-600 font-medium">Turns</th>
                                <th className="text-right pb-2 text-gray-600 font-medium">Sentiment</th>
                              </tr>
                            </thead>
                            <tbody>
                              {speakerStats.map((s) => (
                                <tr key={s.speaker_id} className="border-b border-gray-50">
                                  <td className="py-2.5"><div className="flex items-center space-x-2"><User className="w-4 h-4 text-gray-400" /><span className="font-medium text-gray-900">{s.speaker_name}</span></div></td>
                                  <td className="py-2.5 text-right text-gray-700">{s.word_count}</td>
                                  <td className="py-2.5 text-right text-gray-700">{s.turn_count}</td>
                                  <td className="py-2.5 text-right">
                                    <div className="flex items-center justify-end space-x-1">
                                      {getSentimentIcon(s.avg_sentiment)}
                                      <span className="capitalize text-gray-700">{s.avg_sentiment}</span>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
