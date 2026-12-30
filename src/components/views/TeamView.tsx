import React, { useState } from 'react';
import {
  CheckCircle2,
  Plus,
  Share2,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import {
  AdvocacyItem,
  ComposerDraftInput,
  SocialPost,
  TeamMember,
  TeamRole,
} from '../../types/hootsuite';
import { formatRelativeTime, formatShortDateTime } from '../../utils/format';
import { NetworkIcon, SafeImage } from '../NetworkIcon';

type TeamTab = 'approvals' | 'advocacy' | 'members';

interface TeamViewProps {
  posts: SocialPost[];
  team: TeamMember[];
  advocacy: AdvocacyItem[];
  onApprovePost: (postId: string) => void;
  onRejectPost: (postId: string, reason: string) => void;
  onOpenPost: (postId: string) => void;
  onAddMember: (member: Omit<TeamMember, 'id'>) => void;
  onUpdateRole: (memberId: string, role: TeamRole) => void;
  onRemoveMember: (memberId: string) => void;
  onShareAdvocacy: (item: AdvocacyItem) => void;
  onOpenComposer: (input: ComposerDraftInput) => void;
}

export function TeamView({
  posts,
  team,
  advocacy,
  onApprovePost,
  onRejectPost,
  onOpenPost,
  onAddMember,
  onUpdateRole,
  onRemoveMember,
  onShareAdvocacy,
  onOpenComposer,
}: TeamViewProps) {
  const [tab, setTab] = useState<TeamTab>('approvals');
  const [memberOpen, setMemberOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [title, setTitle] = useState('');
  const [role, setRole] = useState<TeamRole>('Editor');

  const pending = posts.filter((p) => p.status === 'pending_approval');

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    const initials = name
      .trim()
      .split(/\s+/)
      .map((s) => s[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    onAddMember({
      name: name.trim(),
      email: email.trim(),
      title: title.trim() || 'Social Coordinator',
      role,
      initials,
    });
    setName('');
    setEmail('');
    setTitle('');
    setMemberOpen(false);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1340px] mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-lg bg-[#EBF0F5] dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654]">
          {(
            [
              ['approvals', `Approvals (${pending.length})`],
              ['advocacy', 'Amplify board'],
              ['members', `Members (${team.length})`],
            ] as Array<[TeamTab, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-3 py-1.5 rounded-md text-[12.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                tab === id
                  ? 'bg-white dark:bg-[#1E3352] text-[#111E33] dark:text-white shadow-sm'
                  : 'text-[#5A6B82] dark:text-[#93A4BD]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'members' && (
          <button
            type="button"
            onClick={() => setMemberOpen(true)}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#FF4C46] hover:bg-[#E63B35] text-white text-[13px] font-semibold cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" /> Add member
          </button>
        )}
      </div>

      {/* APPROVALS QUEUE */}
      {tab === 'approvals' && (
        <section className="rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] divide-y divide-[#E2E7EE] dark:divide-[#233654]">
          {pending.length === 0 ? (
            <div className="p-10 text-center text-[13.5px] text-[#5A6B82] dark:text-[#93A4BD]">
              No posts waiting for approval right now.
            </div>
          ) : (
            pending.map((post) => {
              const author = team.find((m) => m.id === post.authorId);
              return (
                <div
                  key={post.id}
                  className="p-5 flex flex-col md:flex-row md:items-start gap-4"
                >
                  {post.mediaUrls[0] && (
                    <div className="w-full md:w-32 h-24 rounded-lg overflow-hidden shrink-0 border border-[#E2E7EE] dark:border-[#233654]">
                      <SafeImage src={post.mediaUrls[0]} alt={post.mediaAlt || 'Post preview'} />
                    </div>
                  )}
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#5A6B82] dark:text-[#93A4BD]">
                      <span className="font-semibold text-[#111E33] dark:text-white">
                        {author?.name ?? 'Team member'}
                      </span>
                      <span>·</span>
                      <span className="font-mono-num">
                        Scheduled {formatShortDateTime(post.scheduledAt)}
                      </span>
                    </div>
                    <p className="text-[14px] text-[#111E33] dark:text-[#EDF2F7] leading-relaxed">
                      {post.content}
                    </p>
                    {post.internalNote && (
                      <p className="text-[12.5px] text-[#B45309] dark:text-[#FBBF24]">
                        Note: {post.internalNote}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenPost(post.id)}
                      className="h-8 px-3 rounded-lg border border-[#E2E7EE] dark:border-[#233654] text-[12px] font-medium text-[#111E33] dark:text-white cursor-pointer"
                    >
                      Inspect
                    </button>
                    <button
                      type="button"
                      onClick={() => onRejectPost(post.id, 'Please tighten copy before scheduling.')}
                      className="inline-flex items-center gap-1 h-8 px-3 rounded-lg border border-[#E2E7EE] dark:border-[#233654] text-[12px] font-medium text-[#DC2626] cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Request changes
                    </button>
                    <button
                      type="button"
                      onClick={() => onApprovePost(post.id)}
                      className="inline-flex items-center gap-1 h-8 px-3.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-[12px] font-semibold cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </section>
      )}

      {/* AMPLIFY / EMPLOYEE ADVOCACY */}
      {tab === 'advocacy' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {advocacy.map((item) => (
            <div
              key={item.id}
              className="rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] overflow-hidden flex flex-col"
            >
              {item.mediaUrl && (
                <div className="aspect-[16/10] bg-[#F0F3F7] dark:bg-[#0B1424]">
                  <SafeImage src={item.mediaUrl} alt={item.title} />
                </div>
              )}
              <div className="p-4 flex-1 flex flex-col gap-2.5">
                <div className="flex items-center justify-between text-[11.5px] text-[#5A6B82] dark:text-[#93A4BD]">
                  <span className="inline-flex items-center gap-1.5">
                    <NetworkIcon network={item.network} className="w-3.5 h-3.5" />
                    By {item.suggestedBy}
                  </span>
                  <span className="font-mono-num">{formatRelativeTime(item.postedAt)}</span>
                </div>
                <h3 className="font-display text-[15px] font-bold text-[#111E33] dark:text-white">
                  {item.title}
                </h3>
                <p className="text-[13px] text-[#5A6B82] dark:text-[#93A4BD] leading-relaxed flex-1">
                  {item.content}
                </p>
                <div className="pt-2 border-t border-[#E2E7EE] dark:border-[#233654] flex items-center justify-between gap-2">
                  <span className="font-mono-num text-[12px] text-[#5A6B82] dark:text-[#93A4BD]">
                    {item.sharesCount} team shares
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenComposer({ content: item.content, mediaUrls: item.mediaUrl ? [item.mediaUrl] : [] })}
                      className="h-8 px-2.5 rounded-lg border border-[#E2E7EE] dark:border-[#233654] text-[12px] font-medium text-[#111E33] dark:text-white cursor-pointer"
                    >
                      Customize
                    </button>
                    <button
                      type="button"
                      onClick={() => onShareAdvocacy(item)}
                      className="inline-flex items-center gap-1 h-8 px-3 rounded-lg bg-[#0B1F3A] dark:bg-[#FF4C46] text-white text-[12px] font-semibold cursor-pointer"
                    >
                      <Share2 className="w-3 h-3" /> Share
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TEAM DIRECTORY */}
      {tab === 'members' && (
        <section className="rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-[#F6F8FA] dark:bg-[#0B1424] border-b border-[#E2E7EE] dark:border-[#233654] text-[12px] text-[#5A6B82] dark:text-[#93A4BD]">
              <tr>
                <th className="py-3 px-5 font-medium">Member</th>
                <th className="py-3 px-4 font-medium">Title</th>
                <th className="py-3 px-4 font-medium">Email</th>
                <th className="py-3 px-4 font-medium">Role</th>
                <th className="py-3 px-5 font-medium text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E7EE] dark:divide-[#233654]">
              {team.map((m, idx) => (
                <tr key={m.id}>
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full overflow-hidden bg-[#0B1F3A] text-white flex items-center justify-center text-[11px] font-bold shrink-0">
                        {m.avatarUrl ? (
                          <SafeImage src={m.avatarUrl} alt={m.name} />
                        ) : (
                          m.initials
                        )}
                      </div>
                      <span className="font-semibold text-[#111E33] dark:text-white whitespace-nowrap">
                        {m.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-[#5A6B82] dark:text-[#93A4BD] whitespace-nowrap">
                    {m.title}
                  </td>
                  <td className="py-3.5 px-4 text-[#5A6B82] dark:text-[#93A4BD] whitespace-nowrap">
                    {m.email}
                  </td>
                  <td className="py-3.5 px-4">
                    <select
                      value={m.role}
                      onChange={(e) => onUpdateRole(m.id, e.target.value as TeamRole)}
                      className="h-8 px-2.5 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[12.5px] text-[#111E33] dark:text-white"
                    >
                      <option value="Admin">Admin</option>
                      <option value="Editor">Editor</option>
                      <option value="Contributor">Contributor</option>
                      <option value="Viewer">Viewer</option>
                    </select>
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => onRemoveMember(m.id)}
                      className="p-1.5 rounded text-[#5A6B82] hover:text-[#DC2626] disabled:opacity-25 cursor-pointer"
                      aria-label={`Remove ${m.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Add Member Modal */}
      {memberOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1F3A]/65 backdrop-blur-[2px]">
          <form
            onSubmit={handleInvite}
            className="w-full max-w-md rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] shadow-2xl overflow-hidden"
          >
            <div className="px-5 h-13 flex items-center justify-between border-b border-[#E2E7EE] dark:border-[#233654]">
              <h3 className="font-display text-[15px] font-bold text-[#111E33] dark:text-white">
                Add team member
              </h3>
              <button type="button" onClick={() => setMemberOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4 text-[#5A6B82]" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                className="w-full h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white"
              />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white"
              />
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Job title"
                className="w-full h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white"
              />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as TeamRole)}
                className="w-full h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white"
              >
                <option value="Admin">Admin</option>
                <option value="Editor">Editor</option>
                <option value="Contributor">Contributor</option>
                <option value="Viewer">Viewer</option>
              </select>
            </div>
            <div className="px-5 py-3 border-t border-[#E2E7EE] dark:border-[#233654] flex justify-end gap-2">
              <button type="button" onClick={() => setMemberOpen(false)} className="h-8 px-3 rounded-lg border border-[#E2E7EE] dark:border-[#233654] text-[12.5px] cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="h-8 px-4 rounded-lg bg-[#FF4C46] text-white text-[12.5px] font-semibold cursor-pointer">
                Add member
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
