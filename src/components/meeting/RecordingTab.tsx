import { useEffect, useState, useRef } from 'react';
import { supabase } from '../../lib/supabase';
import { Play, Pause, Volume2, VolumeX, Download, Maximize, SkipBack, SkipForward } from 'lucide-react';

interface Recording {
  id: string;
  url: string;
  duration: number;
  file_size: number;
  created_at: string;
}

interface Marker {
  type: 'speaker_change' | 'action_item' | 'sentiment_pivot';
  timestamp: number;
  label: string;
}

interface RecordingTabProps {
  meetingId: string;
}

export function RecordingTab({ meetingId }: RecordingTabProps) {
  const [recording, setRecording] = useState<Recording | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [markers, setMarkers] = useState<Marker[]>([]);
  const [showTranscriptSync, setShowTranscriptSync] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    loadRecording();
    loadMarkers();
  }, [meetingId]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleDurationChange = () => setDuration(audio.duration);
    const handleEnded = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('durationchange', handleDurationChange);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('durationchange', handleDurationChange);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  const loadRecording = async () => {
    try {
      const { data, error } = await supabase
        .from('recordings')
        .select('*')
        .eq('meeting_id', meetingId)
        .maybeSingle();

      if (error) throw error;
      setRecording(data);
    } catch (error) {
      console.error('Error loading recording:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMarkers = async () => {
    try {
      const [actionItems, sentimentData] = await Promise.all([
        supabase
          .from('action_items')
          .select('timestamp, content')
          .eq('meeting_id', meetingId),
        supabase
          .from('sentiment_data')
          .select('timestamp, sentiment')
          .eq('meeting_id', meetingId)
          .order('timestamp'),
      ]);

      const markersList: Marker[] = [];

      if (actionItems.data) {
        actionItems.data.forEach((item) => {
          markersList.push({
            type: 'action_item',
            timestamp: item.timestamp,
            label: 'Action Item',
          });
        });
      }

      if (sentimentData.data) {
        let previousSentiment = '';
        sentimentData.data.forEach((data) => {
          if (previousSentiment && previousSentiment !== data.sentiment) {
            markersList.push({
              type: 'sentiment_pivot',
              timestamp: data.timestamp,
              label: `Sentiment: ${data.sentiment}`,
            });
          }
          previousSentiment = data.sentiment;
        });
      }

      setMarkers(markersList.sort((a, b) => a.timestamp - b.timestamp));
    } catch (error) {
      console.error('Error loading markers:', error);
    }
  };

  const togglePlayPause = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    audioRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (newVolume: number) => {
    if (!audioRef.current) return;
    audioRef.current.volume = newVolume;
    setVolume(newVolume);
  };

  const handleSeek = (newTime: number) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const skipForward = () => {
    handleSeek(Math.min(currentTime + 10, duration));
  };

  const skipBackward = () => {
    handleSeek(Math.max(currentTime - 10, 0));
  };

  const jumpToMarker = (timestamp: number) => {
    handleSeek(timestamp);
  };

  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getMarkerColor = (type: string) => {
    switch (type) {
      case 'speaker_change':
        return 'bg-blue-500';
      case 'action_item':
        return 'bg-orange-500';
      case 'sentiment_pivot':
        return 'bg-purple-500';
      default:
        return 'bg-gray-500';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
      </div>
    );
  }

  if (!recording) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Play className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No recording available</h3>
        <p className="text-gray-600">Start capturing to create a recording of this meeting</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-8">
        <audio ref={audioRef} src={recording.url} />

        <div className="space-y-6">
          <div className="relative">
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-sm text-gray-400">{formatTime(currentTime)}</span>
              <div className="flex-1 h-2 bg-gray-700 rounded-full relative cursor-pointer">
                <div
                  className="absolute h-full bg-blue-600 rounded-full"
                  style={{ width: `${(currentTime / duration) * 100}%` }}
                />
                <input
                  type="range"
                  min="0"
                  max={duration || 0}
                  value={currentTime}
                  onChange={(e) => handleSeek(Number(e.target.value))}
                  className="absolute w-full h-full opacity-0 cursor-pointer"
                />

                {markers.map((marker, index) => (
                  <button
                    key={index}
                    onClick={() => jumpToMarker(marker.timestamp)}
                    className={`absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full ${getMarkerColor(
                      marker.type
                    )} hover:scale-150 transition-transform`}
                    style={{ left: `${(marker.timestamp / duration) * 100}%` }}
                    title={marker.label}
                  />
                ))}
              </div>
              <span className="text-sm text-gray-400">{formatTime(duration)}</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={skipBackward}
                className="p-2 hover:bg-gray-700 rounded-full transition-colors"
              >
                <SkipBack className="w-5 h-5 text-white" />
              </button>

              <button
                onClick={togglePlayPause}
                className="w-14 h-14 bg-blue-600 hover:bg-blue-700 rounded-full flex items-center justify-center transition-colors"
              >
                {isPlaying ? (
                  <Pause className="w-6 h-6 text-white" />
                ) : (
                  <Play className="w-6 h-6 text-white ml-1" />
                )}
              </button>

              <button
                onClick={skipForward}
                className="p-2 hover:bg-gray-700 rounded-full transition-colors"
              >
                <SkipForward className="w-5 h-5 text-white" />
              </button>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <button onClick={toggleMute} className="p-2 hover:bg-gray-700 rounded-full transition-colors">
                  {isMuted ? (
                    <VolumeX className="w-5 h-5 text-white" />
                  ) : (
                    <Volume2 className="w-5 h-5 text-white" />
                  )}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={volume}
                  onChange={(e) => handleVolumeChange(Number(e.target.value))}
                  className="w-24"
                />
              </div>

              <a
                href={recording.url}
                download
                className="p-2 hover:bg-gray-700 rounded-full transition-colors"
              >
                <Download className="w-5 h-5 text-white" />
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-3">Recording Info</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Duration</span>
              <span className="font-medium text-gray-900">{formatTime(recording.duration)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">File Size</span>
              <span className="font-medium text-gray-900">{formatFileSize(recording.file_size)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Created</span>
              <span className="font-medium text-gray-900">
                {new Date(recording.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-3">Timeline Markers ({markers.length})</h3>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {markers.length === 0 ? (
              <p className="text-sm text-gray-500">No markers available</p>
            ) : (
              markers.slice(0, 5).map((marker, index) => (
                <button
                  key={index}
                  onClick={() => jumpToMarker(marker.timestamp)}
                  className="w-full flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg transition-colors text-left"
                >
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${getMarkerColor(marker.type)}`} />
                    <span className="text-sm text-gray-900">{marker.label}</span>
                  </div>
                  <span className="text-xs text-gray-500">{formatTime(marker.timestamp)}</span>
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900">Transcript Sync</h3>
          <button
            onClick={() => setShowTranscriptSync(!showTranscriptSync)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              showTranscriptSync
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {showTranscriptSync ? 'Hide' : 'Show'} Transcript
          </button>
        </div>

        {showTranscriptSync && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">
              Transcript will appear here synchronized with the audio playback at{' '}
              <span className="font-medium text-gray-900">{formatTime(currentTime)}</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
