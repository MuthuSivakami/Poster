import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Edit3,
  Send,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { Campaign, SocialAccount, SocialPost, TeamMember } from '../types/hootsuite';
import {
  formatCompactNumber,
  formatShortDateTime,
  STATUS_META,
} from '../utils/format';
import { NetworkIcon, SafeImage } from './NetworkIcon';

interface PostDetailDrawerProps {
  post: SocialPost;
  accounts: SocialAccount[];
  campaigns: Campaign[];
  team: TeamMember[];
  onClose: () => void;
  onEdit: (post: SocialPost) => void;
  onDuplicate: (post: SocialPost) => void;
  onDelete: (postId: string) => void;
  onPublishNow: (postId: string) => void;
  onApprove: (postId: string) => void;
  onReject: (postId: string, reason: string) => void;
}

export function PostDetailDrawer({
  post,
  accounts,
  campaigns,
  team,
  onClose,
  onEdit,
  onDuplicate,
  onDelete,
  onPublishNow,
  onApprove,
  onReject,
}: PostDetailDrawerProps) {
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const postAccounts = accounts.filter((a) => post.accountIds.includes(a.id));
  const campaign = campaigns.find((c) => c.id === post.campaignId);
  const author = team.find((t) => t.id === post.authorId);
  const statusInfo = STATUS_META[post.status];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#0B1F3A]/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative w-full max-w-md h-full bg-white dark:bg-[#111E33] border-l border-[#E2E7EE] dark:border-[#233654] shadow-2xl flex flex-col">
        <div className="h-14 px-5 flex items-center justify-between border-b border-[#E2E7EE] dark:border-[#233654] shrink-0">
          <div className="flex items-center gap-2 text-[13px]">
            <span className={`font-semibold ${statusInfo.colorClass}`}>
              {statusInfo.label}
            </span>
            <span className="text-[#CBD5E1] dark:text-[#334B70]">·</span>
            <span className="font-mono-num text-[#5A6B82] dark:text-[#93A4BD]">
              {formatShortDateTime(post.scheduledAt)}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#5A6B82] hover:bg-[#F0F3F7] dark:hover:bg-[#182942] cursor-pointer"
            aria-label="Close post details"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Accounts */}
          <div className="flex flex-wrap items-center gap-3">
            {postAccounts.map((acc) => (
              <div key={acc.id} className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#111E33] dark:text-white">
                <NetworkIcon network={acc.network} className="w-4 h-4" />
                <span>{acc.name}</span>
              </div>
            ))}
          </div>

          {/* Post Media & Copy */}
          <div className="rounded-xl border border-[#E2E7EE] dark:border-[#233654] overflow-hidden">
            {post.mediaUrls.length > 0 && (
              <div className="aspect-[4/3] bg-[#F0F3F7] dark:bg-[#0B1424]">
                <SafeImage src={post.mediaUrls[0]} alt={post.mediaAlt || 'Post media'} />
              </div>
            )}
            <div className="p-4 text-[14px] leading-relaxed text-[#111E33] dark:text-[#EDF2F7] whitespace-pre-wrap">
              {post.content}
            </div>
          </div>

          {/* Approval workflow bar */}
          {post.status === 'pending_approval' && (
            <div className="p-4 rounded-xl bg-[#FEF9EC] dark:bg-[#2C2108] border border-[#F3D89A] dark:border-[#6A4D10] space-y-3">
              <p className="text-[13px] font-semibold text-[#92400E] dark:text-[#FBBF24]">
                This post is waiting for team approval.
              </p>
              {!rejectOpen ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onApprove(post.id)}
                    className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-[12.5px] font-semibold cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => setRejectOpen(true)}
                    className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#6A4D10] text-[12.5px] font-medium text-[#DC2626] cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Request changes
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Add feedback for the author..."
                    className="w-full h-9 px-3 rounded-lg bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onReject(post.id, rejectReason.trim() || 'Needs revision');
                        setRejectOpen(false);
                      }}
                      className="h-8 px-3 rounded-lg bg-[#DC2626] text-white text-[12px] font-semibold cursor-pointer"
                    >
                      Send feedback
                    </button>
                    <button
                      type="button"
                      onClick={() => setRejectOpen(false)}
                      className="h-8 px-3 text-[12px] text-[#5A6B82] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {post.rejectionReason && (
            <div className="p-3.5 rounded-lg bg-[#FEF2F2] dark:bg-[#2F1114] border border-[#FECACA] dark:border-[#7F1D1D] text-[12.5px] text-[#991B1B] dark:text-[#FCA5A5]">
              <span className="font-semibold">Feedback: </span>
              {post.rejectionReason}
            </div>
          )}

          {/* Performance metrics if published */}
          {post.metrics && (
            <div className="space-y-2">
              <h3 className="text-[12.5px] font-semibold text-[#111E33] dark:text-white">
                Performance
              </h3>
              <div className="grid grid-cols-3 gap-3 py-3 border-y border-[#E2E7EE] dark:border-[#233654]">
                <div>
                  <p className="text-[11.5px] text-[#5A6B82] dark:text-[#93A4BD]">Impressions</p>
                  <p className="font-mono-num text-[16px] font-semibold text-[#111E33] dark:text-white">
                    {formatCompactNumber(post.metrics.impressions)}
                  </p>
                </div>
                <div>
                  <p className="text-[11.5px] text-[#5A6B82] dark:text-[#93A4BD]">Engagements</p>
                  <p className="font-mono-num text-[16px] font-semibold text-[#111E33] dark:text-white">
                    {formatCompactNumber(post.metrics.engagements)}
                  </p>
                </div>
                <div>
                  <p className="text-[11.5px] text-[#5A6B82] dark:text-[#93A4BD]">Link clicks</p>
                  <p className="font-mono-num text-[16px] font-semibold text-[#111E33] dark:text-white">
                    {formatCompactNumber(post.metrics.clicks)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Quiet metadata table */}
          <dl className="space-y-2.5 text-[12.5px]">
            <div className="flex justify-between gap-4">
              <dt className="text-[#5A6B82] dark:text-[#93A4BD]">Author</dt>
              <dd className="font-medium text-[#111E33] dark:text-white">
                {author?.name ?? 'Team member'}
              </dd>
            </div>
            {campaign && (
              <div className="flex justify-between gap-4">
                <dt className="text-[#5A6B82] dark:text-[#93A4BD]">Campaign</dt>
                <dd className="font-medium text-[#111E33] dark:text-white">{campaign.name}</dd>
              </div>
            )}
            {post.shortLink && (
              <div className="flex justify-between gap-4">
                <dt className="text-[#5A6B82] dark:text-[#93A4BD]">Short link</dt>
                <dd className="font-mono-num text-[#1764E8] dark:text-[#60A5FA]">{post.shortLink}</dd>
              </div>
            )}
            {post.tags.length > 0 && (
              <div className="flex justify-between gap-4">
                <dt className="text-[#5A6B82] dark:text-[#93A4BD]">Tags</dt>
                <dd className="text-[#111E33] dark:text-white">{post.tags.join(' · ')}</dd>
              </div>
            )}
            {post.internalNote && (
              <div className="pt-2 border-t border-[#E2E7EE] dark:border-[#233654]">
                <dt className="text-[#5A6B82] dark:text-[#93A4BD] mb-1">Team note</dt>
                <dd className="text-[#111E33] dark:text-white">{post.internalNote}</dd>
              </div>
            )}
          </dl>
        </div>

        {/* Actions Footer */}
        <div className="p-4 border-t border-[#E2E7EE] dark:border-[#233654] space-y-2 shrink-0">
          {post.status !== 'published' && (
            <button
              type="button"
              onClick={() => onPublishNow(post.id)}
              className="w-full inline-flex items-center justify-center gap-2 h-9 rounded-lg bg-[#0B1F3A] hover:bg-[#132C4E] dark:bg-[#FF4C46] dark:hover:bg-[#E63B35] text-white text-[13px] font-semibold cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" /> Publish now
            </button>
          )}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => onEdit(post)}
              className="inline-flex items-center justify-center gap-1.5 h-9 rounded-lg border border-[#E2E7EE] dark:border-[#233654] text-[12.5px] font-medium text-[#111E33] dark:text-white hover:bg-[#F6F8FA] dark:hover:bg-[#182942] cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" /> Edit
            </button>
            <button
              type="button"
              onClick={() => onDuplicate(post)}
              className="inline-flex items-center justify-center gap-1.5 h-9 rounded-lg border border-[#E2E7EE] dark:border-[#233654] text-[12.5px] font-medium text-[#111E33] dark:text-white hover:bg-[#F6F8FA] dark:hover:bg-[#182942] cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" /> Duplicate
            </button>
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center justify-center gap-1.5 h-9 rounded-lg border border-[#E2E7EE] dark:border-[#233654] text-[12.5px] font-medium text-[#DC2626] hover:bg-[#FEF2F2] dark:hover:bg-[#2F1114] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onDelete(post.id)}
                className="inline-flex items-center justify-center h-9 rounded-lg bg-[#DC2626] text-white text-[12px] font-semibold cursor-pointer"
              >
                Confirm
              </button>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
