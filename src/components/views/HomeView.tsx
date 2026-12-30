import React from 'react';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Inbox,
  PenSquare,
  TrendingUp,
} from 'lucide-react';
import {
  ActivityEntry,
  Campaign,
  ComposerDraftInput,
  InboxThread,
  NavView,
  SocialAccount,
  SocialPost,
  TeamMember,
} from '../../types/hootsuite';
import {
  formatCompactNumber,
  formatDateKey,
  formatRelativeTime,
  formatShortDateTime,
  STATUS_META,
} from '../../utils/format';
import { RECOMMENDED_SLOTS } from '../../data/seedData';
import { NetworkIcon, SafeImage } from '../NetworkIcon';

interface HomeViewProps {
  currentUser: TeamMember;
  accounts: SocialAccount[];
  posts: SocialPost[];
  campaigns: Campaign[];
  threads: InboxThread[];
  activity: ActivityEntry[];
  onNavigate: (view: NavView) => void;
  onOpenComposer: (input?: ComposerDraftInput) => void;
  onOpenPost: (postId: string) => void;
  onOpenThread: (threadId: string) => void;
  onApprovePost: (postId: string) => void;
}

export function HomeView({
  currentUser,
  accounts,
  posts,
  campaigns,
  threads,
  activity,
  onNavigate,
  onOpenComposer,
  onOpenPost,
  onOpenThread,
  onApprovePost,
}: HomeViewProps) {
  const todayKey = formatDateKey(new Date());
  const todaysPosts = posts
    .filter((p) => formatDateKey(new Date(p.scheduledAt)) === todayKey)
    .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());

  const upcomingPosts = posts
    .filter((p) => p.status === 'scheduled')
    .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())
    .slice(0, 5);

  const pendingApprovals = posts.filter((p) => p.status === 'pending_approval');
  const unreadThreads = threads.filter((t) => t.unread && t.status === 'open');
  const totalFollowers = accounts.reduce((sum, a) => sum + (a.connected ? a.followers : 0), 0);
  const publishedPosts = posts.filter((p) => p.status === 'published' && p.metrics);
  const totalImpressions = publishedPosts.reduce(
    (sum, p) => sum + (p.metrics?.impressions ?? 0),
    0
  );
  const totalEngagements = publishedPosts.reduce(
    (sum, p) => sum + (p.metrics?.engagements ?? 0),
    0
  );
  const avgEngagementRate =
    totalImpressions > 0 ? ((totalEngagements / totalImpressions) * 100).toFixed(1) : '0.0';

  const firstName = currentUser.name.split(' ')[0];

  const handleQuickSlot = (dayOffset: number, hour: number, minute: number) => {
    const d = new Date();
    d.setDate(d.getDate() + dayOffset);
    d.setHours(hour, minute, 0, 0);
    onOpenComposer({ scheduledAt: d.toISOString() });
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1380px] mx-auto space-y-6">
      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[13px] text-[#5A6B82] dark:text-[#93A4BD]">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </p>
          <h2 className="font-display text-[24px] sm:text-[28px] font-bold tracking-tight text-[#111E33] dark:text-white mt-0.5">
            Good morning, {firstName}
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('planner')}
            className="h-9 px-4 rounded-lg border border-[#E2E7EE] dark:border-[#233654] bg-white dark:bg-[#111E33] text-[13px] font-medium text-[#111E33] dark:text-white hover:bg-[#F0F3F7] dark:hover:bg-[#182942] transition-colors whitespace-nowrap cursor-pointer"
          >
            Open Planner
          </button>
          <button
            type="button"
            onClick={() => onOpenComposer()}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#FF4C46] hover:bg-[#E63B35] text-white text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <PenSquare className="w-3.5 h-3.5" />
            Create post
          </button>
        </div>
      </div>

      {/* Flat Hairline KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-[#E2E7EE] dark:divide-[#233654]">
        <div className="p-5">
          <p className="text-[12.5px] text-[#5A6B82] dark:text-[#93A4BD]">Total audience</p>
          <p className="font-mono-num text-[26px] font-bold text-[#111E33] dark:text-white mt-1">
            {formatCompactNumber(totalFollowers)}
          </p>
          <p className="text-[12px] text-[#15803D] dark:text-[#4ADE80] mt-1 inline-flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> +6.4% across {accounts.filter((a) => a.connected).length} channels
          </p>
        </div>
        <div className="p-5">
          <p className="text-[12.5px] text-[#5A6B82] dark:text-[#93A4BD]">Scheduled today</p>
          <p className="font-mono-num text-[26px] font-bold text-[#111E33] dark:text-white mt-1">
            {todaysPosts.length}
          </p>
          <p className="text-[12px] text-[#5A6B82] dark:text-[#93A4BD] mt-1">
            {posts.filter((p) => p.status === 'scheduled').length} total in queue
          </p>
        </div>
        <div className="p-5">
          <p className="text-[12.5px] text-[#5A6B82] dark:text-[#93A4BD]">Unread inbox</p>
          <p className="font-mono-num text-[26px] font-bold text-[#111E33] dark:text-white mt-1">
            {unreadThreads.length}
          </p>
          <p className="text-[12px] text-[#5A6B82] dark:text-[#93A4BD] mt-1">
            {threads.filter((t) => t.status === 'open').length} open conversations
          </p>
        </div>
        <div className="p-5">
          <p className="text-[12.5px] text-[#5A6B82] dark:text-[#93A4BD]">Engagement rate</p>
          <p className="font-mono-num text-[26px] font-bold text-[#111E33] dark:text-white mt-1">
            {avgEngagementRate}%
          </p>
          <p className="text-[12px] text-[#5A6B82] dark:text-[#93A4BD] mt-1">
            {formatCompactNumber(totalImpressions)} recent impressions
          </p>
        </div>
      </section>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Scheduled Posts Queue */}
          <section className="rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654]">
            <div className="px-5 py-4 flex items-center justify-between border-b border-[#E2E7EE] dark:border-[#233654]">
              <h3 className="font-display text-[15px] font-bold text-[#111E33] dark:text-white">
                Upcoming scheduled posts
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('planner')}
                className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#1764E8] dark:text-[#60A5FA] hover:underline cursor-pointer"
              >
                View calendar <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="divide-y divide-[#E2E7EE] dark:divide-[#233654]">
              {upcomingPosts.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-[13.5px] text-[#5A6B82] dark:text-[#93A4BD]">
                    Your publishing queue is empty.
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenComposer()}
                    className="mt-3 h-8 px-3.5 rounded-lg bg-[#0B1F3A] text-white text-[12.5px] font-semibold cursor-pointer"
                  >
                    Schedule your first post
                  </button>
                </div>
              ) : (
                upcomingPosts.map((post) => {
                  const postAccounts = accounts.filter((a) => post.accountIds.includes(a.id));
                  return (
                    <button
                      key={post.id}
                      type="button"
                      onClick={() => onOpenPost(post.id)}
                      className="w-full px-5 py-3.5 flex items-start gap-4 text-left hover:bg-[#F6F8FA] dark:hover:bg-[#182942]/70 transition-colors cursor-pointer"
                    >
                      {post.mediaUrls[0] ? (
                        <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 border border-[#E2E7EE] dark:border-[#233654]">
                          <SafeImage src={post.mediaUrls[0]} alt={post.mediaAlt || 'Post preview'} />
                        </div>
                      ) : (
                        <div className="w-14 h-14 rounded-lg shrink-0 bg-[#F0F3F7] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] flex items-center justify-center text-[#5A6B82]">
                          <CalendarClock className="w-5 h-5" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-[13.5px] text-[#111E33] dark:text-white line-clamp-2">
                          {post.content}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[12px] text-[#5A6B82] dark:text-[#93A4BD]">
                          <span className="inline-flex items-center gap-1">
                            {postAccounts.map((acc) => (
                              <NetworkIcon key={acc.id} network={acc.network} className="w-3.5 h-3.5" />
                            ))}
                          </span>
                          <span>·</span>
                          <span className="font-mono-num">
                            {formatShortDateTime(post.scheduledAt)}
                          </span>
                          <span>·</span>
                          <span className={STATUS_META[post.status].colorClass}>
                            {STATUS_META[post.status].label}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </section>

          {/* Connected Profiles Snapshot */}
          <section className="rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654]">
            <div className="px-5 py-4 flex items-center justify-between border-b border-[#E2E7EE] dark:border-[#233654]">
              <h3 className="font-display text-[15px] font-bold text-[#111E33] dark:text-white">
                Connected social accounts
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('analytics')}
                className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#1764E8] dark:text-[#60A5FA] hover:underline cursor-pointer"
              >
                Full analytics <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead className="border-b border-[#E2E7EE] dark:border-[#233654] text-[12px] text-[#5A6B82] dark:text-[#93A4BD]">
                  <tr>
                    <th className="py-2.5 px-5 font-medium">Account</th>
                    <th className="py-2.5 px-4 font-medium">Handle</th>
                    <th className="py-2.5 px-4 font-medium text-right">Followers</th>
                    <th className="py-2.5 px-5 font-medium text-right">30d change</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E7EE] dark:divide-[#233654]">
                  {accounts.filter((a) => a.connected).map((acc) => (
                    <tr
                      key={acc.id}
                      className="hover:bg-[#F6F8FA] dark:hover:bg-[#182942]/60 transition-colors"
                    >
                      <td className="py-3 px-5">
                        <div className="flex items-center gap-2.5">
                          <NetworkIcon network={acc.network} className="w-4 h-4 shrink-0" />
                          <span className="font-medium text-[#111E33] dark:text-white whitespace-nowrap">
                            {acc.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#5A6B82] dark:text-[#93A4BD] whitespace-nowrap">
                        {acc.handle}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num font-medium text-[#111E33] dark:text-white">
                        {formatCompactNumber(acc.followers)}
                      </td>
                      <td className="py-3 px-5 text-right font-mono-num text-[#15803D] dark:text-[#4ADE80]">
                        +{acc.followerDeltaPct.toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Best Times Quick Schedule */}
          <section className="rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="font-display text-[15px] font-bold text-[#111E33] dark:text-white">
                  Recommended times to publish
                </h3>
                <p className="text-[12.5px] text-[#5A6B82] dark:text-[#93A4BD] mt-0.5">
                  Click any window to open the Composer pre-filled with that slot.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('analytics')}
                className="text-[12.5px] font-semibold text-[#1764E8] dark:text-[#60A5FA] hover:underline cursor-pointer"
              >
                See heatmap
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {RECOMMENDED_SLOTS.map((slot) => (
                <button
                  key={slot.label}
                  type="button"
                  onClick={() => handleQuickSlot(slot.dayOffset, slot.hour, slot.minute)}
                  className="p-3.5 rounded-lg border border-[#E2E7EE] dark:border-[#233654] bg-[#F6F8FA] dark:bg-[#0B1424] hover:border-[#FF4C46] text-left transition-colors cursor-pointer"
                >
                  <p className="font-mono-num text-[13px] font-semibold text-[#111E33] dark:text-white">
                    {slot.label}
                  </p>
                  <p className="text-[12px] text-[#5A6B82] dark:text-[#93A4BD] mt-0.5">
                    {slot.score}
                  </p>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Right column (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Pending Approvals */}
          <section className="rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654]">
            <div className="px-5 py-4 flex items-center justify-between border-b border-[#E2E7EE] dark:border-[#233654]">
              <h3 className="font-display text-[15px] font-bold text-[#111E33] dark:text-white">
                Needs approval
              </h3>
              <span className="font-mono-num text-[12px] font-semibold text-[#B45309] dark:text-[#FBBF24]">
                {pendingApprovals.length} pending
              </span>
            </div>
            <div className="divide-y divide-[#E2E7EE] dark:divide-[#233654]">
              {pendingApprovals.length === 0 ? (
                <p className="p-5 text-[13px] text-[#5A6B82] dark:text-[#93A4BD]">
                  All posts reviewed. Nothing waiting.
                </p>
              ) : (
                pendingApprovals.map((post) => (
                  <div key={post.id} className="p-4 space-y-2.5">
                    <button
                      type="button"
                      onClick={() => onOpenPost(post.id)}
                      className="text-left text-[13px] text-[#111E33] dark:text-white line-clamp-2 hover:text-[#1764E8] transition-colors cursor-pointer"
                    >
                      {post.content}
                    </button>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-num text-[11.5px] text-[#5A6B82] dark:text-[#93A4BD]">
                        {formatShortDateTime(post.scheduledAt)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onApprovePost(post.id)}
                        className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md bg-[#16A34A] hover:bg-[#15803D] text-white text-[11.5px] font-semibold cursor-pointer"
                      >
                        <CheckCircle2 className="w-3 h-3" /> Approve
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Unread Inbox Preview */}
          <section className="rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654]">
            <div className="px-5 py-4 flex items-center justify-between border-b border-[#E2E7EE] dark:border-[#233654]">
              <h3 className="font-display text-[15px] font-bold text-[#111E33] dark:text-white">
                Inbox awaiting reply
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('inbox')}
                className="text-[12.5px] font-semibold text-[#1764E8] dark:text-[#60A5FA] hover:underline cursor-pointer"
              >
                Open inbox
              </button>
            </div>
            <div className="divide-y divide-[#E2E7EE] dark:divide-[#233654]">
              {unreadThreads.length === 0 ? (
                <div className="p-5 flex items-center gap-2 text-[13px] text-[#5A6B82] dark:text-[#93A4BD]">
                  <Inbox className="w-4 h-4" /> Inbox zero reached.
                </div>
              ) : (
                unreadThreads.map((thr) => (
                  <button
                    key={thr.id}
                    type="button"
                    onClick={() => onOpenThread(thr.id)}
                    className="w-full p-4 text-left hover:bg-[#F6F8FA] dark:hover:bg-[#182942]/70 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#111E33] dark:text-white truncate">
                        <NetworkIcon network={thr.network} className="w-3.5 h-3.5 shrink-0" />
                        {thr.contactName}
                      </span>
                      <span className="font-mono-num text-[11px] text-[#5A6B82] dark:text-[#93A4BD] shrink-0">
                        {formatRelativeTime(thr.updatedAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-[12.5px] text-[#5A6B82] dark:text-[#93A4BD] line-clamp-2">
                      {thr.messages[thr.messages.length - 1]?.text}
                    </p>
                  </button>
                ))
              )}
            </div>
          </section>

          {/* Active Campaigns */}
          <section className="rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[15px] font-bold text-[#111E33] dark:text-white">
                Active campaigns
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('planner')}
                className="text-[12.5px] font-semibold text-[#1764E8] dark:text-[#60A5FA] hover:underline cursor-pointer"
              >
                Manage
              </button>
            </div>
            {campaigns.slice(0, 3).map((cmp) => {
              const count = posts.filter((p) => p.campaignId === cmp.id).length;
              const pub = posts.filter(
                (p) => p.campaignId === cmp.id && p.status === 'published'
              ).length;
              const pct = count > 0 ? Math.round((pub / count) * 100) : 0;
              return (
                <div key={cmp.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[13px]">
                    <span className="font-medium text-[#111E33] dark:text-white truncate">
                      {cmp.name}
                    </span>
                    <span className="font-mono-num text-[11.5px] text-[#5A6B82] dark:text-[#93A4BD] shrink-0">
                      {pub}/{count} sent
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#EBF0F5] dark:bg-[#182942] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${Math.max(pct, 6)}%`, backgroundColor: cmp.color }}
                    />
                  </div>
                </div>
              );
            })}
          </section>

          {/* Recent Activity */}
          <section className="rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] p-5">
            <h3 className="font-display text-[15px] font-bold text-[#111E33] dark:text-white mb-3">
              Recent activity
            </h3>
            <ul className="space-y-3">
              {activity.slice(0, 5).map((entry) => (
                <li key={entry.id} className="text-[12.5px] leading-snug">
                  <span className="font-semibold text-[#111E33] dark:text-white">
                    {entry.actor}
                  </span>{' '}
                  <span className="text-[#5A6B82] dark:text-[#93A4BD]">{entry.action}</span>{' '}
                  <span className="text-[#111E33] dark:text-[#CBD5E1] line-clamp-1">
                    {entry.target}
                  </span>
                  <span className="block font-mono-num text-[11px] text-[#7A8AA0] mt-0.5">
                    {formatRelativeTime(entry.timestamp)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
