import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SideNav } from '../components/SideNav';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Plus, Clock, Users, Calendar, LogOut, Bell } from 'lucide-react';

interface Meeting {
  id: string;
  title: string;
  status: 'live' | 'ended' | 'scheduled';
  duration: number;
  participant_count: number;
  created_at: string;
}

export function Dashboard() {
  const navigate = useNavigate();
  const { user, loading, signOut } = useAuth();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loadingMeetings, setLoadingMeetings] = useState(true);

  useEffect(() => {
    if (!loading && !user) navigate('/login');
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) loadMeetings();
  }, [user]);

  const loadMeetings = async () => {
    try {
      const { data, error } = await supabase
        .from('meetings')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(9);
      if (error) throw error;
      setMeetings(data || []);
    } catch (err) {
      console.error('Error loading meetings:', err);
    } finally {
      setLoadingMeetings(false);
    }
  };

  const createNewMeeting = async () => {
    try {
      const { data, error } = await supabase
        .from('meetings')
        .insert({
          title: `Meeting ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`,
          user_id: user?.id,
          status: 'live',
        })
        .select()
        .single();
      if (error) throw error;
      if (data) navigate(`/meeting/${data.id}`);
    } catch (err) {
      console.error('Error creating meeting:', err);
    }
  };

  const formatDuration = (seconds: number) => {
    const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${h}:${m}m`;
  };

  const activeMeetings = meetings.filter((m) => m.status === 'live').length;
  const totalMeetings = meetings.length;
  const avgParticipants = meetings.length > 0
    ? Math.round(meetings.reduce((acc, m) => acc + (m.participant_count || 0), 0) / meetings.length)
    : 0;

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" /></div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <SideNav />

      <div className="flex-1 flex flex-col">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 h-14 flex items-center justify-between px-6">
          <span className="text-sm text-gray-500">{user?.email}</span>
          <div className="flex items-center space-x-3">
            <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors">
              <Bell className="w-4 h-4 text-gray-500" />
            </button>
            <button
              onClick={async () => { await signOut(); navigate('/login'); }}
              className="flex items-center space-x-1.5 px-3 py-1.5 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-8">
          {/* Title + New Meeting */}
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <button
              onClick={createNewMeeting}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
            >
              <Plus className="w-4 h-4" />
              <span>New Meeting</span>
            </button>
          </div>

          {/* Stat cards */}
          <div className="grid grid-cols-3 gap-5 mb-8">
            {[
              { label: 'Active Meetings:', value: activeMeetings },
              { label: 'Total Meetings:', value: totalMeetings },
              { label: 'Avg Participants:', value: avgParticipants },
            ].map(({ label, value }) => (
              <div key={label} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
                <p className="text-sm text-gray-500 mb-1">{label}</p>
                <p className="text-4xl font-bold text-gray-900">{value}</p>
              </div>
            ))}
          </div>

          {/* Meetings grid */}
          {loadingMeetings ? (
            <div className="text-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto" /></div>
          ) : meetings.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
              <p className="text-gray-500 mb-4">No meetings yet.</p>
              <button onClick={createNewMeeting} className="inline-flex items-center space-x-2 px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm">
                <Plus className="w-4 h-4" /><span>Create Meeting</span>
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {meetings.map((meeting) => (
                <div
                  key={meeting.id}
                  className="bg-white border border-gray-200 rounded-xl p-5 hover:border-blue-300 hover:shadow-sm transition-all group"
                >
                  {/* Title + status */}
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold text-gray-900 text-sm leading-snug flex-1 mr-2 group-hover:text-blue-600 transition-colors">{meeting.title}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${
                      meeting.status === 'live' ? 'bg-green-100 text-green-700' :
                      meeting.status === 'scheduled' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-500'
                    }`}>
                      {meeting.status}
                    </span>
                  </div>

                  {/* Meta info */}
                  <div className="space-y-1.5 mb-4">
                    <div className="flex items-center space-x-2 text-xs text-gray-500">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{formatDuration(meeting.duration)}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-xs text-gray-500">
                      <Users className="w-3.5 h-3.5" />
                      <span>Participants</span>
                    </div>
                    <div className="flex items-center space-x-2 text-xs text-gray-500">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{new Date(meeting.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => navigate(`/meeting/${meeting.id}`)}
                    className="w-full py-2 border border-gray-200 rounded-lg text-xs text-gray-700 hover:bg-gray-50 transition-colors font-medium"
                  >
                    View Details
                  </button>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
