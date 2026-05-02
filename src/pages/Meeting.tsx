import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { SideNav } from '../components/SideNav';
import { TranscriptTab } from '../components/meeting/TranscriptTab';
import { InsightsTab } from '../components/meeting/InsightsTab';
import { RecordingTab } from '../components/meeting/RecordingTab';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Mic, MicOff, Video, VideoOff, Bell } from 'lucide-react';

interface Meeting {
  id: string;
  title: string;
  status: 'live' | 'ended' | 'scheduled';
  duration: number;
  participant_count: number;
  created_at: string;
}

type TabType = 'transcript' | 'insights' | 'recording';

export function Meeting() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [loadingMeeting, setLoadingMeeting] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('transcript');
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate('/login');
  }, [user, loading, navigate]);

  useEffect(() => {
    if (id && user) loadMeeting();
  }, [id, user]);

  const loadMeeting = async () => {
    if (!id) return;
    try {
      const { data, error } = await supabase.from('meetings').select('*').eq('id', id).maybeSingle();
      if (error) throw error;
      if (!data) { navigate('/dashboard'); return; }
      setMeeting(data);
    } catch {
      navigate('/dashboard');
    } finally {
      setLoadingMeeting(false);
    }
  };

  const handleEndMeeting = async () => {
    if (!id) return;
    try {
      await supabase.from('meetings').update({ status: 'ended', ended_at: new Date().toISOString() }).eq('id', id);
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
    }
  };

  if (loading || loadingMeeting) {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" /></div>;
  }
  if (!meeting) return null;

  const initial = user?.email?.[0]?.toUpperCase() ?? 'J';
  const tabs: { id: TabType; label: string }[] = [
    { id: 'transcript', label: '[Transcript]' },
    { id: 'insights', label: '[Insights]' },
    { id: 'recording', label: '[Recording]' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <SideNav />

      <div className="flex-1 flex flex-col">
        {/* Blue meeting header bar */}
        <header className="bg-blue-600 h-12 flex items-center justify-between px-6">
          <div className="flex items-center space-x-2">
            <div className="w-7 h-7 bg-white/20 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">M</span>
            </div>
            <span className="text-white font-semibold text-sm">MeetInsight</span>
          </div>
          <div className="flex items-center space-x-3">
            <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors">
              <Bell className="w-4 h-4 text-white" />
            </button>
            <div className="w-8 h-8 bg-orange-400 rounded-full flex items-center justify-center">
              <span className="text-white font-semibold text-sm">{initial}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6">
          {/* Meeting title + Live status */}
          <div className="flex items-center space-x-3 mb-5">
            <h1 className="text-2xl font-bold text-gray-900">{meeting.title}</h1>
            {meeting.status === 'live' && (
              <span className="flex items-center space-x-1.5 px-3 py-1 bg-green-50 border border-green-200 rounded-full">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-green-700 text-xs font-semibold">Live</span>
              </span>
            )}
          </div>

          <div className="grid lg:grid-cols-3 gap-5 mb-5">
            {/* Video panel */}
            <div className="lg:col-span-2 bg-gray-800 rounded-xl overflow-hidden relative" style={{ aspectRatio: '16/9' }}>
              <div className="w-full h-full flex items-center justify-center">
                {isVideoOff ? (
                  <div className="text-center">
                    <VideoOff className="w-12 h-12 text-gray-500 mx-auto mb-2" />
                    <p className="text-gray-400 text-sm">Camera is off</p>
                  </div>
                ) : (
                  <div className="w-20 h-20 bg-blue-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-3xl font-bold">{initial}</span>
                  </div>
                )}
              </div>

              {/* Controls */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center space-x-3">
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${isMuted ? 'bg-red-600' : 'bg-white/20 hover:bg-white/30'}`}
                >
                  {isMuted ? <MicOff className="w-5 h-5 text-white" /> : <Mic className="w-5 h-5 text-white" />}
                </button>
                <button
                  onClick={() => setIsVideoOff(!isVideoOff)}
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${isVideoOff ? 'bg-red-600' : 'bg-white/20 hover:bg-white/30'}`}
                >
                  {isVideoOff ? <VideoOff className="w-5 h-5 text-white" /> : <Video className="w-5 h-5 text-white" />}
                </button>
                <button
                  onClick={() => setIsRecording(!isRecording)}
                  className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-colors flex items-center space-x-1.5 ${isRecording ? 'bg-red-600 text-white' : 'bg-white/20 text-white hover:bg-white/30'}`}
                >
                  {isRecording && <span className="w-2 h-2 bg-white rounded-full animate-pulse" />}
                  <span>{isRecording ? 'Recording' : 'Start-capture'}</span>
                </button>
              </div>
            </div>

            {/* Right panels */}
            <div className="space-y-4">
              {/* Participants */}
              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <h3 className="font-semibold text-gray-900 text-sm mb-3">Participants</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-xs font-semibold text-blue-700">{initial}</span>
                      </div>
                      <span className="text-sm text-gray-900">MeetInsight</span>
                    </div>
                    <button className="text-gray-400 hover:text-gray-600">⋯</button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                        <span className="text-xs font-semibold text-orange-700">{initial}</span>
                      </div>
                      <span className="text-sm text-gray-900">Jose Avatar</span>
                    </div>
                    <button className="text-gray-400 hover:text-gray-600">👤</button>
                  </div>
                </div>
              </div>

              {/* Meeting Info */}
              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <h3 className="font-semibold text-gray-900 text-sm mb-3">Meeting Info</h3>
                <div className="space-y-2 text-xs">
                  {[
                    { label: 'Duration', value: `${String(Math.floor(meeting.duration / 3600)).padStart(2, '0')}:${String(Math.floor((meeting.duration % 3600) / 60)).padStart(2, '0')}:${String(meeting.duration % 60).padStart(2, '0')}` },
                    { label: 'Started time', value: new Date(meeting.created_at).toLocaleString() },
                    { label: 'Status', value: meeting.status.charAt(0).toUpperCase() + meeting.status.slice(1) },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex justify-between">
                      <span className="text-gray-500">{label}</span>
                      <span className="text-gray-900 font-medium text-right max-w-[60%] break-words">{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {meeting.status === 'live' && (
                <button
                  onClick={handleEndMeeting}
                  className="w-full py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold text-sm"
                >
                  End Meeting
                </button>
              )}
            </div>
          </div>

          {/* Tabbed panel */}
          <div className="bg-white rounded-xl border border-gray-200">
            <div className="border-b border-gray-100 flex space-x-1 px-2 pt-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all ${
                    activeTab === tab.id
                      ? 'text-blue-700 border-b-2 border-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="p-5">
              {activeTab === 'transcript' && <TranscriptTab meetingId={id!} />}
              {activeTab === 'insights' && <InsightsTab meetingId={id!} />}
              {activeTab === 'recording' && <RecordingTab meetingId={id!} />}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
