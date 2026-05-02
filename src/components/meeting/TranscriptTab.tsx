import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Search, Download, Filter, Clock, User } from 'lucide-react';

interface Transcript {
  id: string;
  speaker_name: string;
  speaker_id: number;
  content: string;
  timestamp: number;
  created_at: string;
}

interface TranscriptTabProps {
  meetingId: string;
}

const SPEAKER_COLORS = [
  'bg-blue-100 text-blue-700',
  'bg-green-100 text-green-700',
  'bg-purple-100 text-purple-700',
  'bg-orange-100 text-orange-700',
  'bg-cyan-100 text-cyan-700',
  'bg-pink-100 text-pink-700',
];

export function TranscriptTab({ meetingId }: TranscriptTabProps) {
  const [transcripts, setTranscripts] = useState<Transcript[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpeaker, setSelectedSpeaker] = useState<number | null>(null);

  useEffect(() => {
    loadTranscripts();
  }, [meetingId]);

  const loadTranscripts = async () => {
    try {
      const { data, error } = await supabase
        .from('transcripts')
        .select('*')
        .eq('meeting_id', meetingId)
        .order('timestamp', { ascending: true });

      if (error) throw error;
      setTranscripts(data || []);
    } catch (error) {
      console.error('Error loading transcripts:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTimestamp = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getSpeakerColor = (speakerId: number) => {
    return SPEAKER_COLORS[speakerId % SPEAKER_COLORS.length];
  };

  const handleExport = () => {
    const text = transcripts
      .map((t) => `[${formatTimestamp(t.timestamp)}] ${t.speaker_name}: ${t.content}`)
      .join('\n');

    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transcript-${meetingId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredTranscripts = transcripts.filter((t) => {
    const matchesSearch = searchQuery
      ? t.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.speaker_name.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    const matchesSpeaker = selectedSpeaker !== null ? t.speaker_id === selectedSpeaker : true;
    return matchesSearch && matchesSpeaker;
  });

  const uniqueSpeakers = Array.from(
    new Set(transcripts.map((t) => JSON.stringify({ id: t.speaker_id, name: t.speaker_name })))
  ).map((s) => JSON.parse(s));

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search transcript..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={selectedSpeaker ?? ''}
            onChange={(e) => setSelectedSpeaker(e.target.value ? Number(e.target.value) : null)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          >
            <option value="">All Speakers</option>
            {uniqueSpeakers.map((speaker) => (
              <option key={speaker.id} value={speaker.id}>
                {speaker.name}
              </option>
            ))}
          </select>
          <button
            onClick={handleExport}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {filteredTranscripts.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {transcripts.length === 0 ? 'No transcript yet' : 'No results found'}
          </h3>
          <p className="text-gray-600">
            {transcripts.length === 0
              ? 'Start capturing to see the live transcript'
              : 'Try adjusting your search or filters'}
          </p>
        </div>
      ) : (
        <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
          {filteredTranscripts.map((transcript) => (
            <div
              key={transcript.id}
              className="flex gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="flex-shrink-0 text-center">
                <div className="text-xs text-gray-500 mb-2 flex items-center">
                  <Clock className="w-3 h-3 mr-1" />
                  {formatTimestamp(transcript.timestamp)}
                </div>
                <div
                  className={`px-3 py-1 rounded-full text-xs font-medium ${getSpeakerColor(
                    transcript.speaker_id
                  )}`}
                >
                  <User className="w-3 h-3 inline mr-1" />
                  {transcript.speaker_name}
                </div>
              </div>
              <div className="flex-1">
                <p className="text-gray-900 leading-relaxed">{transcript.content}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {filteredTranscripts.length > 0 && (
        <div className="text-sm text-gray-600 text-center">
          Showing {filteredTranscripts.length} of {transcripts.length} transcript
          {transcripts.length !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  );
}
