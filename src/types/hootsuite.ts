export type SocialNetwork =
  | 'instagram'
  | 'x'
  | 'linkedin'
  | 'facebook'
  | 'tiktok'
  | 'youtube';

export type NavView =
  | 'home'
  | 'planner'
  | 'streams'
  | 'inbox'
  | 'analytics'
  | 'listening'
  | 'library'
  | 'team'
  | 'settings';

export type PostStatus =
  | 'published'
  | 'scheduled'
  | 'draft'
  | 'pending_approval'
  | 'rejected';

export interface SocialAccount {
  id: string;
  network: SocialNetwork;
  name: string;
  handle: string;
  avatarUrl?: string;
  initials: string;
  followers: number;
  followerDeltaPct: number;
  connected: boolean;
  accentColor: string;
}

export interface PostMetrics {
  impressions: number;
  reach: number;
  engagements: number;
  likes: number;
  comments: number;
  shares: number;
  clicks: number;
  saves: number;
}

export interface SocialPost {
  id: string;
  content: string;
  accountIds: string[];
  status: PostStatus;
  scheduledAt: string; // ISO string
  publishedAt?: string;
  mediaUrls: string[];
  mediaAlt?: string;
  shortLink?: string;
  originalUrl?: string;
  utmCampaign?: string;
  firstComment?: string;
  campaignId?: string;
  tags: string[];
  internalNote?: string;
  authorId: string;
  approvedById?: string;
  rejectionReason?: string;
  metrics?: PostMetrics;
  createdAt: string;
  updatedAt: string;
}

export interface Campaign {
  id: string;
  name: string;
  description: string;
  color: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  goal: string;
  status: 'active' | 'planned' | 'completed';
}

export type InboxMessageType = 'dm' | 'comment' | 'mention' | 'review';
export type InboxStatus = 'open' | 'resolved';

export interface ThreadMessage {
  id: string;
  sender: 'contact' | 'agent';
  authorName: string;
  text: string;
  timestamp: string;
}

export interface InboxThread {
  id: string;
  accountId: string;
  network: SocialNetwork;
  type: InboxMessageType;
  status: InboxStatus;
  unread: boolean;
  contactName: string;
  contactHandle: string;
  contactFollowers: number;
  contactLocation: string;
  contactInitials: string;
  contactSentiment: 'positive' | 'neutral' | 'negative';
  assignedToId: string | null;
  tags: string[];
  internalNotes: string[];
  messages: ThreadMessage[];
  updatedAt: string;
}

export type StreamColumnType =
  | 'my_posts'
  | 'mentions'
  | 'scheduled'
  | 'hashtag'
  | 'competitor';

export interface StreamItem {
  id: string;
  authorName: string;
  authorHandle: string;
  authorInitials: string;
  network: SocialNetwork;
  text: string;
  mediaUrl?: string;
  timestamp: string;
  likes: number;
  reposts: number;
  replies: number;
  liked?: boolean;
  reposted?: boolean;
  bookmarked?: boolean;
  inlineReplies?: Array<{ id: string; author: string; text: string; timestamp: string }>;
}

export interface StreamColumn {
  id: string;
  title: string;
  network: SocialNetwork;
  type: StreamColumnType;
  query?: string;
  accountId?: string;
  items: StreamItem[];
}

export interface StreamBoard {
  id: string;
  name: string;
  columns: StreamColumn[];
}

export interface ListeningKeyword {
  id: string;
  term: string;
  type: 'brand' | 'product' | 'competitor' | 'topic';
  volume: number;
  sentimentScore: number; // 0-100
  deltaPct: number;
}

export interface ListeningMention {
  id: string;
  keywordId: string;
  network: SocialNetwork;
  authorName: string;
  authorHandle: string;
  text: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  reach: number;
  timestamp: string;
}

export interface LibraryAsset {
  id: string;
  title: string;
  url: string;
  category: 'product' | 'campaign' | 'events' | 'team' | 'uploaded';
  aspect: string;
  tags: string[];
  addedAt: string;
}

export interface CopyTemplate {
  id: string;
  name: string;
  category: string;
  content: string;
  networks: SocialNetwork[];
}

export interface SavedReply {
  id: string;
  title: string;
  shortcut: string;
  content: string;
}

export interface HashtagSet {
  id: string;
  name: string;
  tags: string[];
}

export type TeamRole = 'Admin' | 'Editor' | 'Contributor' | 'Viewer';

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: TeamRole;
  initials: string;
  avatarUrl?: string;
  title: string;
}

export interface AdvocacyItem {
  id: string;
  title: string;
  content: string;
  network: SocialNetwork;
  mediaUrl?: string;
  sharesCount: number;
  suggestedBy: string;
  postedAt: string;
}

export interface ActivityEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
}

export interface WorkspaceSettings {
  workspaceName: string;
  timezone: string;
  requireApproval: boolean;
  defaultUtmSource: string;
  theme: 'light' | 'dark';
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'info' | 'success' | 'warning';
}

export interface ComposerDraftInput {
  postId?: string;
  content?: string;
  accountIds?: string[];
  mediaUrls?: string[];
  scheduledAt?: string;
  campaignId?: string;
  originalUrl?: string;
  tags?: string[];
}
