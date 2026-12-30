import React, { useEffect, useRef, useState } from 'react';
import { CalendarDays, Inbox, Menu, Plus, Search, X } from 'lucide-react';
import { InboxThread, NavView, SocialPost } from '../types/hootsuite';
import { formatShortDateTime, STATUS_META } from '../utils/format';

interface TopBarProps {
  activeView: NavView;
  workspaceName: string;
  posts: SocialPost[];
  threads: InboxThread[];
  onOpenMobileMenu: () => void;
  onOpenComposer: () => void;
  onOpenPost: (postId: string) => void;
  onOpenThread: (threadId: string) => void;
}

const VIEW_TITLES: Record<NavView, { section: string; subtitle: string }> = {
  home: { section: 'Home', subtitle: 'Overview' },
  planner: { section: 'Planner', subtitle: 'Content calendar' },
  streams: { section: 'Streams', subtitle: 'Live monitoring' },
  inbox: { section: 'Inbox', subtitle: 'Unified messages' },
  analytics: { section: 'Analytics', subtitle: 'Performance reports' },
  listening: { section: 'Listening', subtitle: 'Brand intelligence' },
  library: { section: 'Library', subtitle: 'Assets & templates' },
  team: { section: 'Team', subtitle: 'Approvals & advocacy' },
  settings: { section: 'Settings', subtitle: 'Workspace & accounts' },
};

export function TopBar({
  activeView,
  workspaceName,
  posts,
  threads,
  onOpenMobileMenu,
  onOpenComposer,
  onOpenPost,
  onOpenThread,
}: TopBarProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const q = query.trim().toLowerCase();
  const matchedPosts = q
    ? posts
        .filter(
          (p) =>
            p.content.toLowerCase().includes(q) ||
            p.tags.some((t) => t.toLowerCase().includes(q))
        )
        .slice(0, 4)
    : [];
  const matchedThreads = q
    ? threads
        .filter(
          (t) =>
            t.contactName.toLowerCase().includes(q) ||
            t.contactHandle.toLowerCase().includes(q) ||
            t.messages.some((m) => m.text.toLowerCase().includes(q))
        )
        .slice(0, 3)
    : [];

  const meta = VIEW_TITLES[activeView];

  return (
    <header className="h-16 px-4 sm:px-6 flex items-center justify-between gap-4 bg-white dark:bg-[#111E33] border-b border-[#E2E7EE] dark:border-[#233654] shrink-0">
      {/* Left: Mobile menu + Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 -ml-1 rounded-lg text-[#5A6B82] hover:text-[#111E33] hover:bg-[#F0F3F7] dark:text-[#93A4BD] dark:hover:text-white dark:hover:bg-[#182942]"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline text-[#5A6B82] dark:text-[#93A4BD] whitespace-nowrap truncate max-w-[160px]">
            {workspaceName}
          </span>
          <span className="hidden sm:inline text-[#CBD5E1] dark:text-[#334B70]">/</span>
          <h1 className="font-display text-[16px] font-bold text-[#111E33] dark:text-white whitespace-nowrap">
            {meta.section}
          </h1>
          <span className="hidden md:inline text-[#CBD5E1] dark:text-[#334B70]">·</span>
          <span className="hidden md:inline text-[13px] text-[#5A6B82] dark:text-[#93A4BD] whitespace-nowrap">
            {meta.subtitle}
          </span>
        </div>
      </div>

      {/* Center: Quick Search */}
      <div ref={wrapRef} className="relative hidden sm:block flex-1 max-w-md">
        <div className="flex items-center gap-2 h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] focus-within:border-[#1764E8] dark:focus-within:border-[#4D8EFF] transition-colors">
          <Search className="w-4 h-4 text-[#5A6B82] dark:text-[#93A4BD] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            placeholder="Search posts, campaigns, or inbox..."
            className="w-full bg-transparent text-[13px] text-[#111E33] dark:text-white placeholder:text-[#7A8AA0] focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-[#5A6B82] hover:text-[#111E33] dark:hover:text-white"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <span className="font-mono-num text-[11px] text-[#7A8AA0] whitespace-nowrap">
              ⌘K
            </span>
          )}
        </div>

        {open && q.length > 0 && (
          <div className="absolute left-0 right-0 top-11 z-40 rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] shadow-xl overflow-hidden">
            {matchedPosts.length === 0 && matchedThreads.length === 0 ? (
              <p className="p-4 text-[13px] text-[#5A6B82] dark:text-[#93A4BD] text-center">
                No matches for “{query}”
              </p>
            ) : (
              <div className="max-h-80 overflow-y-auto divide-y divide-[#E2E7EE] dark:divide-[#233654]">
                {matchedPosts.length > 0 && (
                  <div className="p-2">
                    <p className="px-2 py-1 text-[11.5px] font-semibold text-[#5A6B82] dark:text-[#93A4BD]">
                      Posts
                    </p>
                    {matchedPosts.map((post) => (
                      <button
                        key={post.id}
                        type="button"
                        onClick={() => {
                          onOpenPost(post.id);
                          setOpen(false);
                          setQuery('');
                        }}
                        className="w-full flex items-start gap-2.5 p-2 rounded-lg text-left hover:bg-[#F6F8FA] dark:hover:bg-[#182942] transition-colors cursor-pointer"
                      >
                        <CalendarDays className="w-4 h-4 text-[#1764E8] shrink-0 mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] text-[#111E33] dark:text-white line-clamp-1">
                            {post.content}
                          </p>
                          <p className="text-[11.5px] text-[#5A6B82] dark:text-[#93A4BD]">
                            {STATUS_META[post.status].label} · {formatShortDateTime(post.scheduledAt)}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {matchedThreads.length > 0 && (
                  <div className="p-2">
                    <p className="px-2 py-1 text-[11.5px] font-semibold text-[#5A6B82] dark:text-[#93A4BD]">
                      Inbox messages
                    </p>
                    {matchedThreads.map((thr) => (
                      <button
                        key={thr.id}
                        type="button"
                        onClick={() => {
                          onOpenThread(thr.id);
                          setOpen(false);
                          setQuery('');
                        }}
                        className="w-full flex items-start gap-2.5 p-2 rounded-lg text-left hover:bg-[#F6F8FA] dark:hover:bg-[#182942] transition-colors cursor-pointer"
                      >
                        <Inbox className="w-4 h-4 text-[#FF4C46] shrink-0 mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] font-medium text-[#111E33] dark:text-white truncate">
                            {thr.contactName}
                          </p>
                          <p className="text-[11.5px] text-[#5A6B82] dark:text-[#93A4BD] line-clamp-1">
                            {thr.messages[thr.messages.length - 1]?.text}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right: Primary action */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onOpenComposer}
          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#0B1F3A] hover:bg-[#132C4E] dark:bg-[#FF4C46] dark:hover:bg-[#E63B35] text-white text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New post
        </button>
      </div>
    </header>
  );
}
