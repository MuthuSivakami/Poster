import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Heart,
  MessageCircle,
  Plus,
  RefreshCw,
  Repeat2,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import {
  ComposerDraftInput,
  SocialNetwork,
  StreamBoard,
  StreamColumnType,
} from '../../types/hootsuite';
import { formatCompactNumber, formatRelativeTime, NETWORK_META } from '../../utils/format';
import { NetworkIcon, SafeImage } from '../NetworkIcon';

interface StreamsViewProps {
  boards: StreamBoard[];
  onAddBoard: (name: string) => void;
  onAddColumn: (boardId: string, col: { title: string; network: SocialNetwork; type: StreamColumnType; query?: string }) => void;
  onRemoveColumn: (boardId: string, colId: string) => void;
  onMoveColumn: (boardId: string, colId: string, direction: -1 | 1) => void;
  onToggleReaction: (
    boardId: string,
    colId: string,
    itemId: string,
    field: 'liked' | 'reposted' | 'bookmarked'
  ) => void;
  onInlineReply: (boardId: string, colId: string, itemId: string, text: string) => void;
  onOpenComposer: (input: ComposerDraftInput) => void;
}

export function StreamsView({
  boards,
  onAddBoard,
  onAddColumn,
  onRemoveColumn,
  onMoveColumn,
  onToggleReaction,
  onInlineReply,
  onOpenComposer,
}: StreamsViewProps) {
  const [activeBoardId, setActiveBoardId] = useState(boards[0]?.id ?? '');
  const [refreshing, setRefreshing] = useState(false);
  const [replyTarget, setReplyTarget] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const [newBoardOpen, setNewBoardOpen] = useState(false);
  const [newBoardName, setNewBoardName] = useState('');

  const [addStreamOpen, setAddStreamOpen] = useState(false);
  const [streamTitle, setStreamTitle] = useState('');
  const [streamNetwork, setStreamNetwork] = useState<SocialNetwork>('x');
  const [streamType, setStreamType] = useState<StreamColumnType>('hashtag');
  const [streamQuery, setStreamQuery] = useState('');

  const activeBoard = boards.find((b) => b.id === activeBoardId) ?? boards[0];

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 550);
  };

  const handleCreateBoard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBoardName.trim()) return;
    onAddBoard(newBoardName.trim());
    setNewBoardName('');
    setNewBoardOpen(false);
  };

  const handleCreateStream = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBoard) return;
    const title =
      streamTitle.trim() ||
      (streamQuery.trim() ? streamQuery.trim() : `${NETWORK_META[streamNetwork].label} Feed`);
    onAddColumn(activeBoard.id, {
      title,
      network: streamNetwork,
      type: streamType,
      query: streamQuery.trim() || undefined,
    });
    setStreamTitle('');
    setStreamQuery('');
    setAddStreamOpen(false);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Board Bar */}
      <div className="px-4 sm:px-6 h-13 flex items-center justify-between gap-4 border-b border-[#E2E7EE] dark:border-[#233654] bg-white dark:bg-[#111E33] shrink-0 overflow-x-auto">
        <div className="flex items-center gap-1 shrink-0">
          {boards.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setActiveBoardId(b.id)}
              className={`h-8 px-3 rounded-lg text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeBoard?.id === b.id
                  ? 'bg-[#0B1F3A] text-white dark:bg-[#1E3A64]'
                  : 'text-[#5A6B82] dark:text-[#93A4BD] hover:bg-[#F0F3F7] dark:hover:bg-[#182942]'
              }`}
            >
              {b.name}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setNewBoardOpen(true)}
            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg text-[12.5px] font-medium text-[#1764E8] dark:text-[#60A5FA] hover:bg-[#E6F0FA] dark:hover:bg-[#152D4F] whitespace-nowrap cursor-pointer ml-1"
          >
            <Plus className="w-3.5 h-3.5" /> New board
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRefresh}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#E2E7EE] dark:border-[#233654] text-[12px] font-medium text-[#111E33] dark:text-white hover:bg-[#F6F8FA] dark:hover:bg-[#182942] cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => setAddStreamOpen(true)}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#FF4C46] hover:bg-[#E63B35] text-white text-[12px] font-semibold cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add stream
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Stream Columns */}
      <div className="flex-1 overflow-x-auto p-4 sm:p-5 bg-[#F0F3F7] dark:bg-[#0B1424]">
        {!activeBoard || activeBoard.columns.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8">
            <p className="text-[14px] text-[#5A6B82] dark:text-[#93A4BD]">
              This board has no streams yet. Add a feed, hashtag, or mention column to monitor in real time.
            </p>
            <button
              type="button"
              onClick={() => setAddStreamOpen(true)}
              className="mt-4 h-9 px-4 rounded-lg bg-[#FF4C46] text-white text-[13px] font-semibold cursor-pointer"
            >
              Add your first stream
            </button>
          </div>
        ) : (
          <div className="flex items-start gap-4 h-full min-h-[520px]">
            {activeBoard.columns.map((col, idx) => (
              <section
                key={col.id}
                className="w-[330px] sm:w-[356px] shrink-0 max-h-full flex flex-col rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] overflow-hidden"
              >
                <div className="px-3.5 h-12 flex items-center justify-between gap-2 border-b border-[#E2E7EE] dark:border-[#233654] shrink-0 bg-[#FAFBFD] dark:bg-[#0E1A2E]">
                  <div className="flex items-center gap-2 min-w-0">
                    <NetworkIcon network={col.network} className="w-4 h-4 shrink-0" />
                    <h3 className="text-[13.5px] font-bold text-[#111E33] dark:text-white truncate">
                      {col.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => onMoveColumn(activeBoard.id, col.id, -1)}
                      className="p-1 rounded text-[#5A6B82] hover:bg-[#EBF0F5] dark:hover:bg-[#182942] disabled:opacity-30 cursor-pointer"
                      aria-label="Move stream left"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === activeBoard.columns.length - 1}
                      onClick={() => onMoveColumn(activeBoard.id, col.id, 1)}
                      className="p-1 rounded text-[#5A6B82] hover:bg-[#EBF0F5] dark:hover:bg-[#182942] disabled:opacity-30 cursor-pointer"
                      aria-label="Move stream right"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveColumn(activeBoard.id, col.id)}
                      className="p-1 rounded text-[#5A6B82] hover:text-[#DC2626] hover:bg-[#FEF2F2] dark:hover:bg-[#2F1114] cursor-pointer"
                      aria-label="Remove stream"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-[#E2E7EE] dark:divide-[#233654]">
                  {col.items.map((item) => {
                    const isReplying = replyTarget === item.id;
                    return (
                      <article
                        key={item.id}
                        className={`p-3.5 space-y-2.5 transition-opacity ${
                          refreshing ? 'opacity-50' : 'opacity-100'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-full bg-[#0B1F3A] text-white flex items-center justify-center text-[11px] font-bold shrink-0">
                              {item.authorInitials}
                            </div>
                            <div className="min-w-0">
                              <p className="text-[13px] font-semibold text-[#111E33] dark:text-white truncate">
                                {item.authorName}
                              </p>
                              <p className="text-[11.5px] text-[#5A6B82] dark:text-[#93A4BD] truncate">
                                {item.authorHandle} · {formatRelativeTime(item.timestamp)}
                              </p>
                            </div>
                          </div>
                        </div>

                        <p className="text-[13px] leading-relaxed text-[#111E33] dark:text-[#EDF2F7] whitespace-pre-wrap">
                          {item.text}
                        </p>

                        {item.mediaUrl && (
                          <div className="aspect-[16/10] rounded-lg overflow-hidden border border-[#E2E7EE] dark:border-[#233654]">
                            <SafeImage src={item.mediaUrl} alt={item.authorName} />
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-1 text-[#5A6B82] dark:text-[#93A4BD]">
                          <div className="flex items-center gap-3 text-[12px]">
                            <button
                              type="button"
                              onClick={() =>
                                onToggleReaction(activeBoard.id, col.id, item.id, 'liked')
                              }
                              className={`inline-flex items-center gap-1 font-mono-num hover:text-[#FF4C46] cursor-pointer ${
                                item.liked ? 'text-[#FF4C46] font-semibold' : ''
                              }`}
                            >
                              <Heart className={`w-3.5 h-3.5 ${item.liked ? 'fill-current' : ''}`} />
                              {formatCompactNumber(item.likes)}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onToggleReaction(activeBoard.id, col.id, item.id, 'reposted')
                              }
                              className={`inline-flex items-center gap-1 font-mono-num hover:text-[#16A34A] cursor-pointer ${
                                item.reposted ? 'text-[#16A34A] font-semibold' : ''
                              }`}
                            >
                              <Repeat2 className="w-3.5 h-3.5" />
                              {formatCompactNumber(item.reposts)}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setReplyTarget(isReplying ? null : item.id);
                                setReplyText('');
                              }}
                              className="inline-flex items-center gap-1 font-mono-num hover:text-[#1764E8] cursor-pointer"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              {formatCompactNumber(item.replies)}
                            </button>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                onOpenComposer({
                                  content: `Via ${item.authorHandle}: "${item.text.slice(0, 140)}" `,
                                })
                              }
                              className="text-[11px] font-semibold text-[#1764E8] dark:text-[#60A5FA] hover:underline cursor-pointer"
                            >
                              Quote
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onToggleReaction(activeBoard.id, col.id, item.id, 'bookmarked')
                              }
                              className={`p-1 rounded hover:bg-[#F0F3F7] dark:hover:bg-[#182942] cursor-pointer ${
                                item.bookmarked ? 'text-[#1764E8]' : ''
                              }`}
                              aria-label="Bookmark item"
                            >
                              <Bookmark
                                className={`w-3.5 h-3.5 ${item.bookmarked ? 'fill-current' : ''}`}
                              />
                            </button>
                          </div>
                        </div>

                        {item.inlineReplies && item.inlineReplies.length > 0 && (
                          <div className="pl-3 border-l border-[#E2E7EE] dark:border-[#233654] space-y-1.5 pt-1">
                            {item.inlineReplies.map((r) => (
                              <div key={r.id} className="text-[12px]">
                                <span className="font-semibold text-[#111E33] dark:text-white mr-1">
                                  {r.author}
                                </span>
                                <span className="text-[#5A6B82] dark:text-[#93A4BD]">{r.text}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {isReplying && (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              if (!replyText.trim()) return;
                              onInlineReply(activeBoard.id, col.id, item.id, replyText.trim());
                              setReplyText('');
                              setReplyTarget(null);
                            }}
                            className="flex items-center gap-1.5 pt-1"
                          >
                            <input
                              type="text"
                              autoFocus
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              placeholder={`Reply to ${item.authorHandle}...`}
                              className="flex-1 h-8 px-2.5 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[12px] text-[#111E33] dark:text-white focus:outline-none focus:border-[#1764E8]"
                            />
                            <button
                              type="submit"
                              className="h-8 w-8 rounded-lg bg-[#0B1F3A] dark:bg-[#FF4C46] text-white flex items-center justify-center cursor-pointer"
                              aria-label="Send reply"
                            >
                              <Send className="w-3.5 h-3.5" />
                            </button>
                          </form>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}

            {/* Add Stream Card */}
            <button
              type="button"
              onClick={() => setAddStreamOpen(true)}
              className="w-[240px] shrink-0 h-[140px] rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#334B70] bg-white/60 dark:bg-[#111E33]/60 hover:border-[#FF4C46] flex flex-col items-center justify-center gap-2 text-[#5A6B82] dark:text-[#93A4BD] hover:text-[#111E33] dark:hover:text-white transition-colors cursor-pointer"
            >
              <Plus className="w-5 h-5" />
              <span className="text-[13px] font-semibold">Add stream column</span>
            </button>
          </div>
        )}
      </div>

      {/* New Board Modal */}
      {newBoardOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1F3A]/65 backdrop-blur-[2px]">
          <form
            onSubmit={handleCreateBoard}
            className="w-full max-w-sm rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] shadow-2xl overflow-hidden"
          >
            <div className="px-5 h-13 flex items-center justify-between border-b border-[#E2E7EE] dark:border-[#233654]">
              <h3 className="font-display text-[15px] font-bold text-[#111E33] dark:text-white">
                Create stream board
              </h3>
              <button type="button" onClick={() => setNewBoardOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4 text-[#5A6B82]" />
              </button>
            </div>
            <div className="p-5">
              <label className="block text-[12px] font-semibold text-[#111E33] dark:text-white mb-1.5">
                Board name
              </label>
              <input
                required
                autoFocus
                type="text"
                value={newBoardName}
                onChange={(e) => setNewBoardName(e.target.value)}
                placeholder="Support Desk"
                className="w-full h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white focus:outline-none focus:border-[#1764E8]"
              />
            </div>
            <div className="px-5 py-3 border-t border-[#E2E7EE] dark:border-[#233654] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewBoardOpen(false)}
                className="h-8 px-3 rounded-lg border border-[#E2E7EE] dark:border-[#233654] text-[12.5px] text-[#111E33] dark:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-8 px-4 rounded-lg bg-[#FF4C46] text-white text-[12.5px] font-semibold cursor-pointer"
              >
                Create
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Stream Modal */}
      {addStreamOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1F3A]/65 backdrop-blur-[2px]">
          <form
            onSubmit={handleCreateStream}
            className="w-full max-w-md rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] shadow-2xl overflow-hidden"
          >
            <div className="px-5 h-13 flex items-center justify-between border-b border-[#E2E7EE] dark:border-[#233654]">
              <h3 className="font-display text-[15px] font-bold text-[#111E33] dark:text-white">
                Add stream column
              </h3>
              <button type="button" onClick={() => setAddStreamOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4 text-[#5A6B82]" />
              </button>
            </div>
            <div className="p-5 space-y-3.5">
              <div>
                <label className="block text-[12px] font-semibold text-[#111E33] dark:text-white mb-1">
                  Network
                </label>
                <select
                  value={streamNetwork}
                  onChange={(e) => setStreamNetwork(e.target.value as SocialNetwork)}
                  className="w-full h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white"
                >
                  {(['instagram', 'x', 'linkedin', 'facebook', 'tiktok', 'youtube'] as SocialNetwork[]).map(
                    (n) => (
                      <option key={n} value={n}>
                        {NETWORK_META[n].label}
                      </option>
                    )
                  )}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#111E33] dark:text-white mb-1">
                  Stream type
                </label>
                <select
                  value={streamType}
                  onChange={(e) => setStreamType(e.target.value as StreamColumnType)}
                  className="w-full h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white"
                >
                  <option value="hashtag">Hashtag search</option>
                  <option value="mentions">Brand mentions</option>
                  <option value="my_posts">My published posts</option>
                  <option value="competitor">Competitor watch</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#111E33] dark:text-white mb-1">
                  Keyword or hashtag (optional)
                </label>
                <input
                  type="text"
                  value={streamQuery}
                  onChange={(e) => setStreamQuery(e.target.value)}
                  placeholder="#MinimalDesign or @competitor"
                  className="w-full h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white focus:outline-none focus:border-[#1764E8]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#111E33] dark:text-white mb-1">
                  Column title
                </label>
                <input
                  type="text"
                  value={streamTitle}
                  onChange={(e) => setStreamTitle(e.target.value)}
                  placeholder="Design Hashtags"
                  className="w-full h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white focus:outline-none focus:border-[#1764E8]"
                />
              </div>
            </div>
            <div className="px-5 py-3 border-t border-[#E2E7EE] dark:border-[#233654] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddStreamOpen(false)}
                className="h-8 px-3 rounded-lg border border-[#E2E7EE] dark:border-[#233654] text-[12.5px] text-[#111E33] dark:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-8 px-4 rounded-lg bg-[#FF4C46] text-white text-[12.5px] font-semibold cursor-pointer"
              >
                Add stream
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
