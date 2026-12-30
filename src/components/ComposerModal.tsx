import React, { useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  CalendarClock,
  Check,
  Hash,
  Heart,
  ImagePlus,
  Link2,
  MessageCircle,
  Repeat2,
  Send,
  Smile,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  Campaign,
  ComposerDraftInput,
  HashtagSet,
  LibraryAsset,
  PostStatus,
  SocialAccount,
  SocialNetwork,
  SocialPost,
  WorkspaceSettings,
} from '../types/hootsuite';
import {
  appendUtmParams,
  generateShortLink,
  NETWORK_META,
  toDateTimeLocalValue,
} from '../utils/format';
import { RECOMMENDED_SLOTS } from '../data/seedData';
import { NetworkIcon, SafeImage } from './NetworkIcon';

const QUICK_EMOJIS = ['✨', '☕', '👟', '🌿', '🚀', '📸', '💡', '🎯', '🙌', '💬', '📅', '🔥', '👇', '❤️', '✅', '🎉'];

interface ComposerModalProps {
  accounts: SocialAccount[];
  campaigns: Campaign[];
  assets: LibraryAsset[];
  hashtagSets: HashtagSet[];
  settings: WorkspaceSettings;
  editingPost?: SocialPost | null;
  initialInput?: ComposerDraftInput | null;
  currentUserId: string;
  onClose: () => void;
  onSavePost: (postData: {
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
  }) => void;
  onAddUploadedAsset: (asset: LibraryAsset) => void;
}

export function ComposerModal({
  accounts,
  campaigns,
  assets,
  hashtagSets,
  settings,
  editingPost,
  initialInput,
  onClose,
  onSavePost,
  onAddUploadedAsset,
}: ComposerModalProps) {
  const defaultScheduled = useMemo(() => {
    if (editingPost?.scheduledAt) return toDateTimeLocalValue(editingPost.scheduledAt);
    if (initialInput?.scheduledAt) return toDateTimeLocalValue(initialInput.scheduledAt);
    const d = new Date();
    d.setHours(d.getHours() + 2, 0, 0, 0);
    return toDateTimeLocalValue(d.toISOString());
  }, [editingPost, initialInput]);

  const activeAccounts = accounts.filter((a) => a.connected);

  const [selectedIds, setSelectedIds] = useState<string[]>(() => {
    if (editingPost?.accountIds?.length) return editingPost.accountIds;
    if (initialInput?.accountIds?.length) return initialInput.accountIds;
    return activeAccounts.slice(0, 2).map((a) => a.id);
  });
  const [content, setContent] = useState(
    editingPost?.content ?? initialInput?.content ?? ''
  );
  const [mediaUrls, setMediaUrls] = useState<string[]>(
    editingPost?.mediaUrls ?? initialInput?.mediaUrls ?? []
  );
  const [mediaAlt, setMediaAlt] = useState(editingPost?.mediaAlt ?? '');
  const [scheduledLocal, setScheduledLocal] = useState(defaultScheduled);
  const [campaignId, setCampaignId] = useState(
    editingPost?.campaignId ?? initialInput?.campaignId ?? ''
  );
  const [originalUrl, setOriginalUrl] = useState(
    editingPost?.originalUrl ?? initialInput?.originalUrl ?? ''
  );
  const [utmCampaign, setUtmCampaign] = useState(editingPost?.utmCampaign ?? '');
  const [shortLink, setShortLink] = useState(editingPost?.shortLink ?? '');
  const [firstComment, setFirstComment] = useState(editingPost?.firstComment ?? '');
  const [internalNote, setInternalNote] = useState(editingPost?.internalNote ?? '');
  const [tagsText, setTagsText] = useState(
    (editingPost?.tags ?? initialInput?.tags ?? []).join(', ')
  );

  const [showLibraryPicker, setShowLibraryPicker] = useState(false);
  const [showHashtags, setShowHashtags] = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);
  const [showLinkTool, setShowLinkTool] = useState(false);
  const [previewNetwork, setPreviewNetwork] = useState<SocialNetwork>(() => {
    const firstAcc = accounts.find((a) => a.id === selectedIds[0]);
    return firstAcc?.network ?? 'instagram';
  });
  const [errorMsg, setErrorMsg] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedAccounts = accounts.filter((a) => selectedIds.includes(a.id));
  const selectedNetworks = Array.from(new Set(selectedAccounts.map((a) => a.network)));
  const activePreviewNet = selectedNetworks.includes(previewNetwork)
    ? previewNetwork
    : selectedNetworks[0] ?? 'instagram';
  const previewAccount =
    selectedAccounts.find((a) => a.network === activePreviewNet) ?? activeAccounts[0];

  const strictestLimit = selectedNetworks.length
    ? Math.min(...selectedNetworks.map((n) => NETWORK_META[n].charLimit))
    : 2200;
  const overLimit = content.length > strictestLimit;

  const toggleAccount = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setErrorMsg('');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select an image file (JPG, PNG, or WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      setMediaUrls((prev) => [...prev.slice(0, 3), dataUrl]);
      onAddUploadedAsset({
        id: `ast_${Date.now()}`,
        title: file.name.replace(/\.[^.]+$/, ''),
        url: dataUrl,
        category: 'uploaded',
        aspect: 'Custom',
        tags: ['uploaded'],
        addedAt: new Date().toISOString(),
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleInsertShortLink = () => {
    if (!originalUrl.trim()) return;
    const utmUrl = utmCampaign.trim()
      ? appendUtmParams(originalUrl.trim(), settings.defaultUtmSource, 'social', utmCampaign.trim())
      : originalUrl.trim();
    const generated = generateShortLink();
    setShortLink(generated);
    setOriginalUrl(utmUrl);
    setContent((prev) => `${prev}${prev && !prev.endsWith(' ') ? ' ' : ''}${generated}`);
    setShowLinkTool(false);
  };

  const applyRecommendedSlot = (dayOffset: number, hour: number, minute: number) => {
    const d = new Date();
    d.setDate(d.getDate() + dayOffset);
    d.setHours(hour, minute, 0, 0);
    setScheduledLocal(toDateTimeLocalValue(d.toISOString()));
  };

  const submitWithStatus = (targetStatus: PostStatus) => {
    if (selectedIds.length === 0) {
      setErrorMsg('Select at least one social account before saving.');
      return;
    }
    if (!content.trim() && mediaUrls.length === 0) {
      setErrorMsg('Add post copy or attach media before continuing.');
      return;
    }
    if (overLimit && targetStatus !== 'draft') {
      setErrorMsg(
        `Your caption exceeds the ${strictestLimit}-character limit for one of the selected networks.`
      );
      return;
    }

    const scheduledIso =
      targetStatus === 'published'
        ? new Date().toISOString()
        : new Date(scheduledLocal).toISOString();

    const tags = tagsText
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const finalStatus =
      targetStatus === 'published' && settings.requireApproval
        ? 'pending_approval'
        : targetStatus;

    onSavePost({
      id: editingPost?.id,
      content: content.trim(),
      accountIds: selectedIds,
      status: finalStatus,
      scheduledAt: scheduledIso,
      mediaUrls,
      mediaAlt: mediaAlt.trim() || undefined,
      shortLink: shortLink || undefined,
      originalUrl: originalUrl.trim() || undefined,
      utmCampaign: utmCampaign.trim() || undefined,
      firstComment: firstComment.trim() || undefined,
      campaignId: campaignId || undefined,
      tags,
      internalNote: internalNote.trim() || undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#0B1F3A]/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={editingPost ? 'Edit post' : 'Create post'}
    >
      <div className="w-full max-w-[1160px] max-h-[92vh] flex flex-col rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="h-14 px-5 flex items-center justify-between border-b border-[#E2E7EE] dark:border-[#233654] shrink-0">
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-[16px] font-bold text-[#111E33] dark:text-white">
              {editingPost ? 'Edit post' : 'Create post'}
            </h2>
            <span className="text-[12px] text-[#5A6B82] dark:text-[#93A4BD]">
              {selectedIds.length} account{selectedIds.length === 1 ? '' : 's'} selected
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#5A6B82] hover:text-[#111E33] hover:bg-[#F0F3F7] dark:hover:text-white dark:hover:bg-[#182942] cursor-pointer"
            aria-label="Close composer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main 2-column body */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-y-auto">
          {/* Left: Editor controls */}
          <div className="lg:col-span-7 p-5 space-y-5 lg:border-r border-[#E2E7EE] dark:border-[#233654]">
            {/* Account selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[12.5px] font-semibold text-[#111E33] dark:text-white">
                  Post to
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedIds(
                      selectedIds.length === activeAccounts.length
                        ? []
                        : activeAccounts.map((a) => a.id)
                    )
                  }
                  className="text-[12px] font-medium text-[#1764E8] dark:text-[#60A5FA] hover:underline cursor-pointer"
                >
                  {selectedIds.length === activeAccounts.length ? 'Clear all' : 'Select all'}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {activeAccounts.map((acc) => {
                  const selected = selectedIds.includes(acc.id);
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => toggleAccount(acc.id)}
                      className={`inline-flex items-center gap-2 h-9 px-3 rounded-lg border text-[12.5px] font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#0B1F3A] text-white border-[#0B1F3A] dark:bg-[#1E3A64] dark:border-[#4D8EFF]'
                          : 'bg-[#F6F8FA] text-[#111E33] border-[#E2E7EE] hover:border-[#94A3B8] dark:bg-[#0B1424] dark:text-[#CBD5E1] dark:border-[#233654]'
                      }`}
                    >
                      <NetworkIcon network={acc.network} className="w-4 h-4 shrink-0" />
                      <span className="whitespace-nowrap">{acc.name}</span>
                      {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Caption editor */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[12.5px] font-semibold text-[#111E33] dark:text-white">
                  Your content
                </label>
                <span
                  className={`font-mono-num text-[12px] font-medium ${
                    overLimit
                      ? 'text-[#DC2626]'
                      : content.length > strictestLimit * 0.88
                      ? 'text-[#D97706]'
                      : 'text-[#5A6B82] dark:text-[#93A4BD]'
                  }`}
                >
                  {content.length} / {strictestLimit}
                </span>
              </div>

              <div className="rounded-xl border border-[#E2E7EE] dark:border-[#233654] bg-white dark:bg-[#0B1424] focus-within:border-[#1764E8] dark:focus-within:border-[#4D8EFF] transition-colors">
                <textarea
                  value={content}
                  onChange={(e) => {
                    setContent(e.target.value);
                    setErrorMsg('');
                  }}
                  rows={5}
                  placeholder="Write your caption, paste a link, or pick a hashtag set below..."
                  className="w-full p-3.5 bg-transparent text-[14px] leading-relaxed text-[#111E33] dark:text-white placeholder:text-[#7A8AA0] focus:outline-none resize-none"
                />

                {/* Attached Media Preview Strip */}
                {mediaUrls.length > 0 && (
                  <div className="px-3.5 pb-3 flex flex-wrap gap-2.5">
                    {mediaUrls.map((url, idx) => (
                      <div
                        key={`${idx}_${url.slice(0, 20)}`}
                        className="relative group w-24 h-20 rounded-lg overflow-hidden border border-[#E2E7EE] dark:border-[#233654]"
                      >
                        <SafeImage src={url} alt={`Attachment ${idx + 1}`} />
                        <button
                          type="button"
                          onClick={() => setMediaUrls((prev) => prev.filter((_, i) => i !== idx))}
                          className="absolute top-1 right-1 p-1 rounded-md bg-black/70 text-white opacity-90 hover:bg-[#DC2626] transition-colors cursor-pointer"
                          aria-label="Remove image"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Toolbar */}
                <div className="px-3 py-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E7EE] dark:border-[#233654] bg-[#F6F8FA]/70 dark:bg-[#111E33]/70 rounded-b-xl">
                  <div className="flex items-center gap-1">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileUpload}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-[12px] font-medium text-[#334155] dark:text-[#CBD5E1] hover:bg-white dark:hover:bg-[#182942] transition-colors cursor-pointer"
                      title="Upload image"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      Upload
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowLibraryPicker((v) => !v);
                        setShowHashtags(false);
                        setShowEmojis(false);
                        setShowLinkTool(false);
                      }}
                      className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-[12px] font-medium text-[#334155] dark:text-[#CBD5E1] hover:bg-white dark:hover:bg-[#182942] transition-colors cursor-pointer"
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                      Library
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowLinkTool((v) => !v);
                        setShowLibraryPicker(false);
                        setShowHashtags(false);
                        setShowEmojis(false);
                      }}
                      className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-[12px] font-medium text-[#334155] dark:text-[#CBD5E1] hover:bg-white dark:hover:bg-[#182942] transition-colors cursor-pointer"
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      Short link
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowHashtags((v) => !v);
                        setShowLibraryPicker(false);
                        setShowLinkTool(false);
                        setShowEmojis(false);
                      }}
                      className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-[12px] font-medium text-[#334155] dark:text-[#CBD5E1] hover:bg-white dark:hover:bg-[#182942] transition-colors cursor-pointer"
                    >
                      <Hash className="w-3.5 h-3.5" />
                      Hashtags
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowEmojis((v) => !v);
                        setShowLibraryPicker(false);
                        setShowHashtags(false);
                        setShowLinkTool(false);
                      }}
                      className="inline-flex items-center h-8 px-2 rounded-md text-[#334155] dark:text-[#CBD5E1] hover:bg-white dark:hover:bg-[#182942] transition-colors cursor-pointer"
                      aria-label="Insert emoji"
                    >
                      <Smile className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Per-network limit indicators */}
                  <div className="flex items-center gap-2 text-[11px] font-mono-num text-[#5A6B82] dark:text-[#93A4BD]">
                    {selectedNetworks.slice(0, 3).map((net) => {
                      const rem = NETWORK_META[net].charLimit - content.length;
                      return (
                        <span
                          key={net}
                          className={rem < 0 ? 'text-[#DC2626] font-semibold' : ''}
                        >
                          {NETWORK_META[net].shortLabel}:{rem}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Expandable Tool Panels */}
              {showLibraryPicker && (
                <div className="p-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654]">
                  <p className="text-[12px] font-semibold text-[#111E33] dark:text-white mb-2">
                    Pick from Content Library
                  </p>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {assets.map((asset) => {
                      const picked = mediaUrls.includes(asset.url);
                      return (
                        <button
                          key={asset.id}
                          type="button"
                          onClick={() =>
                            setMediaUrls((prev) =>
                              picked
                                ? prev.filter((u) => u !== asset.url)
                                : [...prev.slice(0, 3), asset.url]
                            )
                          }
                          className={`relative aspect-square rounded-lg overflow-hidden border-2 cursor-pointer transition-transform ${
                            picked ? 'border-[#FF4C46]' : 'border-transparent hover:border-[#94A3B8]'
                          }`}
                          title={asset.title}
                        >
                          <SafeImage src={asset.url} alt={asset.title} />
                          {picked && (
                            <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#FF4C46] text-white flex items-center justify-center">
                              <Check className="w-3 h-3" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {showLinkTool && (
                <div className="p-3.5 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] space-y-2.5">
                  <p className="text-[12px] font-semibold text-[#111E33] dark:text-white">
                    Shorten link (ow.ly) with optional UTM tracking
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={originalUrl}
                      onChange={(e) => setOriginalUrl(e.target.value)}
                      placeholder="https://northstarstudio.co/launch"
                      className="h-9 px-3 rounded-lg bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white focus:outline-none focus:border-[#1764E8]"
                    />
                    <input
                      type="text"
                      value={utmCampaign}
                      onChange={(e) => setUtmCampaign(e.target.value)}
                      placeholder="utm_campaign (e.g. winter_drop)"
                      className="h-9 px-3 rounded-lg bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white focus:outline-none focus:border-[#1764E8]"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleInsertShortLink}
                      className="h-8 px-3.5 rounded-lg bg-[#1764E8] hover:bg-[#1455C8] text-white text-[12px] font-semibold cursor-pointer"
                    >
                      Shorten & insert
                    </button>
                  </div>
                </div>
              )}

              {showHashtags && (
                <div className="p-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] space-y-2">
                  <p className="text-[12px] font-semibold text-[#111E33] dark:text-white">
                    Saved hashtag collections
                  </p>
                  {hashtagSets.map((set) => (
                    <div
                      key={set.id}
                      className="flex items-center justify-between gap-3 py-1.5 border-b last:border-b-0 border-[#E2E7EE] dark:border-[#233654]"
                    >
                      <div className="min-w-0">
                        <p className="text-[12.5px] font-medium text-[#111E33] dark:text-white">
                          {set.name}
                        </p>
                        <p className="text-[11.5px] text-[#5A6B82] dark:text-[#93A4BD] truncate">
                          {set.tags.join(' ')}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setContent((prev) => `${prev}${prev ? '\n\n' : ''}${set.tags.join(' ')}`);
                          setShowHashtags(false);
                        }}
                        className="px-2.5 py-1 rounded-md bg-white dark:bg-[#182942] border border-[#E2E7EE] dark:border-[#233654] text-[11.5px] font-semibold text-[#111E33] dark:text-white hover:bg-[#0B1F3A] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Insert
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {showEmojis && (
                <div className="p-2.5 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] flex flex-wrap gap-1.5">
                  {QUICK_EMOJIS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => {
                        setContent((prev) => `${prev}${em}`);
                        setShowEmojis(false);
                      }}
                      className="w-8 h-8 rounded-md hover:bg-white dark:hover:bg-[#182942] text-base flex items-center justify-center cursor-pointer"
                    >
                      {em}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Metadata row: Campaign, Tags, Alt Text */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[12px] font-semibold text-[#111E33] dark:text-white mb-1">
                  Campaign
                </label>
                <select
                  value={campaignId}
                  onChange={(e) => setCampaignId(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white focus:outline-none focus:border-[#1764E8]"
                >
                  <option value="">No campaign</option>
                  {campaigns.map((cmp) => (
                    <option key={cmp.id} value={cmp.id}>
                      {cmp.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#111E33] dark:text-white mb-1">
                  Internal tags
                </label>
                <input
                  type="text"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="launch, lifestyle, promo"
                  className="w-full h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white focus:outline-none focus:border-[#1764E8]"
                />
              </div>
            </div>

            {mediaUrls.length > 0 && (
              <div>
                <label className="block text-[12px] font-semibold text-[#111E33] dark:text-white mb-1">
                  Media alt text
                </label>
                <input
                  type="text"
                  value={mediaAlt}
                  onChange={(e) => setMediaAlt(e.target.value)}
                  placeholder="Describe the image for screen readers..."
                  className="w-full h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white focus:outline-none focus:border-[#1764E8]"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[12px] font-semibold text-[#111E33] dark:text-white mb-1">
                  First comment (optional)
                </label>
                <input
                  type="text"
                  value={firstComment}
                  onChange={(e) => setFirstComment(e.target.value)}
                  placeholder="Extra hashtags or link prompt..."
                  className="w-full h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white focus:outline-none focus:border-[#1764E8]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#111E33] dark:text-white mb-1">
                  Team note (private)
                </label>
                <input
                  type="text"
                  value={internalNote}
                  onChange={(e) => setInternalNote(e.target.value)}
                  placeholder="Review reminder for editors..."
                  className="w-full h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white focus:outline-none focus:border-[#1764E8]"
                />
              </div>
            </div>

            {/* Schedule Date & Best Time Presets */}
            <div className="p-4 rounded-xl bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CalendarClock className="w-4 h-4 text-[#1764E8] dark:text-[#60A5FA]" />
                  <span className="text-[13px] font-semibold text-[#111E33] dark:text-white">
                    Schedule time
                  </span>
                </div>
                <span className="text-[11.5px] text-[#5A6B82] dark:text-[#93A4BD]">
                  {settings.timezone}
                </span>
              </div>
              <input
                type="datetime-local"
                value={scheduledLocal}
                onChange={(e) => setScheduledLocal(e.target.value)}
                className="w-full sm:w-auto h-9 px-3 rounded-lg bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] text-[13px] font-mono-num text-[#111E33] dark:text-white focus:outline-none focus:border-[#1764E8]"
              />
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11.5px] text-[#5A6B82] dark:text-[#93A4BD] mr-1">
                  Recommended:
                </span>
                {RECOMMENDED_SLOTS.map((slot) => (
                  <button
                    key={slot.label}
                    type="button"
                    onClick={() => applyRecommendedSlot(slot.dayOffset, slot.hour, slot.minute)}
                    className="h-7 px-2.5 rounded-md bg-white dark:bg-[#182942] border border-[#E2E7EE] dark:border-[#233654] text-[11.5px] font-medium text-[#111E33] dark:text-white hover:border-[#1764E8] transition-colors cursor-pointer"
                  >
                    {slot.label}
                  </button>
                ))}
              </div>
            </div>

            {errorMsg && (
              <p className="text-[12.5px] font-medium text-[#DC2626]">{errorMsg}</p>
            )}
          </div>

          {/* Right: Live Network Preview */}
          <div className="lg:col-span-5 p-5 bg-[#F6F8FA] dark:bg-[#0B1424] flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[13px] font-semibold text-[#111E33] dark:text-white">
                Live preview
              </h3>
              <div className="flex items-center gap-1 bg-white dark:bg-[#111E33] p-1 rounded-lg border border-[#E2E7EE] dark:border-[#233654]">
                {(selectedNetworks.length ? selectedNetworks : (['instagram', 'x', 'linkedin'] as SocialNetwork[])).map(
                  (net) => (
                    <button
                      key={net}
                      type="button"
                      onClick={() => setPreviewNetwork(net)}
                      className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                        activePreviewNet === net
                          ? 'bg-[#F0F3F7] dark:bg-[#1E3352]'
                          : 'opacity-55 hover:opacity-100'
                      }`}
                      title={`Preview on ${NETWORK_META[net].label}`}
                    >
                      <NetworkIcon network={net} className="w-4 h-4" />
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Simulated Native Social Card */}
            <div className="rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] overflow-hidden shadow-sm">
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#0B1F3A] text-white flex items-center justify-center text-xs font-bold shrink-0">
                    {previewAccount?.initials ?? 'NS'}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-semibold text-[#111E33] dark:text-white truncate">
                      {previewAccount?.name ?? 'Northstar Studio'}
                    </p>
                    <p className="text-[11.5px] text-[#5A6B82] dark:text-[#93A4BD] truncate">
                      {previewAccount?.handle ?? '@northstar.studio'} ·{' '}
                      {NETWORK_META[activePreviewNet].label}
                    </p>
                  </div>
                </div>
                <NetworkIcon network={activePreviewNet} className="w-4 h-4 shrink-0" />
              </div>

              {mediaUrls.length > 0 && activePreviewNet === 'instagram' && (
                <div className="aspect-[4/3] w-full bg-[#EBF0F5] dark:bg-[#182942] overflow-hidden">
                  <SafeImage src={mediaUrls[0]} alt={mediaAlt || 'Post preview media'} />
                </div>
              )}

              <div className="px-4 py-3 text-[13.5px] leading-relaxed text-[#111E33] dark:text-[#EDF2F7] whitespace-pre-wrap break-words">
                {content.trim() || (
                  <span className="text-[#94A3B8] italic">
                    Your post copy will appear here as you type...
                  </span>
                )}
              </div>

              {mediaUrls.length > 0 && activePreviewNet !== 'instagram' && (
                <div className="px-4 pb-3">
                  <div className="aspect-[16/10] w-full rounded-lg overflow-hidden bg-[#EBF0F5] dark:bg-[#182942] border border-[#E2E7EE] dark:border-[#233654]">
                    <SafeImage src={mediaUrls[0]} alt={mediaAlt || 'Post preview media'} />
                  </div>
                </div>
              )}

              {mediaUrls.length > 1 && (
                <p className="px-4 pb-2 text-[11.5px] text-[#5A6B82] dark:text-[#93A4BD]">
                  +{mediaUrls.length - 1} more attached image{mediaUrls.length > 2 ? 's' : ''}
                </p>
              )}

              <div className="px-4 py-2.5 border-t border-[#E2E7EE] dark:border-[#233654] flex items-center justify-between text-[#5A6B82] dark:text-[#93A4BD]">
                <div className="flex items-center gap-4 text-[12px]">
                  <span className="inline-flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5" /> Like
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MessageCircle className="w-3.5 h-3.5" /> Comment
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Repeat2 className="w-3.5 h-3.5" /> Share
                  </span>
                </div>
                <Bookmark className="w-3.5 h-3.5" />
              </div>
            </div>

            {firstComment.trim() && (
              <div className="p-3 rounded-lg bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] text-[12px]">
                <span className="font-semibold text-[#111E33] dark:text-white mr-1.5">
                  First comment:
                </span>
                <span className="text-[#5A6B82] dark:text-[#93A4BD]">{firstComment}</span>
              </div>
            )}

            <p className="text-[11.5px] text-[#5A6B82] dark:text-[#93A4BD]">
              Preview mirrors approximate layout for {NETWORK_META[activePreviewNet].label} (
              {NETWORK_META[activePreviewNet].recommendedRatio} media recommended).
            </p>
          </div>
        </div>

        {/* Footer actions */}
        <div className="px-5 py-3.5 border-t border-[#E2E7EE] dark:border-[#233654] bg-white dark:bg-[#111E33] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => submitWithStatus('draft')}
              className="h-9 px-3.5 rounded-lg border border-[#E2E7EE] dark:border-[#233654] text-[13px] font-medium text-[#111E33] dark:text-white hover:bg-[#F6F8FA] dark:hover:bg-[#182942] transition-colors cursor-pointer whitespace-nowrap"
            >
              Save draft
            </button>
            <button
              type="button"
              onClick={() => submitWithStatus('pending_approval')}
              className="h-9 px-3.5 rounded-lg border border-[#E2E7EE] dark:border-[#233654] text-[13px] font-medium text-[#111E33] dark:text-white hover:bg-[#F6F8FA] dark:hover:bg-[#182942] transition-colors cursor-pointer whitespace-nowrap"
            >
              Send for approval
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => submitWithStatus('published')}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#0B1F3A] hover:bg-[#132C4E] dark:bg-[#1E3A64] dark:hover:bg-[#274B80] text-white text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" />
              {settings.requireApproval ? 'Submit to publish' : 'Post now'}
            </button>
            <button
              type="button"
              onClick={() => submitWithStatus('scheduled')}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#FF4C46] hover:bg-[#E63B35] text-white text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <CalendarClock className="w-3.5 h-3.5" />
              {editingPost ? 'Update schedule' : 'Schedule'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
