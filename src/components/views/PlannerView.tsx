import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FileSpreadsheet,
  Plus,
  Search,
  X,
} from 'lucide-react';
import {
  Campaign,
  ComposerDraftInput,
  PostStatus,
  SocialAccount,
  SocialNetwork,
  SocialPost,
} from '../../types/hootsuite';
import {
  downloadCsv,
  formatDateKey,
  formatShortDateTime,
  NETWORK_META,
  STATUS_META,
} from '../../utils/format';
import { BEST_TIME_HEATMAP } from '../../data/seedData';
import { NetworkIcon } from '../NetworkIcon';

type PlannerTab = 'week' | 'month' | 'list' | 'campaigns';

interface PlannerViewProps {
  accounts: SocialAccount[];
  posts: SocialPost[];
  campaigns: Campaign[];
  onOpenComposer: (input?: ComposerDraftInput) => void;
  onOpenBulkComposer: () => void;
  onOpenPost: (postId: string) => void;
  onMovePostDate: (postId: string, newDateKey: string) => void;
  onAddCampaign: (cmp: Omit<Campaign, 'id'>) => void;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function getStartOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function PlannerView({
  accounts,
  posts,
  campaigns,
  onOpenComposer,
  onOpenBulkComposer,
  onOpenPost,
  onMovePostDate,
  onAddCampaign,
}: PlannerViewProps) {
  const [tab, setTab] = useState<PlannerTab>('month');
  const [cursorDate, setCursorDate] = useState(() => new Date());
  const [networkFilter, setNetworkFilter] = useState<SocialNetwork | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<PostStatus | 'all'>('all');
  const [campaignFilter, setCampaignFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [showBestTimes, setShowBestTimes] = useState(true);
  const [dragPostId, setDragPostId] = useState<string | null>(null);
  const [dragOverKey, setDragOverKey] = useState<string | null>(null);

  const [campaignModalOpen, setCampaignModalOpen] = useState(false);
  const [cmpName, setCmpName] = useState('');
  const [cmpDesc, setCmpDesc] = useState('');
  const [cmpGoal, setCmpGoal] = useState('');
  const [cmpColor, setCmpColor] = useState('#FF4C46');
  const [cmpStart, setCmpStart] = useState(() => formatDateKey(new Date()));
  const [cmpEnd, setCmpEnd] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 21);
    return formatDateKey(d);
  });

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts
      .filter((p) => {
        if (statusFilter !== 'all' && p.status !== statusFilter) return false;
        if (campaignFilter !== 'all' && p.campaignId !== campaignFilter) return false;
        if (networkFilter !== 'all') {
          const nets = accounts
            .filter((a) => p.accountIds.includes(a.id))
            .map((a) => a.network);
          if (!nets.includes(networkFilter)) return false;
        }
        if (q && !p.content.toLowerCase().includes(q) && !p.tags.some((t) => t.includes(q))) {
          return false;
        }
        return true;
      })
      .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
  }, [posts, statusFilter, campaignFilter, networkFilter, search, accounts]);

  const postsByDate = useMemo(() => {
    const map: Record<string, SocialPost[]> = {};
    for (const p of filteredPosts) {
      const key = formatDateKey(new Date(p.scheduledAt));
      if (!map[key]) map[key] = [];
      map[key].push(p);
    }
    return map;
  }, [filteredPosts]);

  // Build Month grid (35 or 42 cells starting Monday)
  const monthDays = useMemo(() => {
    const first = new Date(cursorDate.getFullYear(), cursorDate.getMonth(), 1);
    const start = getStartOfWeek(first);
    const cells: Date[] = [];
    for (let i = 0; i < 35; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      cells.push(d);
    }
    return cells;
  }, [cursorDate]);

  // Build Week grid (7 days starting Monday)
  const weekDays = useMemo(() => {
    const start = getStartOfWeek(cursorDate);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [cursorDate]);

  const todayKey = formatDateKey(new Date());

  const stepPeriod = (dir: number) => {
    const d = new Date(cursorDate);
    if (tab === 'week') d.setDate(d.getDate() + dir * 7);
    else d.setMonth(d.getMonth() + dir);
    setCursorDate(d);
  };

  const handleExportCsv = () => {
    const rows: string[][] = [
      ['Date/Time', 'Status', 'Networks', 'Campaign', 'Content', 'Tags'],
      ...filteredPosts.map((p) => {
        const nets = accounts
          .filter((a) => p.accountIds.includes(a.id))
          .map((a) => NETWORK_META[a.network].label)
          .join(' | ');
        const cmp = campaigns.find((c) => c.id === p.campaignId)?.name ?? '';
        return [
          formatShortDateTime(p.scheduledAt),
          STATUS_META[p.status].label,
          nets,
          cmp,
          p.content,
          p.tags.join(', '),
        ];
      }),
    ];
    downloadCsv(`hootsuite-planner-${formatDateKey(new Date())}.csv`, rows);
  };

  const openScheduleOnDay = (date: Date, hour = 10) => {
    const d = new Date(date);
    d.setHours(hour, 0, 0, 0);
    onOpenComposer({ scheduledAt: d.toISOString() });
  };

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cmpName.trim()) return;
    onAddCampaign({
      name: cmpName.trim(),
      description: cmpDesc.trim() || 'Coordinated multi-channel social campaign.',
      color: cmpColor,
      startDate: cmpStart,
      endDate: cmpEnd,
      goal: cmpGoal.trim() || '100K impressions',
      status: 'active',
    });
    setCmpName('');
    setCmpDesc('');
    setCmpGoal('');
    setCampaignModalOpen(false);
  };

  return (
    <div className="p-4 sm:p-6 max-w-[1460px] mx-auto space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* Segmented View Tabs */}
          <div className="inline-flex items-center p-1 rounded-lg bg-[#EBF0F5] dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654]">
            {(['month', 'week', 'list', 'campaigns'] as PlannerTab[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`px-3 py-1.5 rounded-md text-[12.5px] font-semibold capitalize transition-colors whitespace-nowrap cursor-pointer ${
                  tab === t
                    ? 'bg-white dark:bg-[#1E3352] text-[#111E33] dark:text-white shadow-sm'
                    : 'text-[#5A6B82] dark:text-[#93A4BD] hover:text-[#111E33] dark:hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {(tab === 'month' || tab === 'week') && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCursorDate(new Date())}
                className="h-8 px-3 rounded-lg border border-[#E2E7EE] dark:border-[#233654] bg-white dark:bg-[#111E33] text-[12.5px] font-medium text-[#111E33] dark:text-white hover:bg-[#F6F8FA] cursor-pointer"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => stepPeriod(-1)}
                className="h-8 w-8 flex items-center justify-center rounded-lg border border-[#E2E7EE] dark:border-[#233654] bg-white dark:bg-[#111E33] text-[#111E33] dark:text-white hover:bg-[#F6F8FA] cursor-pointer"
                aria-label="Previous period"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => stepPeriod(1)}
                className="h-8 w-8 flex items-center justify-center rounded-lg border border-[#E2E7EE] dark:border-[#233654] bg-white dark:bg-[#111E33] text-[#111E33] dark:text-white hover:bg-[#F6F8FA] cursor-pointer"
                aria-label="Next period"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <span className="font-display text-[15px] font-bold text-[#111E33] dark:text-white ml-1 whitespace-nowrap">
                {tab === 'month'
                  ? cursorDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
                  : `${weekDays[0].toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })} – ${weekDays[6].toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}`}
              </span>
            </div>
          )}
        </div>

        {/* Right Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {(tab === 'month' || tab === 'week') && (
            <button
              type="button"
              onClick={() => setShowBestTimes((v) => !v)}
              className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border text-[12px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                showBestTimes
                  ? 'border-[#1764E8] bg-[#E6F0FA] text-[#1764E8] dark:bg-[#152D4F] dark:text-[#60A5FA]'
                  : 'border-[#E2E7EE] dark:border-[#233654] bg-white dark:bg-[#111E33] text-[#5A6B82] dark:text-[#93A4BD]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              Best times
            </button>
          )}
          <button
            type="button"
            onClick={onOpenBulkComposer}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#E2E7EE] dark:border-[#233654] bg-white dark:bg-[#111E33] text-[12px] font-medium text-[#111E33] dark:text-white hover:bg-[#F6F8FA] dark:hover:bg-[#182942] whitespace-nowrap cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Bulk schedule
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#E2E7EE] dark:border-[#233654] bg-white dark:bg-[#111E33] text-[12px] font-medium text-[#111E33] dark:text-white hover:bg-[#F6F8FA] dark:hover:bg-[#182942] whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Filters Row */}
      {tab !== 'campaigns' && (
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-3.5 h-3.5 text-[#7A8AA0] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter calendar posts..."
              className="w-full h-8 pl-8 pr-3 rounded-lg bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] text-[12.5px] text-[#111E33] dark:text-white focus:outline-none focus:border-[#1764E8]"
            />
          </div>
          <select
            value={networkFilter}
            onChange={(e) => setNetworkFilter(e.target.value as SocialNetwork | 'all')}
            className="h-8 px-2.5 rounded-lg bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] text-[12.5px] text-[#111E33] dark:text-white focus:outline-none"
          >
            <option value="all">All networks</option>
            {(['instagram', 'x', 'linkedin', 'facebook', 'tiktok', 'youtube'] as SocialNetwork[]).map(
              (n) => (
                <option key={n} value={n}>
                  {NETWORK_META[n].label}
                </option>
              )
            )}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as PostStatus | 'all')}
            className="h-8 px-2.5 rounded-lg bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] text-[12.5px] text-[#111E33] dark:text-white focus:outline-none"
          >
            <option value="all">All statuses</option>
            {(['scheduled', 'published', 'pending_approval', 'draft', 'rejected'] as PostStatus[]).map(
              (s) => (
                <option key={s} value={s}>
                  {STATUS_META[s].label}
                </option>
              )
            )}
          </select>
          <select
            value={campaignFilter}
            onChange={(e) => setCampaignFilter(e.target.value)}
            className="h-8 px-2.5 rounded-lg bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] text-[12.5px] text-[#111E33] dark:text-white focus:outline-none"
          >
            <option value="all">All campaigns</option>
            {campaigns.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <span className="text-[12px] text-[#5A6B82] dark:text-[#93A4BD] ml-auto font-mono-num">
            {filteredPosts.length} post{filteredPosts.length === 1 ? '' : 's'}
          </span>
        </div>
      )}

      {/* MONTH GRID */}
      {tab === 'month' && (
        <div className="rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] overflow-hidden">
          <div className="grid grid-cols-7 border-b border-[#E2E7EE] dark:border-[#233654] bg-[#F6F8FA] dark:bg-[#0B1424]">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="py-2 px-3 text-[12px] font-semibold text-[#5A6B82] dark:text-[#93A4BD] border-r last:border-r-0 border-[#E2E7EE] dark:border-[#233654]"
              >
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 auto-rows-[minmax(122px,auto)]">
            {monthDays.map((day, idx) => {
              const key = formatDateKey(day);
              const inMonth = day.getMonth() === cursorDate.getMonth();
              const isToday = key === todayKey;
              const dayPosts = postsByDate[key] ?? [];
              const weekdayIdx = idx % 7;
              const peakScore = Math.max(...BEST_TIME_HEATMAP[weekdayIdx]);
              const isOptimalDay = showBestTimes && peakScore >= 86;

              return (
                <div
                  key={key}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverKey(key);
                  }}
                  onDragLeave={() => setDragOverKey(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOverKey(null);
                    if (dragPostId) {
                      onMovePostDate(dragPostId, key);
                      setDragPostId(null);
                    }
                  }}
                  className={`group p-2 border-b border-r border-[#E2E7EE] dark:border-[#233654] flex flex-col gap-1.5 transition-colors ${
                    (idx + 1) % 7 === 0 ? 'border-r-0' : ''
                  } ${
                    dragOverKey === key
                      ? 'bg-[#E6F0FA] dark:bg-[#173054]'
                      : !inMonth
                      ? 'bg-[#F6F8FA]/65 dark:bg-[#0B1424]/45'
                      : isOptimalDay
                      ? 'bg-[#F8FBFF] dark:bg-[#11223B]'
                      : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`font-mono-num text-[12px] font-semibold inline-flex items-center justify-center min-w-[22px] h-[22px] px-1 rounded-md ${
                        isToday
                          ? 'bg-[#FF4C46] text-white'
                          : inMonth
                          ? 'text-[#111E33] dark:text-white'
                          : 'text-[#94A3B8] dark:text-[#4E6382]'
                      }`}
                    >
                      {day.getDate()}
                    </span>
                    <button
                      type="button"
                      onClick={() => openScheduleOnDay(day, isOptimalDay ? 10 : 12)}
                      className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 rounded hover:bg-[#EBF0F5] dark:hover:bg-[#1E3352] text-[#5A6B82] transition-opacity cursor-pointer"
                      title={`Schedule on ${key}`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {isOptimalDay && dayPosts.length === 0 && (
                    <button
                      type="button"
                      onClick={() => openScheduleOnDay(day, 10)}
                      className="text-left px-1.5 py-1 rounded text-[10.5px] font-medium text-[#1764E8] dark:text-[#60A5FA] bg-[#E6F0FA]/70 dark:bg-[#152D4F]/70 hover:bg-[#D5E6F9] transition-colors cursor-pointer"
                    >
                      Peak window · 10:00 AM
                    </button>
                  )}

                  {dayPosts.slice(0, 3).map((post) => {
                    const firstAcc = accounts.find((a) => post.accountIds.includes(a.id));
                    const statusInfo = STATUS_META[post.status];
                    const timeStr = new Date(post.scheduledAt).toLocaleTimeString('en-US', {
                      hour: 'numeric',
                      minute: '2-digit',
                    });
                    return (
                      <button
                        key={post.id}
                        type="button"
                        draggable
                        onDragStart={() => setDragPostId(post.id)}
                        onDragEnd={() => {
                          setDragPostId(null);
                          setDragOverKey(null);
                        }}
                        onClick={() => onOpenPost(post.id)}
                        className="w-full text-left p-1.5 rounded-md bg-white dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] hover:border-[#1764E8] transition-colors cursor-grab active:cursor-grabbing"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="inline-flex items-center gap-1 font-mono-num text-[10.5px] font-semibold text-[#5A6B82] dark:text-[#93A4BD]">
                            {firstAcc && (
                              <NetworkIcon network={firstAcc.network} className="w-3 h-3" />
                            )}
                            {timeStr}
                          </span>
                          <span className="text-[10px] font-medium" style={{ color: statusInfo.dotColor }}>
                            {statusInfo.label.split(' ')[0]}
                          </span>
                        </div>
                        <p className="text-[11.5px] text-[#111E33] dark:text-[#EDF2F7] line-clamp-1 mt-0.5">
                          {post.content}
                        </p>
                      </button>
                    );
                  })}

                  {dayPosts.length > 3 && (
                    <button
                      type="button"
                      onClick={() => {
                        setCursorDate(day);
                        setTab('week');
                      }}
                      className="text-[11px] font-semibold text-[#1764E8] dark:text-[#60A5FA] text-left px-1 hover:underline cursor-pointer"
                    >
                      +{dayPosts.length - 3} more
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          <p className="px-4 py-2 text-[11.5px] text-[#5A6B82] dark:text-[#93A4BD] bg-[#F6F8FA] dark:bg-[#0B1424] border-t border-[#E2E7EE] dark:border-[#233654]">
            Tip: Drag and drop any post card onto another day to reschedule instantly.
          </p>
        </div>
      )}

      {/* WEEK VIEW */}
      {tab === 'week' && (
        <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
          {weekDays.map((day, idx) => {
            const key = formatDateKey(day);
            const isToday = key === todayKey;
            const dayPosts = postsByDate[key] ?? [];
            const peak = Math.max(...BEST_TIME_HEATMAP[idx]);
            return (
              <div
                key={key}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverKey(key);
                }}
                onDragLeave={() => setDragOverKey(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverKey(null);
                  if (dragPostId) {
                    onMovePostDate(dragPostId, key);
                    setDragPostId(null);
                  }
                }}
                className={`rounded-xl border min-h-[420px] flex flex-col transition-colors ${
                  dragOverKey === key
                    ? 'border-[#1764E8] bg-[#E6F0FA]/60 dark:bg-[#173054]'
                    : 'border-[#E2E7EE] dark:border-[#233654] bg-white dark:bg-[#111E33]'
                }`}
              >
                <div className="p-3 border-b border-[#E2E7EE] dark:border-[#233654] flex items-center justify-between">
                  <div>
                    <p className="text-[11.5px] text-[#5A6B82] dark:text-[#93A4BD]">
                      {WEEKDAYS[idx]}
                    </p>
                    <p
                      className={`font-mono-num text-[16px] font-bold ${
                        isToday ? 'text-[#FF4C46]' : 'text-[#111E33] dark:text-white'
                      }`}
                    >
                      {day.getDate()}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openScheduleOnDay(day, 10)}
                    className="p-1.5 rounded-lg hover:bg-[#F0F3F7] dark:hover:bg-[#182942] text-[#5A6B82] cursor-pointer"
                    title="Schedule post"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {showBestTimes && peak >= 85 && (
                  <button
                    type="button"
                    onClick={() => openScheduleOnDay(day, 10)}
                    className="mx-2.5 mt-2.5 px-2.5 py-1.5 rounded-lg bg-[#E6F0FA] dark:bg-[#152D4F] text-[#1764E8] dark:text-[#60A5FA] text-[11px] font-medium text-left cursor-pointer"
                  >
                    Recommended: 10:00 AM
                  </button>
                )}

                <div className="p-2.5 space-y-2.5 flex-1">
                  {dayPosts.map((post) => {
                    const postAccs = accounts.filter((a) => post.accountIds.includes(a.id));
                    const timeStr = new Date(post.scheduledAt).toLocaleTimeString('en-US', {
                      hour: 'numeric',
                      minute: '2-digit',
                    });
                    return (
                      <button
                        key={post.id}
                        type="button"
                        draggable
                        onDragStart={() => setDragPostId(post.id)}
                        onClick={() => onOpenPost(post.id)}
                        className="w-full text-left p-2.5 rounded-lg border border-[#E2E7EE] dark:border-[#233654] bg-[#F6F8FA] dark:bg-[#0B1424] hover:border-[#1764E8] transition-colors cursor-grab"
                      >
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span className="font-mono-num text-[11px] font-semibold text-[#111E33] dark:text-white">
                            {timeStr}
                          </span>
                          <span className="inline-flex items-center gap-0.5">
                            {postAccs.slice(0, 3).map((a) => (
                              <NetworkIcon key={a.id} network={a.network} className="w-3 h-3" />
                            ))}
                          </span>
                        </div>
                        <p className="text-[12px] text-[#111E33] dark:text-[#EDF2F7] line-clamp-3">
                          {post.content}
                        </p>
                        <p className={`text-[10.5px] font-medium mt-1.5 ${STATUS_META[post.status].colorClass}`}>
                          {STATUS_META[post.status].label}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* LIST VIEW */}
      {tab === 'list' && (
        <div className="rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="border-b border-[#E2E7EE] dark:border-[#233654] bg-[#F6F8FA] dark:bg-[#0B1424] text-[12px] text-[#5A6B82] dark:text-[#93A4BD]">
              <tr>
                <th className="py-3 px-4 font-medium">Date & time</th>
                <th className="py-3 px-4 font-medium">Content</th>
                <th className="py-3 px-4 font-medium">Networks</th>
                <th className="py-3 px-4 font-medium">Campaign</th>
                <th className="py-3 px-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E7EE] dark:divide-[#233654]">
              {filteredPosts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[#5A6B82] dark:text-[#93A4BD]">
                    No posts match your current filters.
                  </td>
                </tr>
              ) : (
                filteredPosts.map((post) => {
                  const postAccs = accounts.filter((a) => post.accountIds.includes(a.id));
                  const cmp = campaigns.find((c) => c.id === post.campaignId);
                  return (
                    <tr
                      key={post.id}
                      onClick={() => onOpenPost(post.id)}
                      className="hover:bg-[#F6F8FA] dark:hover:bg-[#182942]/60 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4 font-mono-num text-[12px] text-[#111E33] dark:text-white whitespace-nowrap">
                        {formatShortDateTime(post.scheduledAt)}
                      </td>
                      <td className="py-3 px-4 max-w-md">
                        <p className="text-[#111E33] dark:text-white line-clamp-1">{post.content}</p>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          {postAccs.map((a) => (
                            <NetworkIcon key={a.id} network={a.network} className="w-4 h-4" />
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#5A6B82] dark:text-[#93A4BD] whitespace-nowrap">
                        {cmp?.name ?? '—'}
                      </td>
                      <td className={`py-3 px-4 font-medium whitespace-nowrap ${STATUS_META[post.status].colorClass}`}>
                        {STATUS_META[post.status].label}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* CAMPAIGNS TAB */}
      {tab === 'campaigns' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-[13.5px] text-[#5A6B82] dark:text-[#93A4BD]">
              Coordinate launches and multi-channel content arcs across every social network.
            </p>
            <button
              type="button"
              onClick={() => setCampaignModalOpen(true)}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#0B1F3A] hover:bg-[#132C4E] dark:bg-[#FF4C46] dark:hover:bg-[#E63B35] text-white text-[13px] font-semibold cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" /> New campaign
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {campaigns.map((cmp) => {
              const cmpPosts = posts.filter((p) => p.campaignId === cmp.id);
              const published = cmpPosts.filter((p) => p.status === 'published').length;
              const pct = cmpPosts.length > 0 ? Math.round((published / cmpPosts.length) * 100) : 0;
              return (
                <div
                  key={cmp.id}
                  className="p-5 rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11.5px] text-[#5A6B82] dark:text-[#93A4BD] capitalize">
                        {cmp.status} · {cmp.startDate} to {cmp.endDate}
                      </p>
                      <h3 className="font-display text-[16px] font-bold text-[#111E33] dark:text-white mt-0.5">
                        {cmp.name}
                      </h3>
                    </div>
                  </div>
                  <p className="text-[13px] text-[#5A6B82] dark:text-[#93A4BD] leading-relaxed">
                    {cmp.description}
                  </p>
                  <p className="text-[12px] font-medium text-[#111E33] dark:text-white">
                    Goal: <span className="font-normal text-[#5A6B82] dark:text-[#93A4BD]">{cmp.goal}</span>
                  </p>
                  <div className="mt-auto pt-2 space-y-1.5">
                    <div className="flex justify-between text-[12px] text-[#5A6B82] dark:text-[#93A4BD]">
                      <span>Progress</span>
                      <span className="font-mono-num">
                        {published}/{cmpPosts.length} published ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#EBF0F5] dark:bg-[#182942] overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${Math.max(pct, 5)}%`, backgroundColor: cmp.color }}
                      />
                    </div>
                    <div className="flex items-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => onOpenComposer({ campaignId: cmp.id })}
                        className="h-8 px-3 rounded-lg border border-[#E2E7EE] dark:border-[#233654] text-[12px] font-semibold text-[#111E33] dark:text-white hover:bg-[#F6F8FA] dark:hover:bg-[#182942] cursor-pointer"
                      >
                        Add post
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCampaignFilter(cmp.id);
                          setTab('list');
                        }}
                        className="h-8 px-3 text-[12px] font-medium text-[#1764E8] dark:text-[#60A5FA] hover:underline cursor-pointer"
                      >
                        View posts
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* New Campaign Modal */}
      {campaignModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1F3A]/65 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleCreateCampaign}
            className="w-full max-w-md rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] shadow-2xl overflow-hidden"
          >
            <div className="px-5 h-14 flex items-center justify-between border-b border-[#E2E7EE] dark:border-[#233654]">
              <h3 className="font-display text-[15px] font-bold text-[#111E33] dark:text-white">
                Create campaign
              </h3>
              <button
                type="button"
                onClick={() => setCampaignModalOpen(false)}
                className="p-1 text-[#5A6B82] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3.5">
              <div>
                <label className="block text-[12px] font-semibold text-[#111E33] dark:text-white mb-1">
                  Campaign name
                </label>
                <input
                  required
                  type="text"
                  value={cmpName}
                  onChange={(e) => setCmpName(e.target.value)}
                  placeholder="Spring Collection Launch"
                  className="w-full h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white focus:outline-none focus:border-[#1764E8]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#111E33] dark:text-white mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={cmpDesc}
                  onChange={(e) => setCmpDesc(e.target.value)}
                  placeholder="Core channels, creative direction, and messaging."
                  className="w-full p-2.5 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white focus:outline-none focus:border-[#1764E8]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#111E33] dark:text-white mb-1">
                    Start date
                  </label>
                  <input
                    type="date"
                    value={cmpStart}
                    onChange={(e) => setCmpStart(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[12.5px] font-mono-num text-[#111E33] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#111E33] dark:text-white mb-1">
                    End date
                  </label>
                  <input
                    type="date"
                    value={cmpEnd}
                    onChange={(e) => setCmpEnd(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[12.5px] font-mono-num text-[#111E33] dark:text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 items-end">
                <div>
                  <label className="block text-[12px] font-semibold text-[#111E33] dark:text-white mb-1">
                    Target goal
                  </label>
                  <input
                    type="text"
                    value={cmpGoal}
                    onChange={(e) => setCmpGoal(e.target.value)}
                    placeholder="200K reach"
                    className="w-full h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#111E33] dark:text-white mb-1">
                    Color
                  </label>
                  <div className="flex items-center gap-2 h-9">
                    {['#FF4C46', '#1764E8', '#0D9488', '#D97706', '#6D28D9'].map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setCmpColor(hex)}
                        className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${
                          cmpColor === hex ? 'scale-110 ring-2 ring-offset-2 ring-[#0B1F3A] dark:ring-white' : ''
                        }`}
                        style={{ backgroundColor: hex }}
                        aria-label={`Select color ${hex}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="px-5 py-3 border-t border-[#E2E7EE] dark:border-[#233654] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCampaignModalOpen(false)}
                className="h-9 px-4 rounded-lg border border-[#E2E7EE] dark:border-[#233654] text-[13px] font-medium text-[#111E33] dark:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 px-4 rounded-lg bg-[#FF4C46] hover:bg-[#E63B35] text-white text-[13px] font-semibold cursor-pointer"
              >
                Create campaign
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
