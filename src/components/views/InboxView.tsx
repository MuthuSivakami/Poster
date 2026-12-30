import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  MessageSquareText,
  RotateCcw,
  Search,
  Send,
  StickyNote,
  UserCheck,
} from 'lucide-react';
import {
  InboxMessageType,
  InboxThread,
  SavedReply,
  SocialNetwork,
  TeamMember,
} from '../../types/hootsuite';
import {
  formatCompactNumber,
  formatRelativeTime,
  NETWORK_META,
} from '../../utils/format';
import { NetworkIcon } from '../NetworkIcon';

type InboxFilter = 'all' | 'mine' | 'unassigned' | 'resolved';

interface InboxViewProps {
  threads: InboxThread[];
  team: TeamMember[];
  savedReplies: SavedReply[];
  currentUserId: string;
  selectedThreadId: string | null;
  onSelectThread: (id: string) => void;
  onSendReply: (threadId: string, text: string) => void;
  onToggleResolved: (threadId: string) => void;
  onAssignThread: (threadId: string, memberId: string | null) => void;
  onAddInternalNote: (threadId: string, note: string) => void;
}

export function InboxView({
  threads,
  team,
  savedReplies,
  currentUserId,
  selectedThreadId,
  onSelectThread,
  onSendReply,
  onToggleResolved,
  onAssignThread,
  onAddInternalNote,
}: InboxViewProps) {
  const [filter, setFilter] = useState<InboxFilter>('all');
  const [networkFilter, setNetworkFilter] = useState<SocialNetwork | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<InboxMessageType | 'all'>('all');
  const [search, setSearch] = useState('');
  const [replyText, setReplyText] = useState('');
  const [showSavedReplies, setShowSavedReplies] = useState(false);
  const [noteText, setNoteText] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return threads
      .filter((t) => {
        if (filter === 'mine' && (t.assignedToId !== currentUserId || t.status === 'resolved'))
          return false;
        if (filter === 'unassigned' && (t.assignedToId !== null || t.status === 'resolved'))
          return false;
        if (filter === 'resolved' && t.status !== 'resolved') return false;
        if (filter === 'all' && t.status === 'resolved') return false;
        if (networkFilter !== 'all' && t.network !== networkFilter) return false;
        if (typeFilter !== 'all' && t.type !== typeFilter) return false;
        if (
          q &&
          !t.contactName.toLowerCase().includes(q) &&
          !t.contactHandle.toLowerCase().includes(q) &&
          !t.messages.some((m) => m.text.toLowerCase().includes(q))
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [threads, filter, networkFilter, typeFilter, search, currentUserId]);

  const activeThread =
    threads.find((t) => t.id === selectedThreadId) ?? filtered[0] ?? null;

  const counts = {
    all: threads.filter((t) => t.status === 'open').length,
    mine: threads.filter((t) => t.status === 'open' && t.assignedToId === currentUserId).length,
    unassigned: threads.filter((t) => t.status === 'open' && t.assignedToId === null).length,
    resolved: threads.filter((t) => t.status === 'resolved').length,
  };

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !replyText.trim()) return;
    onSendReply(activeThread.id, replyText.trim());
    setReplyText('');
    setShowSavedReplies(false);
  };

  return (
    <div className="h-full flex flex-col lg:flex-row bg-white dark:bg-[#111E33] overflow-hidden">
      {/* Left Conversation Queue */}
      <aside className="w-full lg:w-[340px] shrink-0 border-b lg:border-b-0 lg:border-r border-[#E2E7EE] dark:border-[#233654] flex flex-col max-h-[42vh] lg:max-h-full">
        {/* Filter Tabs */}
        <div className="p-3 border-b border-[#E2E7EE] dark:border-[#233654] space-y-2.5 shrink-0">
          <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-[#F0F3F7] dark:bg-[#0B1424]">
            {(
              [
                ['all', 'Open'],
                ['mine', 'Mine'],
                ['unassigned', 'New'],
                ['resolved', 'Done'],
              ] as Array<[InboxFilter, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`py-1.5 rounded-md text-[11.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  filter === key
                    ? 'bg-white dark:bg-[#1E3352] text-[#111E33] dark:text-white shadow-sm'
                    : 'text-[#5A6B82] dark:text-[#93A4BD]'
                }`}
              >
                {label} <span className="font-mono-num opacity-75">{counts[key]}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-[#7A8AA0] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search conversations..."
                className="w-full h-8 pl-8 pr-2.5 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[12.5px] text-[#111E33] dark:text-white focus:outline-none focus:border-[#1764E8]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <select
              value={networkFilter}
              onChange={(e) => setNetworkFilter(e.target.value as SocialNetwork | 'all')}
              className="h-7 px-2 rounded-md bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[11.5px] text-[#111E33] dark:text-white"
            >
              <option value="all">All channels</option>
              {(['instagram', 'x', 'linkedin', 'facebook', 'tiktok'] as SocialNetwork[]).map((n) => (
                <option key={n} value={n}>
                  {NETWORK_META[n].label}
                </option>
              ))}
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as InboxMessageType | 'all')}
              className="h-7 px-2 rounded-md bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[11.5px] text-[#111E33] dark:text-white"
            >
              <option value="all">All types</option>
              <option value="dm">Direct message</option>
              <option value="comment">Comment</option>
              <option value="mention">Mention</option>
              <option value="review">Review</option>
            </select>
          </div>
        </div>

        {/* Thread List */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#E2E7EE] dark:divide-[#233654]">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-[13px] text-[#5A6B82] dark:text-[#93A4BD]">
              No conversations in this view.
            </div>
          ) : (
            filtered.map((thr) => {
              const selected = activeThread?.id === thr.id;
              const lastMsg = thr.messages[thr.messages.length - 1];
              const assignee = team.find((m) => m.id === thr.assignedToId);
              return (
                <button
                  key={thr.id}
                  type="button"
                  onClick={() => onSelectThread(thr.id)}
                  className={`w-full p-3.5 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#E6F0FA]/70 dark:bg-[#162947]'
                      : 'hover:bg-[#F6F8FA] dark:hover:bg-[#182942]/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <NetworkIcon network={thr.network} className="w-3.5 h-3.5 shrink-0" />
                      <span
                        className={`text-[13px] truncate ${
                          thr.unread
                            ? 'font-bold text-[#111E33] dark:text-white'
                            : 'font-semibold text-[#334155] dark:text-[#CBD5E1]'
                        }`}
                      >
                        {thr.contactName}
                      </span>
                    </div>
                    <span className="font-mono-num text-[11px] text-[#5A6B82] dark:text-[#93A4BD] shrink-0">
                      {formatRelativeTime(thr.updatedAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-[12.5px] text-[#5A6B82] dark:text-[#93A4BD] line-clamp-2">
                    {lastMsg?.sender === 'agent' ? 'You: ' : ''}
                    {lastMsg?.text}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#7A8AA0]">
                    <span className="capitalize">
                      {thr.type}
                      {thr.unread ? ' · Unread' : ''}
                    </span>
                    <span>{assignee ? assignee.name.split(' ')[0] : 'Unassigned'}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Active Conversation Center */}
      {!activeThread ? (
        <div className="flex-1 flex items-center justify-center p-8 text-[#5A6B82] dark:text-[#93A4BD] text-[14px]">
          Select a conversation to view and reply.
        </div>
      ) : (
        <div className="flex-1 flex flex-col lg:flex-row min-w-0 overflow-hidden">
          {/* Messages Pane */}
          <div className="flex-1 flex flex-col min-w-0 bg-[#F6F8FA] dark:bg-[#0B1424]">
            {/* Thread Header */}
            <div className="px-4 sm:px-5 h-14 flex items-center justify-between gap-3 bg-white dark:bg-[#111E33] border-b border-[#E2E7EE] dark:border-[#233654] shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-[#0B1F3A] text-white flex items-center justify-center text-[11px] font-bold shrink-0">
                  {activeThread.contactInitials}
                </div>
                <div className="min-w-0">
                  <p className="text-[13.5px] font-bold text-[#111E33] dark:text-white truncate">
                    {activeThread.contactName}
                  </p>
                  <p className="text-[11.5px] text-[#5A6B82] dark:text-[#93A4BD] truncate">
                    {activeThread.contactHandle} · {NETWORK_META[activeThread.network].label} {activeThread.type}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="hidden sm:flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-[#5A6B82]" />
                  <select
                    value={activeThread.assignedToId ?? ''}
                    onChange={(e) =>
                      onAssignThread(activeThread.id, e.target.value || null)
                    }
                    className="h-8 px-2 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[12px] text-[#111E33] dark:text-white"
                  >
                    <option value="">Unassigned</option>
                    {team.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleResolved(activeThread.id)}
                  className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-[12px] font-semibold cursor-pointer whitespace-nowrap ${
                    activeThread.status === 'resolved'
                      ? 'border border-[#E2E7EE] dark:border-[#233654] text-[#111E33] dark:text-white bg-white dark:bg-[#182942]'
                      : 'bg-[#16A34A] hover:bg-[#15803D] text-white'
                  }`}
                >
                  {activeThread.status === 'resolved' ? (
                    <>
                      <RotateCcw className="w-3.5 h-3.5" /> Reopen
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" /> Resolve
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Message History */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5">
              {activeThread.messages.map((msg) => {
                const isAgent = msg.sender === 'agent';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isAgent ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[82%] rounded-xl px-4 py-2.5 text-[13.5px] leading-relaxed ${
                        isAgent
                          ? 'bg-[#0B1F3A] dark:bg-[#1764E8] text-white'
                          : 'bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] text-[#111E33] dark:text-[#EDF2F7]'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="mt-1 text-[11px] text-[#7A8AA0] px-1">
                      {msg.authorName} · {formatRelativeTime(msg.timestamp)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Reply Composer */}
            <div className="p-3.5 bg-white dark:bg-[#111E33] border-t border-[#E2E7EE] dark:border-[#233654] shrink-0 space-y-2 relative">
              {showSavedReplies && (
                <div className="absolute left-3.5 right-3.5 bottom-full mb-2 rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] shadow-xl overflow-hidden z-20">
                  <div className="px-3.5 py-2 border-b border-[#E2E7EE] dark:border-[#233654] text-[12px] font-semibold text-[#111E33] dark:text-white">
                    Insert saved reply
                  </div>
                  <div className="max-h-52 overflow-y-auto divide-y divide-[#E2E7EE] dark:divide-[#233654]">
                    {savedReplies.map((sr) => (
                      <button
                        key={sr.id}
                        type="button"
                        onClick={() => {
                          setReplyText((prev) => `${prev}${prev ? ' ' : ''}${sr.content}`);
                          setShowSavedReplies(false);
                        }}
                        className="w-full p-3 text-left hover:bg-[#F6F8FA] dark:hover:bg-[#182942] cursor-pointer"
                      >
                        <p className="text-[12.5px] font-semibold text-[#111E33] dark:text-white">
                          {sr.title}{' '}
                          <span className="font-mono-num font-normal text-[#7A8AA0] ml-1">
                            {sr.shortcut}
                          </span>
                        </p>
                        <p className="text-[12px] text-[#5A6B82] dark:text-[#93A4BD] line-clamp-1 mt-0.5">
                          {sr.content}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <form onSubmit={handleReplySubmit} className="space-y-2">
                <textarea
                  rows={2}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                      handleReplySubmit(e);
                    }
                  }}
                  placeholder={`Reply to ${activeThread.contactName} on ${NETWORK_META[activeThread.network].label}...`}
                  className="w-full p-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13.5px] text-[#111E33] dark:text-white focus:outline-none focus:border-[#1764E8] resize-none"
                />
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setShowSavedReplies((v) => !v)}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#E2E7EE] dark:border-[#233654] text-[12px] font-medium text-[#111E33] dark:text-white hover:bg-[#F6F8FA] dark:hover:bg-[#182942] cursor-pointer"
                  >
                    <MessageSquareText className="w-3.5 h-3.5" />
                    Saved replies
                  </button>
                  <button
                    type="submit"
                    disabled={!replyText.trim()}
                    className="inline-flex items-center gap-1.5 h-8 px-4 rounded-lg bg-[#FF4C46] hover:bg-[#E63B35] disabled:opacity-45 text-white text-[12.5px] font-semibold cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Send reply
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right Contact Profile & Internal Notes */}
          <aside className="hidden xl:flex w-[280px] shrink-0 flex-col border-l border-[#E2E7EE] dark:border-[#233654] bg-white dark:bg-[#111E33] p-5 space-y-5 overflow-y-auto">
            <div className="text-center space-y-1.5 pb-4 border-b border-[#E2E7EE] dark:border-[#233654]">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#0B1F3A] text-white flex items-center justify-center text-sm font-bold">
                {activeThread.contactInitials}
              </div>
              <h3 className="font-display text-[15px] font-bold text-[#111E33] dark:text-white">
                {activeThread.contactName}
              </h3>
              <p className="text-[12px] text-[#5A6B82] dark:text-[#93A4BD]">
                {activeThread.contactHandle}
              </p>
            </div>

            <dl className="space-y-2.5 text-[12.5px]">
              <div className="flex justify-between">
                <dt className="text-[#5A6B82] dark:text-[#93A4BD]">Followers</dt>
                <dd className="font-mono-num font-semibold text-[#111E33] dark:text-white">
                  {formatCompactNumber(activeThread.contactFollowers)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#5A6B82] dark:text-[#93A4BD]">Location</dt>
                <dd className="text-[#111E33] dark:text-white">{activeThread.contactLocation}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#5A6B82] dark:text-[#93A4BD]">Sentiment</dt>
                <dd className="capitalize font-medium text-[#111E33] dark:text-white">
                  {activeThread.contactSentiment}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#5A6B82] dark:text-[#93A4BD]">Tags</dt>
                <dd className="text-right text-[#111E33] dark:text-white">
                  {activeThread.tags.join(' · ') || '—'}
                </dd>
              </div>
            </dl>

            <div className="pt-4 border-t border-[#E2E7EE] dark:border-[#233654] space-y-2.5">
              <div className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#111E33] dark:text-white">
                <StickyNote className="w-3.5 h-3.5" />
                Internal notes
              </div>
              {activeThread.internalNotes.length === 0 ? (
                <p className="text-[12px] text-[#7A8AA0]">No internal notes yet.</p>
              ) : (
                <ul className="space-y-2">
                  {activeThread.internalNotes.map((n, i) => (
                    <li
                      key={i}
                      className="p-2.5 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[12px] text-[#111E33] dark:text-[#CBD5E1]"
                    >
                      {n}
                    </li>
                  ))}
                </ul>
              )}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!noteText.trim()) return;
                  onAddInternalNote(activeThread.id, noteText.trim());
                  setNoteText('');
                }}
                className="flex flex-col gap-1.5 pt-1"
              >
                <input
                  type="text"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Add private team note..."
                  className="h-8 px-2.5 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[12px] text-[#111E33] dark:text-white focus:outline-none focus:border-[#1764E8]"
                />
                <button
                  type="submit"
                  className="h-7 rounded-md bg-[#0B1F3A] dark:bg-[#1E3A64] text-white text-[11.5px] font-semibold cursor-pointer"
                >
                  Save note
                </button>
              </form>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
