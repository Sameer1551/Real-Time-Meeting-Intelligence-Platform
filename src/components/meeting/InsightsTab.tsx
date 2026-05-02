import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { CheckCircle2, Circle, Download, TrendingUp, TrendingDown, Minus, User } from 'lucide-react';

interface ActionItem {
  id: string;
  content: string;
  assignee: string | null;
  completed: boolean;
  timestamp: number;
}

interface Keyword {
  id: string;
  word: string;
  count: number;
}

interface SentimentData {
  timestamp: number;
  sentiment: string;
  score: number;
}

interface SpeakerStat {
  speaker_name: string;
  speaker_id: number;
  word_count: number;
  turn_count: number;
  avg_sentiment: string;
}

interface InsightsTabProps {
  meetingId: string;
}

export function InsightsTab({ meetingId }: InsightsTabProps) {
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [keywords, setKeywords] = useState<Keyword[]>([]);
  const [sentimentData, setSentimentData] = useState<SentimentData[]>([]);
  const [speakerStats, setSpeakerStats] = useState<SpeakerStat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInsights();
  }, [meetingId]);

  const loadInsights = async () => {
    try {
      const [actionItemsRes, keywordsRes, sentimentRes, speakerStatsRes] = await Promise.all([
        supabase.from('action_items').select('*').eq('meeting_id', meetingId).order('timestamp'),
        supabase.from('keywords').select('*').eq('meeting_id', meetingId).order('count', { ascending: false }).limit(10),
        supabase.from('sentiment_data').select('*').eq('meeting_id', meetingId).order('timestamp'),
        supabase.from('speaker_stats').select('*').eq('meeting_id', meetingId),
      ]);

      if (actionItemsRes.error) throw actionItemsRes.error;
      if (keywordsRes.error) throw keywordsRes.error;
      if (sentimentRes.error) throw sentimentRes.error;
      if (speakerStatsRes.error) throw speakerStatsRes.error;

      setActionItems(actionItemsRes.data || []);
      setKeywords(keywordsRes.data || []);
      setSentimentData(sentimentRes.data || []);
      setSpeakerStats(speakerStatsRes.data || []);
    } catch (error) {
      console.error('Error loading insights:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleActionItem = async (itemId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('action_items')
        .update({ completed: !currentStatus })
        .eq('id', itemId);

      if (error) throw error;

      setActionItems(
        actionItems.map((item) =>
          item.id === itemId ? { ...item, completed: !currentStatus } : item
        )
      );
    } catch (error) {
      console.error('Error updating action item:', error);
    }
  };

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment.toLowerCase()) {
      case 'positive':
        return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'negative':
        return <TrendingDown className="w-4 h-4 text-red-600" />;
      default:
        return <Minus className="w-4 h-4 text-gray-600" />;
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment.toLowerCase()) {
      case 'positive':
        return 'text-green-700';
      case 'negative':
        return 'text-red-700';
      default:
        return 'text-gray-700';
    }
  };

  const exportSummary = () => {
    const summary = `
MEETING INSIGHTS SUMMARY

Action Items (${actionItems.length}):
${actionItems.map((item, i) => `${i + 1}. [${item.completed ? 'x' : ' '}] ${item.content}${item.assignee ? ` (${item.assignee})` : ''}`).join('\n')}

Top Keywords:
${keywords.map((k, i) => `${i + 1}. ${k.word} (${k.count} mentions)`).join('\n')}

Speaker Statistics:
${speakerStats.map((s) => `- ${s.speaker_name}: ${s.word_count} words, ${s.turn_count} turns, ${s.avg_sentiment} sentiment`).join('\n')}
    `.trim();

    const blob = new Blob([summary], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `insights-${meetingId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const averageSentiment = sentimentData.length > 0
    ? sentimentData.reduce((acc, curr) => acc + curr.score, 0) / sentimentData.length
    : 50;

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-900">Meeting Insights</h2>
        <button
          onClick={exportSummary}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>Export Summary</span>
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center justify-between">
            <span>Action Items</span>
            <span className="text-sm text-gray-500">
              {actionItems.filter((a) => a.completed).length}/{actionItems.length}
            </span>
          </h3>

          {actionItems.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No action items detected yet</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {actionItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <button
                    onClick={() => toggleActionItem(item.id, item.completed)}
                    className="flex-shrink-0 mt-0.5"
                  >
                    {item.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                    ) : (
                      <Circle className="w-5 h-5 text-gray-400" />
                    )}
                  </button>
                  <div className="flex-1">
                    <p
                      className={`text-sm ${
                        item.completed ? 'line-through text-gray-500' : 'text-gray-900'
                      }`}
                    >
                      {item.content}
                    </p>
                    {item.assignee && (
                      <p className="text-xs text-gray-500 mt-1">Assigned to: {item.assignee}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Overall Sentiment</h3>

          {sentimentData.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No sentiment data available yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-center">
                <div className="relative w-40 h-40">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="80"
                      cy="80"
                      r="70"
                      stroke="#e5e7eb"
                      strokeWidth="12"
                      fill="none"
                    />
                    <circle
                      cx="80"
                      cy="80"
                      r="70"
                      stroke={averageSentiment >= 60 ? '#10b981' : averageSentiment <= 40 ? '#ef4444' : '#6b7280'}
                      strokeWidth="12"
                      fill="none"
                      strokeDasharray={`${(averageSentiment / 100) * 440} 440`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center flex-col">
                    <span className="text-3xl font-bold text-gray-900">
                      {Math.round(averageSentiment)}
                    </span>
                    <span className="text-sm text-gray-600">Score</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-sm">
                <div className="p-2 bg-green-50 rounded-lg">
                  <p className="text-green-700 font-semibold">
                    {sentimentData.filter((s) => s.sentiment === 'positive').length}
                  </p>
                  <p className="text-green-600 text-xs">Positive</p>
                </div>
                <div className="p-2 bg-gray-50 rounded-lg">
                  <p className="text-gray-700 font-semibold">
                    {sentimentData.filter((s) => s.sentiment === 'neutral').length}
                  </p>
                  <p className="text-gray-600 text-xs">Neutral</p>
                </div>
                <div className="p-2 bg-red-50 rounded-lg">
                  <p className="text-red-700 font-semibold">
                    {sentimentData.filter((s) => s.sentiment === 'negative').length}
                  </p>
                  <p className="text-red-600 text-xs">Negative</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Keyword Cloud</h3>

        {keywords.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No keywords extracted yet</p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-3">
            {keywords.map((keyword) => {
              const fontSize = Math.min(24, 12 + keyword.count * 2);
              return (
                <div
                  key={keyword.id}
                  className="px-4 py-2 bg-blue-50 text-blue-700 rounded-full border border-blue-200 hover:bg-blue-100 transition-colors"
                  style={{ fontSize: `${fontSize}px` }}
                >
                  <span className="font-medium">{keyword.word}</span>
                  <span className="ml-2 text-xs text-blue-600">({keyword.count})</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Speaker Statistics</h3>

        {speakerStats.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No speaker data available yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Speaker</th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Words</th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Turns</th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Sentiment</th>
                </tr>
              </thead>
              <tbody>
                {speakerStats.map((stat) => {
                  const totalWords = speakerStats.reduce((sum, s) => sum + s.word_count, 0);
                  const percentage = Math.round((stat.word_count / totalWords) * 100);

                  return (
                    <tr key={stat.speaker_id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <User className="w-4 h-4 text-gray-400" />
                          <span className="text-sm font-medium text-gray-900">{stat.speaker_name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="text-sm text-gray-900">{stat.word_count}</div>
                        <div className="text-xs text-gray-500">{percentage}%</div>
                      </td>
                      <td className="py-3 px-4 text-right text-sm text-gray-900">{stat.turn_count}</td>
                      <td className="py-3 px-4 text-right">
                        <div className={`flex items-center justify-end space-x-1 ${getSentimentColor(stat.avg_sentiment)}`}>
                          {getSentimentIcon(stat.avg_sentiment)}
                          <span className="text-sm capitalize">{stat.avg_sentiment}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
