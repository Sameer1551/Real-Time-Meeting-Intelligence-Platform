import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SideNav } from '../components/SideNav';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Search, ChevronDown, Eye, Download, Trash2, Bell, ChevronLeft, ChevronRight as ChevronRightIcon } from 'lucide-react';

interface Meeting {
  id: string;
  title: string;
  status: 'live' | 'ended' | 'scheduled';
  duration: number;
  participant_count: number;
  created_at: string;
}

const PAGE_SIZE = 5;

export function Archive() {
  const navigate = useNavigate();
  const { user, loading, signOut } = useAuth();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loadingMeetings, setLoadingMeetings] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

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
        .neq('status', 'live')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setMeetings(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMeetings(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this meeting?')) return;
    setDeletingId(id);
    try {
      await supabase.from('meetings').delete().eq('id', id);
      setMeetings((prev) => prev.filter((m) => m.id !== id));
      setSelectedIds((prev) => { prev.delete(id); return new Set(prev); });
    } catch (err) {
      console.error(err);
    } finally {
      setDeletingId(null);
    }
  };

  const handleExport = (meeting: Meeting) => {
    const text = `Meeting Summary\n===============\nTitle: ${meeting.title}\nDate: ${new Date(meeting.created_at).toLocaleString()}\nDuration: ${formatDuration(meeting.duration)}\nParticipants: ${meeting.participant_count}\nStatus: ${meeting.status}\n`;
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    const a = document.createElement('a'); a.href = url; a.download = `summary-${meeting.id}.txt`; a.click();
    URL.revokeObjectURL(url);
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelectedIds(next);
  };

  const formatDuration = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  const filtered = meetings.filter((m) => {
    const matchSearch = !searchQuery || m.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === 'All Statuses' || m.status === statusFilter.toLowerCase();
    const createdAt = new Date(m.created_at);
    const matchFrom = !dateFrom || createdAt >= new Date(dateFrom);
    const matchTo = !dateTo || createdAt <= new Date(dateTo + 'T23:59:59');
    return matchSearch && matchStatus && matchFrom && matchTo;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const allSelected = paged.length > 0 && paged.every((m) => selectedIds.has(m.id));

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" /></div>;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <SideNav />
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 h-14 flex items-center justify-between px-6">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" /></svg>
            </div>
            <div>
              <h1 className="text-base font-bold text-gray-900 leading-none">Archive</h1>
              <p className="text-xs text-gray-500">Manage your past meeting recordings and insights.</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">{user?.email?.[0]?.toUpperCase()}</span>
            </div>
            <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100">
              <Bell className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-6">
          {/* Filters */}
          <div className="flex flex-wrap gap-3 mb-5 items-center">
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by meeting title..."
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                className="pl-3 pr-8 py-2 border border-gray-200 rounded-lg text-sm appearance-none bg-white focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option>All Statuses</option>
                <option>Ended</option>
                <option>Scheduled</option>
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
            </div>
            <div className="flex items-center space-x-2">
              <div className="relative">
                <input type="date" value={dateFrom} onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
                  className="pl-8 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" placeholder="From" />
                <svg className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" strokeWidth="2" /><line x1="16" y1="2" x2="16" y2="6" strokeWidth="2" /><line x1="8" y1="2" x2="8" y2="6" strokeWidth="2" /><line x1="3" y1="10" x2="21" y2="10" strokeWidth="2" /></svg>
              </div>
              <div className="relative">
                <input type="date" value={dateTo} onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
                  className="pl-8 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" placeholder="To" />
                <svg className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" strokeWidth="2" /><line x1="16" y1="2" x2="16" y2="6" strokeWidth="2" /><line x1="8" y1="2" x2="8" y2="6" strokeWidth="2" /><line x1="3" y1="10" x2="21" y2="10" strokeWidth="2" /></svg>
              </div>
            </div>
            {(searchQuery || statusFilter !== 'All Statuses' || dateFrom || dateTo) && (
              <button onClick={() => { setSearchQuery(''); setStatusFilter('All Statuses'); setDateFrom(''); setDateTo(''); setPage(1); }}
                className="px-3 py-2 text-sm text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                Clear Filters
              </button>
            )}
          </div>

          {/* Table */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            {loadingMeetings ? (
              <div className="py-20 text-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto" /></div>
            ) : (
              <>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      <th className="w-10 px-4 py-3">
                        <input type="checkbox" className="w-4 h-4 rounded" checked={allSelected}
                          onChange={() => setSelectedIds(allSelected ? new Set() : new Set(paged.map(m => m.id)))} />
                      </th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">Title</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">Duration</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">Participants</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-600">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paged.length === 0 ? (
                      <tr><td colSpan={7} className="text-center py-14 text-gray-400">No meetings found</td></tr>
                    ) : paged.map((meeting) => (
                      <tr key={meeting.id} className={`border-b border-gray-50 hover:bg-blue-50/20 transition-colors ${selectedIds.has(meeting.id) ? 'bg-blue-50/30' : ''}`}>
                        <td className="px-4 py-3.5">
                          <input type="checkbox" className="w-4 h-4 rounded accent-blue-600" checked={selectedIds.has(meeting.id)}
                            onChange={() => toggleSelect(meeting.id)} />
                        </td>
                        <td className="px-4 py-3.5 font-medium text-gray-900">{meeting.title}</td>
                        <td className="px-4 py-3.5 text-gray-600">{new Date(meeting.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</td>
                        <td className="px-4 py-3.5 text-gray-600">{formatDuration(meeting.duration)}</td>
                        <td className="px-4 py-3.5 text-gray-600">{meeting.participant_count} Participants</td>
                        <td className="px-4 py-3.5">
                          <span className="px-2.5 py-1 bg-gray-100 text-gray-600 text-xs rounded-md font-medium capitalize">{meeting.status}</span>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center space-x-2">
                            <button onClick={() => navigate(`/archive/${meeting.id}`)} className="p-1.5 text-gray-400 hover:text-blue-600 rounded transition-colors"><Eye className="w-4 h-4" /></button>
                            <button onClick={() => handleExport(meeting)} className="p-1.5 text-gray-400 hover:text-green-600 rounded transition-colors"><Download className="w-4 h-4" /></button>
                            <button onClick={() => handleDelete(meeting.id)} disabled={deletingId === meeting.id} className="p-1.5 text-gray-400 hover:text-red-600 rounded transition-colors disabled:opacity-40"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Footer */}
                <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-500">
                      Showing {filtered.length === 0 ? '0' : `${(page - 1) * PAGE_SIZE + 1}-${Math.min(page * PAGE_SIZE, filtered.length)}`} of {filtered.length} meetings
                    </span>
                    {selectedIds.size > 0 && (
                      <span className="flex items-center space-x-2">
                        <span className="text-sm text-blue-600 font-medium">{selectedIds.size} selected</span>
                        <button onClick={async () => { for (const id of selectedIds) await handleDelete(id); }}
                          className="px-3 py-1 bg-red-600 text-white text-xs rounded-lg hover:bg-red-700 font-medium transition-colors">
                          Delete Selected
                        </button>
                      </span>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                      className="w-7 h-7 flex items-center justify-center border border-gray-200 rounded text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed">
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-7 h-7 flex items-center justify-center bg-blue-600 text-white text-xs rounded font-medium">{page}</span>
                    <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                      className="w-7 h-7 flex items-center justify-center border border-gray-200 rounded text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed">
                      <ChevronRightIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
