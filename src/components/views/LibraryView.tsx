import React, { useRef, useState } from 'react';
import { Hash, Plus, Trash2, Upload, X } from 'lucide-react';
import {
  ComposerDraftInput,
  CopyTemplate,
  HashtagSet,
  LibraryAsset,
  SocialNetwork,
} from '../../types/hootsuite';
import { NetworkIcon, SafeImage } from '../NetworkIcon';

type LibraryTab = 'media' | 'templates' | 'hashtags';

interface LibraryViewProps {
  assets: LibraryAsset[];
  templates: CopyTemplate[];
  hashtagSets: HashtagSet[];
  onAddAsset: (asset: LibraryAsset) => void;
  onRemoveAsset: (id: string) => void;
  onAddTemplate: (tpl: Omit<CopyTemplate, 'id'>) => void;
  onRemoveTemplate: (id: string) => void;
  onAddHashtagSet: (name: string, tags: string[]) => void;
  onRemoveHashtagSet: (id: string) => void;
  onOpenComposer: (input: ComposerDraftInput) => void;
}

export function LibraryView({
  assets,
  templates,
  hashtagSets,
  onAddAsset,
  onRemoveAsset,
  onAddTemplate,
  onRemoveTemplate,
  onAddHashtagSet,
  onRemoveHashtagSet,
  onOpenComposer,
}: LibraryViewProps) {
  const [tab, setTab] = useState<LibraryTab>('media');
  const [catFilter, setCatFilter] = useState<string>('all');
  const fileRef = useRef<HTMLInputElement>(null);

  const [tplOpen, setTplOpen] = useState(false);
  const [tplName, setTplName] = useState('');
  const [tplCat, setTplCat] = useState('Campaign');
  const [tplBody, setTplBody] = useState('');

  const [hsName, setHsName] = useState('');
  const [hsTags, setHsTags] = useState('');

  const filteredAssets =
    catFilter === 'all' ? assets : assets.filter((a) => a.category === catFilter);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      onAddAsset({
        id: `ast_${Date.now()}`,
        title: file.name.replace(/\.[^.]+$/, ''),
        url: String(reader.result),
        category: 'uploaded',
        aspect: 'Custom',
        tags: ['uploaded'],
        addedAt: new Date().toISOString(),
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleCreateTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tplName.trim() || !tplBody.trim()) return;
    onAddTemplate({
      name: tplName.trim(),
      category: tplCat,
      content: tplBody.trim(),
      networks: ['instagram', 'linkedin', 'x'] as SocialNetwork[],
    });
    setTplName('');
    setTplBody('');
    setTplOpen(false);
  };

  const handleCreateHashtagSet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hsName.trim() || !hsTags.trim()) return;
    const parsed = hsTags
      .split(/[\s,]+/)
      .filter(Boolean)
      .map((t) => (t.startsWith('#') ? t : `#${t}`));
    onAddHashtagSet(hsName.trim(), parsed);
    setHsName('');
    setHsTags('');
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1380px] mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-lg bg-[#EBF0F5] dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654]">
          {(
            [
              ['media', `Media (${assets.length})`],
              ['templates', `Templates (${templates.length})`],
              ['hashtags', `Hashtags (${hashtagSets.length})`],
            ] as Array<[LibraryTab, string]>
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

        {tab === 'media' && (
          <div className="flex items-center gap-2">
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="h-9 px-3 rounded-lg bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] text-[12.5px] text-[#111E33] dark:text-white"
            >
              <option value="all">All categories</option>
              <option value="product">Product</option>
              <option value="campaign">Campaign</option>
              <option value="events">Events</option>
              <option value="team">Team</option>
              <option value="uploaded">Uploaded</option>
            </select>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#FF4C46] hover:bg-[#E63B35] text-white text-[13px] font-semibold cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5" /> Upload media
            </button>
          </div>
        )}

        {tab === 'templates' && (
          <button
            type="button"
            onClick={() => setTplOpen(true)}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#FF4C46] hover:bg-[#E63B35] text-white text-[13px] font-semibold cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" /> New template
          </button>
        )}
      </div>

      {/* MEDIA GRID */}
      {tab === 'media' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredAssets.map((asset) => (
            <div
              key={asset.id}
              className="rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-[#F0F3F7] dark:bg-[#0B1424]">
                <SafeImage src={asset.url} alt={asset.title} />
              </div>
              <div className="p-3.5 space-y-2 flex-1 flex flex-col">
                <div>
                  <h3 className="text-[13.5px] font-semibold text-[#111E33] dark:text-white truncate">
                    {asset.title}
                  </h3>
                  <p className="text-[11.5px] text-[#5A6B82] dark:text-[#93A4BD] capitalize">
                    {asset.category} · {asset.aspect}
                  </p>
                </div>
                <div className="mt-auto pt-1 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenComposer({ mediaUrls: [asset.url] })}
                    className="flex-1 h-8 rounded-lg bg-[#0B1F3A] hover:bg-[#132C4E] dark:bg-[#1E3A64] text-white text-[12px] font-semibold cursor-pointer"
                  >
                    Use in post
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveAsset(asset.id)}
                    className="h-8 w-8 rounded-lg border border-[#E2E7EE] dark:border-[#233654] flex items-center justify-center text-[#5A6B82] hover:text-[#DC2626] cursor-pointer"
                    aria-label="Delete asset"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* COPY TEMPLATES */}
      {tab === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {templates.map((tpl) => (
            <div
              key={tpl.id}
              className="p-5 rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11.5px] text-[#5A6B82] dark:text-[#93A4BD]">{tpl.category}</p>
                  <h3 className="font-display text-[15px] font-bold text-[#111E33] dark:text-white">
                    {tpl.name}
                  </h3>
                </div>
                <div className="flex items-center gap-1.5">
                  {tpl.networks.map((n) => (
                    <NetworkIcon key={n} network={n} className="w-3.5 h-3.5" />
                  ))}
                </div>
              </div>
              <p className="text-[13px] leading-relaxed text-[#334155] dark:text-[#CBD5E1] whitespace-pre-wrap flex-1">
                {tpl.content}
              </p>
              <div className="flex items-center justify-between pt-2 border-t border-[#E2E7EE] dark:border-[#233654]">
                <button
                  type="button"
                  onClick={() => onOpenComposer({ content: tpl.content })}
                  className="h-8 px-3.5 rounded-lg bg-[#0B1F3A] dark:bg-[#FF4C46] text-white text-[12px] font-semibold cursor-pointer"
                >
                  Use template
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveTemplate(tpl.id)}
                  className="text-[12px] text-[#5A6B82] hover:text-[#DC2626] cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* HASHTAG SETS */}
      {tab === 'hashtags' && (
        <div className="space-y-5">
          <form
            onSubmit={handleCreateHashtagSet}
            className="p-4 rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] flex flex-wrap items-center gap-2.5"
          >
            <input
              type="text"
              value={hsName}
              onChange={(e) => setHsName(e.target.value)}
              placeholder="Collection name (e.g. Product Drop)"
              className="w-full sm:w-56 h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white focus:outline-none focus:border-[#1764E8]"
            />
            <input
              type="text"
              value={hsTags}
              onChange={(e) => setHsTags(e.target.value)}
              placeholder="#Design #Minimal #StudioLaunch"
              className="flex-1 min-w-[200px] h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white focus:outline-none focus:border-[#1764E8]"
            />
            <button
              type="submit"
              className="h-9 px-4 rounded-lg bg-[#FF4C46] hover:bg-[#E63B35] text-white text-[13px] font-semibold cursor-pointer whitespace-nowrap"
            >
              Save set
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {hashtagSets.map((set) => (
              <div
                key={set.id}
                className="p-5 rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="inline-flex items-center gap-1.5 font-display text-[15px] font-bold text-[#111E33] dark:text-white">
                    <Hash className="w-4 h-4 text-[#1764E8]" />
                    {set.name}
                  </h3>
                  <button
                    type="button"
                    onClick={() => onRemoveHashtagSet(set.id)}
                    className="text-[#5A6B82] hover:text-[#DC2626] cursor-pointer"
                    aria-label="Delete set"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-[13px] text-[#5A6B82] dark:text-[#93A4BD] leading-relaxed flex-1">
                  {set.tags.join(' ')}
                </p>
                <button
                  type="button"
                  onClick={() => onOpenComposer({ content: `\n\n${set.tags.join(' ')}` })}
                  className="h-8 px-3 rounded-lg border border-[#E2E7EE] dark:border-[#233654] text-[12px] font-semibold text-[#111E33] dark:text-white hover:bg-[#F6F8FA] dark:hover:bg-[#182942] cursor-pointer self-start"
                >
                  Open in Composer
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* New Template Modal */}
      {tplOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1F3A]/65 backdrop-blur-[2px]">
          <form
            onSubmit={handleCreateTemplate}
            className="w-full max-w-md rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] shadow-2xl overflow-hidden"
          >
            <div className="px-5 h-13 flex items-center justify-between border-b border-[#E2E7EE] dark:border-[#233654]">
              <h3 className="font-display text-[15px] font-bold text-[#111E33] dark:text-white">
                Create copy template
              </h3>
              <button type="button" onClick={() => setTplOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4 text-[#5A6B82]" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <input
                required
                type="text"
                value={tplName}
                onChange={(e) => setTplName(e.target.value)}
                placeholder="Template name"
                className="w-full h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white"
              />
              <input
                type="text"
                value={tplCat}
                onChange={(e) => setTplCat(e.target.value)}
                placeholder="Category"
                className="w-full h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white"
              />
              <textarea
                required
                rows={4}
                value={tplBody}
                onChange={(e) => setTplBody(e.target.value)}
                placeholder="Write reusable post copy with [placeholders]..."
                className="w-full p-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white"
              />
            </div>
            <div className="px-5 py-3 border-t border-[#E2E7EE] dark:border-[#233654] flex justify-end gap-2">
              <button type="button" onClick={() => setTplOpen(false)} className="h-8 px-3 rounded-lg border border-[#E2E7EE] dark:border-[#233654] text-[12.5px] cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="h-8 px-4 rounded-lg bg-[#FF4C46] text-white text-[12.5px] font-semibold cursor-pointer">
                Save template
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
