/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { CheckCircle2, Info } from 'lucide-react';
import {
  ActivityEntry,
  AdvocacyItem,
  Campaign,
  ComposerDraftInput,
  CopyTemplate,
  HashtagSet,
  InboxThread,
  LibraryAsset,
  ListeningKeyword,
  ListeningMention,
  NavView,
  PostStatus,
  SavedReply,
  SocialAccount,
  SocialNetwork,
  SocialPost,
  StreamBoard,
  StreamColumnType,
  TeamMember,
  TeamRole,
  ToastMessage,
  WorkspaceSettings,
} from './types/hootsuite';
import {
  INITIAL_ACCOUNTS,
  INITIAL_ACTIVITY,
  INITIAL_ADVOCACY,
  INITIAL_ASSETS,
  INITIAL_CAMPAIGNS,
  INITIAL_HASHTAG_SETS,
  INITIAL_INBOX,
  INITIAL_KEYWORDS,
  INITIAL_MENTIONS,
  INITIAL_POSTS,
  INITIAL_SAVED_REPLIES,
  INITIAL_SETTINGS,
  INITIAL_STREAMS,
  INITIAL_TEAM,
  INITIAL_TEMPLATES,
} from './data/seedData';
import { NETWORK_META, uid } from './utils/format';
import { SidebarNav } from './components/SidebarNav';
import { TopBar } from './components/TopBar';
import { ComposerModal } from './components/ComposerModal';
import { BulkComposerModal } from './components/BulkComposerModal';
import { PostDetailDrawer } from './components/PostDetailDrawer';
import { HomeView } from './components/views/HomeView';
import { PlannerView } from './components/views/PlannerView';
import { StreamsView } from './components/views/StreamsView';
import { InboxView } from './components/views/InboxView';
import { AnalyticsView } from './components/views/AnalyticsView';
import { ListeningView } from './components/views/ListeningView';
import { LibraryView } from './components/views/LibraryView';
import { TeamView } from './components/views/TeamView';
import { SettingsView } from './components/views/SettingsView';

const STORAGE_KEY = 'hootsuite_workspace_v1';

interface PersistedState {
  settings: WorkspaceSettings;
  accounts: SocialAccount[];
  posts: SocialPost[];
  campaigns: Campaign[];
  threads: InboxThread[];
  boards: StreamBoard[];
  keywords: ListeningKeyword[];
  mentions: ListeningMention[];
  assets: LibraryAsset[];
  templates: CopyTemplate[];
  savedReplies: SavedReply[];
  hashtagSets: HashtagSet[];
  team: TeamMember[];
  advocacy: AdvocacyItem[];
  activity: ActivityEntry[];
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.posts && parsed.accounts && parsed.settings) {
        return {
          settings: { ...INITIAL_SETTINGS, ...parsed.settings },
          accounts: parsed.accounts,
          posts: parsed.posts,
          campaigns: parsed.campaigns ?? INITIAL_CAMPAIGNS,
          threads: parsed.threads ?? INITIAL_INBOX,
          boards: parsed.boards ?? INITIAL_STREAMS,
          keywords: parsed.keywords ?? INITIAL_KEYWORDS,
          mentions: parsed.mentions ?? INITIAL_MENTIONS,
          assets: parsed.assets ?? INITIAL_ASSETS,
          templates: parsed.templates ?? INITIAL_TEMPLATES,
          savedReplies: parsed.savedReplies ?? INITIAL_SAVED_REPLIES,
          hashtagSets: parsed.hashtagSets ?? INITIAL_HASHTAG_SETS,
          team: parsed.team ?? INITIAL_TEAM,
          advocacy: parsed.advocacy ?? INITIAL_ADVOCACY,
          activity: parsed.activity ?? INITIAL_ACTIVITY,
        };
      }
    }
  } catch {
    // ignore corrupted localStorage and fall back to seed state
  }
  return {
    settings: INITIAL_SETTINGS,
    accounts: INITIAL_ACCOUNTS,
    posts: INITIAL_POSTS,
    campaigns: INITIAL_CAMPAIGNS,
    threads: INITIAL_INBOX,
    boards: INITIAL_STREAMS,
    keywords: INITIAL_KEYWORDS,
    mentions: INITIAL_MENTIONS,
    assets: INITIAL_ASSETS,
    templates: INITIAL_TEMPLATES,
    savedReplies: INITIAL_SAVED_REPLIES,
    hashtagSets: INITIAL_HASHTAG_SETS,
    team: INITIAL_TEAM,
    advocacy: INITIAL_ADVOCACY,
    activity: INITIAL_ACTIVITY,
  };
}

export default function App() {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [activeView, setActiveView] = useState<NavView>('home');
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [composerOpen, setComposerOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<SocialPost | null>(null);
  const [composerSeed, setComposerSeed] = useState<ComposerDraftInput | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const currentUser = state.team[0] ?? INITIAL_TEAM[0];

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors on huge uploaded base64 images
    }
  }, [state]);

  // Apply Tailwind v4 dark class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.theme]);

  // Quick shortcut 'n' to open Composer when not typing
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!e.metaKey && !e.ctrlKey && e.key.toLowerCase() === 'n' && !composerOpen) {
        e.preventDefault();
        openComposer();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [composerOpen]);

  const notify = (text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = uid('toast');
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const pushActivity = (action: string, target: string): ActivityEntry => ({
    id: uid('act'),
    actor: currentUser.name,
    action,
    target: target.slice(0, 68),
    timestamp: new Date().toISOString(),
  });

  const openComposer = (input?: ComposerDraftInput, postToEdit?: SocialPost) => {
    setEditingPost(postToEdit ?? null);
    setComposerSeed(input ?? null);
    setComposerOpen(true);
  };

  const handleSavePost = (payload: {
    id?: string;
    content: string;
    accountIds: string[];
    status: PostStatus;
    scheduledAt: string;
    mediaUrls: string[];
    mediaAlt?: string;
    shortLink?: string;
    originalUrl?: string;
    utmCampaign?: string;
    firstComment?: string;
    campaignId?: string;
    tags: string[];
    internalNote?: string;
  }) => {
    const now = new Date().toISOString();
    if (payload.id) {
      setState((prev) => ({
        ...prev,
        posts: prev.posts.map((p) =>
          p.id === payload.id
            ? {
                ...p,
                ...payload,
                publishedAt: payload.status === 'published' ? now : p.publishedAt,
                updatedAt: now,
              }
            : p
        ),
        activity: [pushActivity('updated post', payload.content), ...prev.activity].slice(0, 20),
      }));
      notify('Post updated');
    } else {
      const newPost: SocialPost = {
        id: uid('post'),
        content: payload.content,
        accountIds: payload.accountIds,
        status: payload.status,
        scheduledAt: payload.scheduledAt,
        publishedAt: payload.status === 'published' ? now : undefined,
        mediaUrls: payload.mediaUrls,
        mediaAlt: payload.mediaAlt,
        shortLink: payload.shortLink,
        originalUrl: payload.originalUrl,
        utmCampaign: payload.utmCampaign,
        firstComment: payload.firstComment,
        campaignId: payload.campaignId,
        tags: payload.tags,
        internalNote: payload.internalNote,
        authorId: currentUser.id,
        metrics:
          payload.status === 'published'
            ? {
                impressions: 120,
                reach: 96,
                engagements: 14,
                likes: 11,
                comments: 2,
                shares: 1,
                clicks: 4,
                saves: 0,
              }
            : undefined,
        createdAt: now,
        updatedAt: now,
      };
      const label =
        payload.status === 'published'
          ? 'published post'
          : payload.status === 'scheduled'
          ? 'scheduled post'
          : payload.status === 'pending_approval'
          ? 'submitted for approval'
          : 'saved draft';
      setState((prev) => ({
        ...prev,
        posts: [newPost, ...prev.posts],
        activity: [pushActivity(label, payload.content), ...prev.activity].slice(0, 20),
      }));
      notify(
        payload.status === 'published'
          ? 'Post published'
          : payload.status === 'scheduled'
          ? 'Post scheduled to Planner'
          : payload.status === 'pending_approval'
          ? 'Sent to Approvals queue'
          : 'Draft saved'
      );
    }
    setComposerOpen(false);
    setEditingPost(null);
    setComposerSeed(null);
  };

  const handleBulkImport = (
    items: Array<{ content: string; scheduledAt: string; accountIds: string[] }>
  ) => {
    const now = new Date().toISOString();
    const created: SocialPost[] = items.map((item) => ({
      id: uid('post'),
      content: item.content,
      accountIds: item.accountIds,
      status: 'scheduled',
      scheduledAt: item.scheduledAt,
      mediaUrls: [],
      tags: ['bulk'],
      authorId: currentUser.id,
      createdAt: now,
      updatedAt: now,
    }));
    setState((prev) => ({
      ...prev,
      posts: [...created, ...prev.posts],
      activity: [
        pushActivity('bulk scheduled', `${created.length} posts imported`),
        ...prev.activity,
      ].slice(0, 20),
    }));
    setBulkOpen(false);
    notify(`${created.length} posts scheduled to Planner`);
  };

  const handleMovePostDate = (postId: string, newDateKey: string) => {
    const [y, m, d] = newDateKey.split('-').map(Number);
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) => {
        if (p.id !== postId) return p;
        const next = new Date(p.scheduledAt);
        next.setFullYear(y, m - 1, d);
        return { ...p, scheduledAt: next.toISOString(), updatedAt: new Date().toISOString() };
      }),
    }));
    notify(`Rescheduled to ${newDateKey}`);
  };

  const handleApprovePost = (postId: string) => {
    const post = state.posts.find((p) => p.id === postId);
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              status: 'scheduled',
              approvedById: currentUser.id,
              rejectionReason: undefined,
            }
          : p
      ),
      activity: [
        pushActivity('approved post', post?.content ?? 'Scheduled post'),
        ...prev.activity,
      ].slice(0, 20),
    }));
    notify('Post approved and scheduled');
  };

  const handleRejectPost = (postId: string, reason: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId ? { ...p, status: 'rejected', rejectionReason: reason } : p
      ),
    }));
    notify('Changes requested', 'info');
  };

  const handlePublishNow = (postId: string) => {
    const now = new Date().toISOString();
    const post = state.posts.find((p) => p.id === postId);
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              status: 'published',
              publishedAt: now,
              scheduledAt: now,
              metrics: p.metrics ?? {
                impressions: 240,
                reach: 198,
                engagements: 26,
                likes: 19,
                comments: 4,
                shares: 3,
                clicks: 9,
                saves: 2,
              },
            }
          : p
      ),
      activity: [
        pushActivity('published post', post?.content ?? 'Post'),
        ...prev.activity,
      ].slice(0, 20),
    }));
    setSelectedPostId(null);
    notify('Post published live');
  };

  const handleDeletePost = (postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.filter((p) => p.id !== postId),
    }));
    setSelectedPostId(null);
    notify('Post deleted', 'info');
  };

  const handleDuplicatePost = (post: SocialPost) => {
    const copyDate = new Date(post.scheduledAt);
    copyDate.setDate(copyDate.getDate() + 1);
    const dup: SocialPost = {
      ...post,
      id: uid('post'),
      status: 'draft',
      scheduledAt: copyDate.toISOString(),
      publishedAt: undefined,
      metrics: undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      posts: [dup, ...prev.posts],
    }));
    setSelectedPostId(dup.id);
    notify('Duplicated as draft');
  };

  const handleSendInboxReply = (threadId: string, text: string) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      threads: prev.threads.map((t) =>
        t.id === threadId
          ? {
              ...t,
              unread: false,
              updatedAt: now,
              messages: [
                ...t.messages,
                {
                  id: uid('msg'),
                  sender: 'agent',
                  authorName: currentUser.name,
                  text,
                  timestamp: now,
                },
              ],
            }
          : t
      ),
      activity: [pushActivity('replied in Inbox', text), ...prev.activity].slice(0, 20),
    }));
    notify('Reply sent');
  };

  const handleSelectThread = (threadId: string) => {
    setSelectedThreadId(threadId);
    setState((prev) => ({
      ...prev,
      threads: prev.threads.map((t) => (t.id === threadId ? { ...t, unread: false } : t)),
    }));
  };

  const unreadInboxCount = state.threads.filter((t) => t.unread && t.status === 'open').length;
  const pendingApprovalCount = state.posts.filter((p) => p.status === 'pending_approval').length;
  const selectedPost = state.posts.find((p) => p.id === selectedPostId) ?? null;

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-[#F6F8FA] dark:bg-[#0B1424] text-[#111E33] dark:text-[#EDF2F7]">
      <SidebarNav
        activeView={activeView}
        onSelectView={setActiveView}
        onOpenComposer={() => openComposer()}
        unreadInboxCount={unreadInboxCount}
        pendingApprovalCount={pendingApprovalCount}
        expanded={sidebarExpanded}
        onToggleExpand={() => setSidebarExpanded((v) => !v)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        theme={state.settings.theme}
        onToggleTheme={() =>
          setState((prev) => ({
            ...prev,
            settings: {
              ...prev.settings,
              theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
            },
          }))
        }
        currentUser={currentUser}
      />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <TopBar
          activeView={activeView}
          workspaceName={state.settings.workspaceName}
          posts={state.posts}
          threads={state.threads}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenComposer={() => openComposer()}
          onOpenPost={(id) => setSelectedPostId(id)}
          onOpenThread={(id) => {
            handleSelectThread(id);
            setActiveView('inbox');
          }}
        />

        <main
          className={`flex-1 min-h-0 ${
            activeView === 'inbox' || activeView === 'streams'
              ? 'overflow-hidden'
              : 'overflow-y-auto'
          }`}
        >
          {activeView === 'home' && (
            <HomeView
              currentUser={currentUser}
              accounts={state.accounts}
              posts={state.posts}
              campaigns={state.campaigns}
              threads={state.threads}
              activity={state.activity}
              onNavigate={setActiveView}
              onOpenComposer={(input) => openComposer(input)}
              onOpenPost={(id) => setSelectedPostId(id)}
              onOpenThread={(id) => {
                handleSelectThread(id);
                setActiveView('inbox');
              }}
              onApprovePost={handleApprovePost}
            />
          )}

          {activeView === 'planner' && (
            <PlannerView
              accounts={state.accounts}
              posts={state.posts}
              campaigns={state.campaigns}
              onOpenComposer={(input) => openComposer(input)}
              onOpenBulkComposer={() => setBulkOpen(true)}
              onOpenPost={(id) => setSelectedPostId(id)}
              onMovePostDate={handleMovePostDate}
              onAddCampaign={(cmp) => {
                setState((prev) => ({
                  ...prev,
                  campaigns: [{ ...cmp, id: uid('cmp') }, ...prev.campaigns],
                }));
                notify('Campaign created');
              }}
            />
          )}

          {activeView === 'streams' && (
            <StreamsView
              boards={state.boards}
              onAddBoard={(name) => {
                const newBoard: StreamBoard = {
                  id: uid('board'),
                  name,
                  columns: [],
                };
                setState((prev) => ({ ...prev, boards: [...prev.boards, newBoard] }));
                notify(`Board “${name}” created`);
              }}
              onAddColumn={(boardId, col) => {
                const seedItem = {
                  id: uid('si'),
                  authorName: col.query || NETWORK_META[col.network].label,
                  authorHandle: col.query || `@${col.network}feed`,
                  authorInitials: (col.title.slice(0, 2) || 'HS').toUpperCase(),
                  network: col.network,
                  text: `Live monitoring stream initialized for ${col.query || col.title}. New posts matching this filter will appear here in your workflow.`,
                  timestamp: new Date().toISOString(),
                  likes: 18,
                  reposts: 4,
                  replies: 2,
                };
                setState((prev) => ({
                  ...prev,
                  boards: prev.boards.map((b) =>
                    b.id === boardId
                      ? {
                          ...b,
                          columns: [
                            ...b.columns,
                            {
                              id: uid('col'),
                              title: col.title,
                              network: col.network,
                              type: col.type as StreamColumnType,
                              query: col.query,
                              items: [seedItem],
                            },
                          ],
                        }
                      : b
                  ),
                }));
                notify(`Stream “${col.title}” added`);
              }}
              onRemoveColumn={(boardId, colId) => {
                setState((prev) => ({
                  ...prev,
                  boards: prev.boards.map((b) =>
                    b.id === boardId
                      ? { ...b, columns: b.columns.filter((c) => c.id !== colId) }
                      : b
                  ),
                }));
              }}
              onMoveColumn={(boardId, colId, dir) => {
                setState((prev) => ({
                  ...prev,
                  boards: prev.boards.map((b) => {
                    if (b.id !== boardId) return b;
                    const idx = b.columns.findIndex((c) => c.id === colId);
                    const target = idx + dir;
                    if (idx < 0 || target < 0 || target >= b.columns.length) return b;
                    const next = [...b.columns];
                    const [moved] = next.splice(idx, 1);
                    next.splice(target, 0, moved);
                    return { ...b, columns: next };
                  }),
                }));
              }}
              onToggleReaction={(boardId, colId, itemId, field) => {
                setState((prev) => ({
                  ...prev,
                  boards: prev.boards.map((b) =>
                    b.id !== boardId
                      ? b
                      : {
                          ...b,
                          columns: b.columns.map((c) =>
                            c.id !== colId
                              ? c
                              : {
                                  ...c,
                                  items: c.items.map((it) => {
                                    if (it.id !== itemId) return it;
                                    const nextVal = !it[field];
                                    return {
                                      ...it,
                                      [field]: nextVal,
                                      likes:
                                        field === 'liked' ? it.likes + (nextVal ? 1 : -1) : it.likes,
                                      reposts:
                                        field === 'reposted'
                                          ? it.reposts + (nextVal ? 1 : -1)
                                          : it.reposts,
                                    };
                                  }),
                                }
                          ),
                        }
                  ),
                }));
              }}
              onInlineReply={(boardId, colId, itemId, text) => {
                setState((prev) => ({
                  ...prev,
                  boards: prev.boards.map((b) =>
                    b.id !== boardId
                      ? b
                      : {
                          ...b,
                          columns: b.columns.map((c) =>
                            c.id !== colId
                              ? c
                              : {
                                  ...c,
                                  items: c.items.map((it) =>
                                    it.id !== itemId
                                      ? it
                                      : {
                                          ...it,
                                          replies: it.replies + 1,
                                          inlineReplies: [
                                            ...(it.inlineReplies ?? []),
                                            {
                                              id: uid('ir'),
                                              author: currentUser.name.split(' ')[0],
                                              text,
                                              timestamp: new Date().toISOString(),
                                            },
                                          ],
                                        }
                                  ),
                                }
                          ),
                        }
                  ),
                }));
                notify('Reply posted');
              }}
              onOpenComposer={(input) => openComposer(input)}
            />
          )}

          {activeView === 'inbox' && (
            <InboxView
              threads={state.threads}
              team={state.team}
              savedReplies={state.savedReplies}
              currentUserId={currentUser.id}
              selectedThreadId={selectedThreadId}
              onSelectThread={handleSelectThread}
              onSendReply={handleSendInboxReply}
              onToggleResolved={(threadId) => {
                setState((prev) => ({
                  ...prev,
                  threads: prev.threads.map((t) =>
                    t.id === threadId
                      ? { ...t, status: t.status === 'resolved' ? 'open' : 'resolved', unread: false }
                      : t
                  ),
                }));
                notify('Conversation status updated');
              }}
              onAssignThread={(threadId, memberId) => {
                setState((prev) => ({
                  ...prev,
                  threads: prev.threads.map((t) =>
                    t.id === threadId ? { ...t, assignedToId: memberId } : t
                  ),
                }));
                notify('Assignment updated');
              }}
              onAddInternalNote={(threadId, note) => {
                setState((prev) => ({
                  ...prev,
                  threads: prev.threads.map((t) =>
                    t.id === threadId
                      ? { ...t, internalNotes: [...t.internalNotes, note] }
                      : t
                  ),
                }));
                notify('Internal note saved');
              }}
            />
          )}

          {activeView === 'analytics' && (
            <AnalyticsView
              accounts={state.accounts}
              posts={state.posts}
              theme={state.settings.theme}
              onOpenPost={(id) => setSelectedPostId(id)}
            />
          )}

          {activeView === 'listening' && (
            <ListeningView
              keywords={state.keywords}
              mentions={state.mentions}
              theme={state.settings.theme}
              onAddKeyword={(term, type) => {
                const newKw: ListeningKeyword = {
                  id: uid('kw'),
                  term,
                  type,
                  volume: 320,
                  sentimentScore: 78,
                  deltaPct: 8.4,
                };
                const seedMention: ListeningMention = {
                  id: uid('lm'),
                  keywordId: newKw.id,
                  network: 'x' as SocialNetwork,
                  authorName: 'Jordan Avery',
                  authorHandle: '@jordanavery',
                  text: `Hearing strong buzz around ${term} this week — definitely one to watch.`,
                  sentiment: 'positive',
                  reach: 6200,
                  timestamp: new Date().toISOString(),
                };
                setState((prev) => ({
                  ...prev,
                  keywords: [newKw, ...prev.keywords],
                  mentions: [seedMention, ...prev.mentions],
                }));
                notify(`Tracking “${term}”`);
              }}
              onRemoveKeyword={(id) => {
                setState((prev) => ({
                  ...prev,
                  keywords: prev.keywords.filter((k) => k.id !== id),
                }));
              }}
              onOpenComposer={(input) => openComposer(input)}
            />
          )}

          {activeView === 'library' && (
            <LibraryView
              assets={state.assets}
              templates={state.templates}
              hashtagSets={state.hashtagSets}
              onAddAsset={(asset) => {
                setState((prev) => ({ ...prev, assets: [asset, ...prev.assets] }));
                notify('Asset added to library');
              }}
              onRemoveAsset={(id) => {
                setState((prev) => ({
                  ...prev,
                  assets: prev.assets.filter((a) => a.id !== id),
                }));
              }}
              onAddTemplate={(tpl) => {
                setState((prev) => ({
                  ...prev,
                  templates: [{ ...tpl, id: uid('tpl') }, ...prev.templates],
                }));
                notify('Template saved');
              }}
              onRemoveTemplate={(id) => {
                setState((prev) => ({
                  ...prev,
                  templates: prev.templates.filter((t) => t.id !== id),
                }));
              }}
              onAddHashtagSet={(name, tags) => {
                setState((prev) => ({
                  ...prev,
                  hashtagSets: [{ id: uid('hs'), name, tags }, ...prev.hashtagSets],
                }));
                notify('Hashtag collection saved');
              }}
              onRemoveHashtagSet={(id) => {
                setState((prev) => ({
                  ...prev,
                  hashtagSets: prev.hashtagSets.filter((h) => h.id !== id),
                }));
              }}
              onOpenComposer={(input) => openComposer(input)}
            />
          )}

          {activeView === 'team' && (
            <TeamView
              posts={state.posts}
              team={state.team}
              advocacy={state.advocacy}
              onApprovePost={handleApprovePost}
              onRejectPost={handleRejectPost}
              onOpenPost={(id) => setSelectedPostId(id)}
              onAddMember={(member) => {
                setState((prev) => ({
                  ...prev,
                  team: [...prev.team, { ...member, id: uid('tm') }],
                }));
                notify(`${member.name} added to team`);
              }}
              onUpdateRole={(memberId, role: TeamRole) => {
                setState((prev) => ({
                  ...prev,
                  team: prev.team.map((m) => (m.id === memberId ? { ...m, role } : m)),
                }));
                notify('Role updated');
              }}
              onRemoveMember={(memberId) => {
                setState((prev) => ({
                  ...prev,
                  team: prev.team.filter((m) => m.id !== memberId),
                }));
              }}
              onShareAdvocacy={(item: AdvocacyItem) => {
                setState((prev) => ({
                  ...prev,
                  advocacy: prev.advocacy.map((a) =>
                    a.id === item.id ? { ...a, sharesCount: a.sharesCount + 1 } : a
                  ),
                }));
                notify(`Shared “${item.title}”`);
              }}
              onOpenComposer={(input) => openComposer(input)}
            />
          )}

          {activeView === 'settings' && (
            <SettingsView
              settings={state.settings}
              accounts={state.accounts}
              savedReplies={state.savedReplies}
              onUpdateSettings={(partial) =>
                setState((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, ...partial },
                }))
              }
              onToggleAccount={(id) =>
                setState((prev) => ({
                  ...prev,
                  accounts: prev.accounts.map((a) =>
                    a.id === id ? { ...a, connected: !a.connected } : a
                  ),
                }))
              }
              onAddAccount={(acc) => {
                setState((prev) => ({
                  ...prev,
                  accounts: [...prev.accounts, { ...acc, id: uid('acc') }],
                }));
                notify(`Connected ${acc.name}`);
              }}
              onRemoveAccount={(id) =>
                setState((prev) => ({
                  ...prev,
                  accounts: prev.accounts.filter((a) => a.id !== id),
                }))
              }
              onAddSavedReply={(reply) => {
                setState((prev) => ({
                  ...prev,
                  savedReplies: [...prev.savedReplies, { ...reply, id: uid('sr') }],
                }));
                notify('Saved reply added');
              }}
              onRemoveSavedReply={(id) =>
                setState((prev) => ({
                  ...prev,
                  savedReplies: prev.savedReplies.filter((s) => s.id !== id),
                }))
              }
              onResetWorkspace={() => {
                localStorage.removeItem(STORAGE_KEY);
                setState({
                  settings: INITIAL_SETTINGS,
                  accounts: INITIAL_ACCOUNTS,
                  posts: INITIAL_POSTS,
                  campaigns: INITIAL_CAMPAIGNS,
                  threads: INITIAL_INBOX,
                  boards: INITIAL_STREAMS,
                  keywords: INITIAL_KEYWORDS,
                  mentions: INITIAL_MENTIONS,
                  assets: INITIAL_ASSETS,
                  templates: INITIAL_TEMPLATES,
                  savedReplies: INITIAL_SAVED_REPLIES,
                  hashtagSets: INITIAL_HASHTAG_SETS,
                  team: INITIAL_TEAM,
                  advocacy: INITIAL_ADVOCACY,
                  activity: INITIAL_ACTIVITY,
                });
                notify('Workspace reset to sample data', 'info');
              }}
            />
          )}
        </main>
      </div>

      {/* Composer Studio Modal */}
      {composerOpen && (
        <ComposerModal
          accounts={state.accounts}
          campaigns={state.campaigns}
          assets={state.assets}
          hashtagSets={state.hashtagSets}
          settings={state.settings}
          editingPost={editingPost}
          initialInput={composerSeed}
          currentUserId={currentUser.id}
          onClose={() => {
            setComposerOpen(false);
            setEditingPost(null);
            setComposerSeed(null);
          }}
          onSavePost={handleSavePost}
          onAddUploadedAsset={(asset) =>
            setState((prev) => ({ ...prev, assets: [asset, ...prev.assets] }))
          }
        />
      )}

      {/* Bulk CSV Scheduler Modal */}
      {bulkOpen && (
        <BulkComposerModal
          accounts={state.accounts}
          onClose={() => setBulkOpen(false)}
          onImportPosts={handleBulkImport}
        />
      )}

      {/* Post Detail Side Drawer */}
      {selectedPost && (
        <PostDetailDrawer
          post={selectedPost}
          accounts={state.accounts}
          campaigns={state.campaigns}
          team={state.team}
          onClose={() => setSelectedPostId(null)}
          onEdit={(post) => {
            setSelectedPostId(null);
            openComposer(undefined, post);
          }}
          onDuplicate={handleDuplicatePost}
          onDelete={handleDeletePost}
          onPublishNow={handlePublishNow}
          onApprove={handleApprovePost}
          onReject={handleRejectPost}
        />
      )}

      {/* Toast Stack */}
      <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 pointer-events-none no-print">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B1F3A] text-white text-[13px] font-medium shadow-lg border border-white/10"
          >
            {t.tone === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" />
            ) : (
              <Info className="w-4 h-4 text-[#60A5FA] shrink-0" />
            )}
            <span>{t.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
