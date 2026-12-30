import React, { useState } from 'react';
import { Moon, Plus, RotateCcw, Sun, Trash2, X } from 'lucide-react';
import {
  SavedReply,
  SocialAccount,
  SocialNetwork,
  WorkspaceSettings,
} from '../../types/hootsuite';
import { formatCompactNumber, NETWORK_META } from '../../utils/format';
import { NetworkIcon } from '../NetworkIcon';

interface SettingsViewProps {
  settings: WorkspaceSettings;
  accounts: SocialAccount[];
  savedReplies: SavedReply[];
  onUpdateSettings: (partial: Partial<WorkspaceSettings>) => void;
  onToggleAccount: (id: string) => void;
  onAddAccount: (acc: Omit<SocialAccount, 'id'>) => void;
  onRemoveAccount: (id: string) => void;
  onAddSavedReply: (reply: Omit<SavedReply, 'id'>) => void;
  onRemoveSavedReply: (id: string) => void;
  onResetWorkspace: () => void;
}

export function SettingsView({
  settings,
  accounts,
  savedReplies,
  onUpdateSettings,
  onToggleAccount,
  onAddAccount,
  onRemoveAccount,
  onAddSavedReply,
  onRemoveSavedReply,
  onResetWorkspace,
}: SettingsViewProps) {
  const [connectOpen, setConnectOpen] = useState(false);
  const [newNet, setNewNet] = useState<SocialNetwork>('instagram');
  const [newAccName, setNewAccName] = useState('');
  const [newHandle, setNewHandle] = useState('');

  const [srTitle, setSrTitle] = useState('');
  const [srShortcut, setSrShortcut] = useState('');
  const [srContent, setSrContent] = useState('');

  const [confirmReset, setConfirmReset] = useState(false);

  const handleConnect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccName.trim() || !newHandle.trim()) return;
    onAddAccount({
      network: newNet,
      name: newAccName.trim(),
      handle: newHandle.trim().startsWith('@') ? newHandle.trim() : `@${newHandle.trim()}`,
      initials: newAccName
        .trim()
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
      followers: 0,
      followerDeltaPct: 0,
      connected: true,
      accentColor: NETWORK_META[newNet].color,
    });
    setNewAccName('');
    setNewHandle('');
    setConnectOpen(false);
  };

  const handleAddReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!srTitle.trim() || !srContent.trim()) return;
    onAddSavedReply({
      title: srTitle.trim(),
      shortcut: srShortcut.trim().startsWith('/')
        ? srShortcut.trim()
        : `/${srShortcut.trim() || 'reply'}`,
      content: srContent.trim(),
    });
    setSrTitle('');
    setSrShortcut('');
    setSrContent('');
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1040px] mx-auto space-y-6">
      {/* Workspace Preferences */}
      <section className="rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="font-display text-[16px] font-bold text-[#111E33] dark:text-white">
            Workspace preferences
          </h2>
          <p className="text-[12.5px] text-[#5A6B82] dark:text-[#93A4BD] mt-0.5">
            All publishing, analytics, listening, inbox, and team tools are unlocked locally in this browser.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[12px] font-semibold text-[#111E33] dark:text-white mb-1">
              Workspace name
            </label>
            <input
              type="text"
              value={settings.workspaceName}
              onChange={(e) => onUpdateSettings({ workspaceName: e.target.value })}
              className="w-full h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white focus:outline-none focus:border-[#1764E8]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-[#111E33] dark:text-white mb-1">
              Default timezone
            </label>
            <select
              value={settings.timezone}
              onChange={(e) => onUpdateSettings({ timezone: e.target.value })}
              className="w-full h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white"
            >
              <option>America/Los_Angeles (PST)</option>
              <option>America/New_York (EST)</option>
              <option>Europe/London (GMT)</option>
              <option>Europe/Berlin (CET)</option>
              <option>Asia/Kolkata (IST)</option>
              <option>Asia/Tokyo (JST)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#E2E7EE] dark:border-[#233654]">
          <div>
            <p className="text-[13.5px] font-semibold text-[#111E33] dark:text-white">
              Require approval before publishing
            </p>
            <p className="text-[12px] text-[#5A6B82] dark:text-[#93A4BD]">
              Route posts submitted with “Post now” to the Team approvals queue.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onUpdateSettings({ requireApproval: !settings.requireApproval })}
            className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
              settings.requireApproval ? 'bg-[#FF4C46]' : 'bg-[#CBD5E1] dark:bg-[#334B70]'
            }`}
            role="switch"
            aria-checked={settings.requireApproval}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                settings.requireApproval ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#E2E7EE] dark:border-[#233654]">
          <div>
            <p className="text-[13.5px] font-semibold text-[#111E33] dark:text-white">
              Appearance
            </p>
            <p className="text-[12px] text-[#5A6B82] dark:text-[#93A4BD]">
              Switch between light and dark workspace surfaces.
            </p>
          </div>
          <div className="inline-flex items-center p-1 rounded-lg bg-[#F0F3F7] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654]">
            <button
              type="button"
              onClick={() => onUpdateSettings({ theme: 'light' })}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[12px] font-semibold cursor-pointer ${
                settings.theme === 'light'
                  ? 'bg-white text-[#111E33] shadow-sm'
                  : 'text-[#5A6B82] dark:text-[#93A4BD]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" /> Light
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ theme: 'dark' })}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[12px] font-semibold cursor-pointer ${
                settings.theme === 'dark'
                  ? 'bg-[#1E3352] text-white shadow-sm'
                  : 'text-[#5A6B82] dark:text-[#93A4BD]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" /> Dark
            </button>
          </div>
        </div>
      </section>

      {/* Connected Social Accounts */}
      <section className="rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E7EE] dark:border-[#233654] flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-[16px] font-bold text-[#111E33] dark:text-white">
              Connected social accounts
            </h2>
            <p className="text-[12.5px] text-[#5A6B82] dark:text-[#93A4BD]">
              No account caps — add as many simulated profiles as you need for UI workflows.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConnectOpen(true)}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0B1F3A] dark:bg-[#FF4C46] text-white text-[12.5px] font-semibold cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" /> Connect account
          </button>
        </div>

        <div className="divide-y divide-[#E2E7EE] dark:divide-[#233654]">
          {accounts.map((acc) => (
            <div key={acc.id} className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <NetworkIcon network={acc.network} className="w-5 h-5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[13.5px] font-semibold text-[#111E33] dark:text-white truncate">
                    {acc.name}
                  </p>
                  <p className="text-[12px] text-[#5A6B82] dark:text-[#93A4BD] truncate">
                    {acc.handle} · {formatCompactNumber(acc.followers)} followers
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleAccount(acc.id)}
                  className={`h-8 px-3 rounded-lg border text-[12px] font-medium cursor-pointer ${
                    acc.connected
                      ? 'border-[#E2E7EE] dark:border-[#233654] text-[#15803D] dark:text-[#4ADE80]'
                      : 'border-[#E2E7EE] dark:border-[#233654] text-[#5A6B82]'
                  }`}
                >
                  {acc.connected ? 'Active' : 'Paused'}
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveAccount(acc.id)}
                  className="p-2 rounded-lg text-[#5A6B82] hover:text-[#DC2626] cursor-pointer"
                  aria-label={`Remove ${acc.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Saved Replies */}
      <section className="rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-[16px] font-bold text-[#111E33] dark:text-white">
          Inbox saved replies
        </h2>
        <form onSubmit={handleAddReply} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <input
            type="text"
            value={srTitle}
            onChange={(e) => setSrTitle(e.target.value)}
            placeholder="Title (e.g. Refund Policy)"
            className="sm:col-span-4 h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white"
          />
          <input
            type="text"
            value={srShortcut}
            onChange={(e) => setSrShortcut(e.target.value)}
            placeholder="/shortcut"
            className="sm:col-span-2 h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] font-mono-num text-[12.5px] text-[#111E33] dark:text-white"
          />
          <input
            type="text"
            value={srContent}
            onChange={(e) => setSrContent(e.target.value)}
            placeholder="Reply message..."
            className="sm:col-span-4 h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white"
          />
          <button
            type="submit"
            className="sm:col-span-2 h-9 rounded-lg bg-[#0B1F3A] dark:bg-[#FF4C46] text-white text-[12.5px] font-semibold cursor-pointer"
          >
            Add reply
          </button>
        </form>
        <div className="divide-y divide-[#E2E7EE] dark:divide-[#233654]">
          {savedReplies.map((sr) => (
            <div key={sr.id} className="py-3 flex items-start justify-between gap-3">
              <div>
                <p className="text-[13px] font-semibold text-[#111E33] dark:text-white">
                  {sr.title}{' '}
                  <span className="font-mono-num font-normal text-[#7A8AA0] ml-1">
                    {sr.shortcut}
                  </span>
                </p>
                <p className="text-[12.5px] text-[#5A6B82] dark:text-[#93A4BD] mt-0.5">
                  {sr.content}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onRemoveSavedReply(sr.id)}
                className="p-1.5 text-[#5A6B82] hover:text-[#DC2626] cursor-pointer"
                aria-label="Delete saved reply"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Local Data Reset */}
      <section className="rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-[15px] font-bold text-[#111E33] dark:text-white">
            Local browser storage
          </h3>
          <p className="text-[12.5px] text-[#5A6B82] dark:text-[#93A4BD]">
            Changes persist locally in your browser without any database connection.
          </p>
        </div>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-[#E2E7EE] dark:border-[#233654] text-[13px] font-medium text-[#DC2626] hover:bg-[#FEF2F2] dark:hover:bg-[#2F1114] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset sample data
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onResetWorkspace();
                setConfirmReset(false);
              }}
              className="h-9 px-4 rounded-lg bg-[#DC2626] text-white text-[13px] font-semibold cursor-pointer"
            >
              Confirm reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="h-9 px-3 text-[13px] text-[#5A6B82] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}
      </section>

      {/* Connect Account Modal */}
      {connectOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1F3A]/65 backdrop-blur-[2px]">
          <form
            onSubmit={handleConnect}
            className="w-full max-w-sm rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] shadow-2xl overflow-hidden"
          >
            <div className="px-5 h-13 flex items-center justify-between border-b border-[#E2E7EE] dark:border-[#233654]">
              <h3 className="font-display text-[15px] font-bold text-[#111E33] dark:text-white">
                Connect social account
              </h3>
              <button type="button" onClick={() => setConnectOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4 text-[#5A6B82]" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <select
                value={newNet}
                onChange={(e) => setNewNet(e.target.value as SocialNetwork)}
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
              <input
                required
                type="text"
                value={newAccName}
                onChange={(e) => setNewAccName(e.target.value)}
                placeholder="Display name"
                className="w-full h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white"
              />
              <input
                required
                type="text"
                value={newHandle}
                onChange={(e) => setNewHandle(e.target.value)}
                placeholder="@yourhandle"
                className="w-full h-9 px-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] text-[13px] text-[#111E33] dark:text-white"
              />
            </div>
            <div className="px-5 py-3 border-t border-[#E2E7EE] dark:border-[#233654] flex justify-end gap-2">
              <button type="button" onClick={() => setConnectOpen(false)} className="h-8 px-3 rounded-lg border border-[#E2E7EE] dark:border-[#233654] text-[12.5px] cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="h-8 px-4 rounded-lg bg-[#FF4C46] text-white text-[12.5px] font-semibold cursor-pointer">
                Connect
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
