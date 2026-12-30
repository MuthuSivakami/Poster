import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Plus, Trash2 } from 'lucide-react';
import {
  ComposerDraftInput,
  ListeningKeyword,
  ListeningMention,
} from '../../types/hootsuite';
import { formatCompactNumber, formatRelativeTime } from '../../utils/format';
import { NetworkIcon } from '../NetworkIcon';

interface ListeningViewProps {
  keywords: ListeningKeyword[];
  mentions: ListeningMention[];
  theme: 'light' | 'dark';
  onAddKeyword: (term: string, type: ListeningKeyword['type']) => void;
  onRemoveKeyword: (id: string) => void;
  onOpenComposer: (input: ComposerDraftInput) => void;
}

export function ListeningView({
  keywords,
  mentions,
  theme,
  onAddKeyword,
  onRemoveKeyword,
  onOpenComposer,
}: ListeningViewProps) {
  const [selectedKeywordId, setSelectedKeywordId] = useState<string>('all');
  const [sentimentFilter, setSentimentFilter] = useState<'all' | 'positive' | 'neutral' | 'negative'>('all');
  const [newTerm, setNewTerm] = useState('');
  const [newType, setNewType] = useState<ListeningKeyword['type']>('topic');

  const filteredMentions = useMemo(() => {
    return mentions.filter((m) => {
      if (selectedKeywordId !== 'all' && m.keywordId !== selectedKeywordId) return false;
      if (sentimentFilter !== 'all' && m.sentiment !== sentimentFilter) return false;
      return true;
    });
  }, [mentions, selectedKeywordId, sentimentFilter]);

  const sentimentData = useMemo(() => {
    const scope =
      selectedKeywordId === 'all'
        ? mentions
        : mentions.filter((m) => m.keywordId === selectedKeywordId);
    const pos = scope.filter((m) => m.sentiment === 'positive').length;
    const neu = scope.filter((m) => m.sentiment === 'neutral').length;
    const neg = scope.filter((m) => m.sentiment === 'negative').length;
    return [
      { name: 'Positive', value: pos || 1, color: '#16A34A' },
      { name: 'Neutral', value: neu || 1, color: '#64748B' },
      { name: 'Negative', value: neg, color: '#DC2626' },
    ];
  }, [mentions, selectedKeywordId]);

  const volumeTrend = [
    { day: 'Mon', mentions: 420 },
    { day: 'Tue', mentions: 615 },
    { day: 'Wed', mentions: 580 },
    { day: 'Thu', mentions: 790 },
    { day: 'Fri', mentions: 710 },
    { day: 'Sat', mentions: 520 },
    { day: 'Sun', mentions: 495 },
  ];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTerm.trim()) return;
    onAddKeyword(newTerm.trim(), newType);
    setNewTerm('');
  };

  const gridStroke = theme === 'dark' ? '#233654' : '#E2E7EE';
  const tickFill = theme === 'dark' ? '#93A4BD' : '#5A6B82';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#111E33' : '#FFFFFF',
    borderColor: theme === 'dark' ? '#233654' : '#E2E7EE',
    borderRadius: 10,
    fontSize: 12,
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1380px] mx-auto space-y-6">
      {/* Add Tracked Keyword Bar */}
      <form
        onSubmit={handleAdd}
        className="p-4 rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] flex flex-wrap items-center gap-2.5"
      >
        <input
          type="text"
          value={newTerm}
          onChange={(e) => setNewTerm(e.target.value)}
          placeholder="Track a brand, product, competitor, or hashtag..."
          className="flex-1 min-w-[220px] h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white focus:outline-none focus:border-[#1764E8]"
        />
        <select
          value={newType}
          onChange={(e) => setNewType(e.target.value as ListeningKeyword['type'])}
          className="h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[12.5px] text-[#111E33] dark:text-white"
        >
          <option value="brand">Brand</option>
          <option value="product">Product</option>
          <option value="competitor">Competitor</option>
          <option value="topic">Topic</option>
        </select>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#FF4C46] hover:bg-[#E63B35] text-white text-[13px] font-semibold cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" /> Track keyword
        </button>
      </form>

      {/* Tracked Topics Table */}
      <section className="rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E2E7EE] dark:border-[#233654] flex items-center justify-between">
          <h3 className="font-display text-[15px] font-bold text-[#111E33] dark:text-white">
            Tracked keywords & share of voice
          </h3>
          {selectedKeywordId !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedKeywordId('all')}
              className="text-[12px] font-semibold text-[#1764E8] dark:text-[#60A5FA] hover:underline cursor-pointer"
            >
              Show all keywords
            </button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-[#F6F8FA] dark:bg-[#0B1424] border-b border-[#E2E7EE] dark:border-[#233654] text-[12px] text-[#5A6B82] dark:text-[#93A4BD]">
              <tr>
                <th className="py-2.5 px-5 font-medium">Keyword</th>
                <th className="py-2.5 px-4 font-medium">Type</th>
                <th className="py-2.5 px-4 font-medium text-right">Mentions (7d)</th>
                <th className="py-2.5 px-4 font-medium text-right">Positive sentiment</th>
                <th className="py-2.5 px-4 font-medium text-right">Trend</th>
                <th className="py-2.5 px-5 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E7EE] dark:divide-[#233654]">
              {keywords.map((kw) => {
                const selected = selectedKeywordId === kw.id;
                return (
                  <tr
                    key={kw.id}
                    onClick={() => setSelectedKeywordId(selected ? 'all' : kw.id)}
                    className={`cursor-pointer transition-colors ${
                      selected
                        ? 'bg-[#E6F0FA]/70 dark:bg-[#162947]'
                        : 'hover:bg-[#F6F8FA] dark:hover:bg-[#182942]/60'
                    }`}
                  >
                    <td className="py-3 px-5 font-semibold text-[#111E33] dark:text-white">
                      {kw.term}
                    </td>
                    <td className="py-3 px-4 capitalize text-[#5A6B82] dark:text-[#93A4BD]">
                      {kw.type}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-num text-[#111E33] dark:text-white">
                      {formatCompactNumber(kw.volume)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-num text-[#111E33] dark:text-white">
                      {kw.sentimentScore}%
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-mono-num font-medium ${
                        kw.deltaPct >= 0
                          ? 'text-[#15803D] dark:text-[#4ADE80]'
                          : 'text-[#DC2626] dark:text-[#F87171]'
                      }`}
                    >
                      {kw.deltaPct >= 0 ? '+' : ''}
                      {kw.deltaPct.toFixed(1)}%
                    </td>
                    <td className="py-3 px-5 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveKeyword(kw.id);
                          if (selectedKeywordId === kw.id) setSelectedKeywordId('all');
                        }}
                        className="p-1.5 rounded hover:bg-[#FEF2F2] dark:hover:bg-[#2F1114] text-[#5A6B82] hover:text-[#DC2626] cursor-pointer"
                        aria-label={`Remove ${kw.term}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 p-5 rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654]">
          <h3 className="font-display text-[15px] font-bold text-[#111E33] dark:text-white mb-4">
            Conversation volume (7 days)
          </h3>
          <div className="h-[230px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={volumeTrend} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="listenVol" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF4C46" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#FF4C46" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="day" tick={{ fill: tickFill, fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: tickFill, fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="mentions" stroke="#FF4C46" strokeWidth={2} fill="url(#listenVol)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-5 p-5 rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] flex flex-col">
          <h3 className="font-display text-[15px] font-bold text-[#111E33] dark:text-white mb-2">
            Sentiment distribution
          </h3>
          <div className="flex-1 flex items-center gap-4 min-h-[210px]">
            <div className="w-[180px] h-[180px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sentimentData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={78}
                    paddingAngle={3}
                  >
                    {sentimentData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2.5 text-[13px] flex-1">
              {sentimentData.map((s) => (
                <div key={s.name} className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-[#111E33] dark:text-white">
                    <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: s.color }} />
                    {s.name}
                  </span>
                  <span className="font-mono-num font-semibold text-[#111E33] dark:text-white">
                    {s.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Mentions Feed */}
      <section className="rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654]">
        <div className="px-5 py-3.5 border-b border-[#E2E7EE] dark:border-[#233654] flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-[15px] font-bold text-[#111E33] dark:text-white">
            Recent mentions
          </h3>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F0F3F7] dark:bg-[#0B1424]">
            {(['all', 'positive', 'neutral', 'negative'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSentimentFilter(s)}
                className={`px-2.5 py-1 rounded-md text-[12px] font-semibold capitalize cursor-pointer ${
                  sentimentFilter === s
                    ? 'bg-white dark:bg-[#1E3352] text-[#111E33] dark:text-white shadow-sm'
                    : 'text-[#5A6B82] dark:text-[#93A4BD]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div className="divide-y divide-[#E2E7EE] dark:divide-[#233654]">
          {filteredMentions.length === 0 ? (
            <p className="p-8 text-center text-[13px] text-[#5A6B82] dark:text-[#93A4BD]">
              No mentions match the current filter.
            </p>
          ) : (
            filteredMentions.map((m) => (
              <div key={m.id} className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
                    <NetworkIcon network={m.network} className="w-3.5 h-3.5" />
                    <span className="font-semibold text-[#111E33] dark:text-white">
                      {m.authorName}
                    </span>
                    <span className="text-[#5A6B82] dark:text-[#93A4BD]">{m.authorHandle}</span>
                    <span className="text-[#CBD5E1] dark:text-[#334B70]">·</span>
                    <span className="font-mono-num text-[#7A8AA0]">{formatRelativeTime(m.timestamp)}</span>
                    <span className="text-[#CBD5E1] dark:text-[#334B70]">·</span>
                    <span
                      className={`capitalize font-medium ${
                        m.sentiment === 'positive'
                          ? 'text-[#15803D] dark:text-[#4ADE80]'
                          : m.sentiment === 'negative'
                          ? 'text-[#DC2626] dark:text-[#F87171]'
                          : 'text-[#5A6B82] dark:text-[#93A4BD]'
                      }`}
                    >
                      {m.sentiment}
                    </span>
                  </div>
                  <p className="text-[13.5px] text-[#111E33] dark:text-[#EDF2F7] leading-relaxed">
                    {m.text}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono-num text-[12px] text-[#5A6B82] dark:text-[#93A4BD]">
                    {formatCompactNumber(m.reach)} reach
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenComposer({
                        content: `Thanks for the shoutout ${m.authorHandle}! `,
                      })
                    }
                    className="h-8 px-3 rounded-lg border border-[#E2E7EE] dark:border-[#233654] text-[12px] font-semibold text-[#111E33] dark:text-white hover:bg-[#F6F8FA] dark:hover:bg-[#182942] cursor-pointer whitespace-nowrap"
                  >
                    Engage
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
