import React, { useState } from 'react';
import { CalendarPlus, FileSpreadsheet, X } from 'lucide-react';
import { SocialAccount } from '../types/hootsuite';
import { NetworkIcon } from './NetworkIcon';

interface BulkComposerModalProps {
  accounts: SocialAccount[];
  onClose: () => void;
  onImportPosts: (items: Array<{ content: string; scheduledAt: string; accountIds: string[] }>) => void;
}

const SAMPLE_CSV = `2027-01-05 10:00,Kick off the new year with our winter lookbook — clean lines, warmer layers.,https://northstarstudio.co/lookbook
2027-01-07 14:30,Three ways our studio teams organize weekly content sprints without burnout.,
2027-01-09 11:00,Weekend coffee tip: use a 1:15 pour-over ratio with water at 93°C.,`;

export function BulkComposerModal({
  accounts,
  onClose,
  onImportPosts,
}: BulkComposerModalProps) {
  const connected = accounts.filter((a) => a.connected);
  const [selectedIds, setSelectedIds] = useState<string[]>(
    connected.slice(0, 2).map((a) => a.id)
  );
  const [rawText, setRawText] = useState(SAMPLE_CSV);
  const [error, setError] = useState('');

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setRawText(String(reader.result));
    reader.readAsText(file);
  };

  const parsedRows = rawText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split(',');
      const dateRaw = parts[0]?.trim() ?? '';
      const text = parts[1]?.trim() ?? '';
      const link = parts[2]?.trim() ?? '';
      const parsedDate = new Date(dateRaw.replace(' ', 'T'));
      const valid = !Number.isNaN(parsedDate.getTime()) && text.length > 0;
      return {
        valid,
        scheduledAt: valid ? parsedDate.toISOString() : '',
        content: link ? `${text} ${link}` : text,
        rawDate: dateRaw,
      };
    });

  const validRows = parsedRows.filter((r) => r.valid);

  const handleSubmit = () => {
    if (selectedIds.length === 0) {
      setError('Select at least one social account.');
      return;
    }
    if (validRows.length === 0) {
      setError('Add at least one valid row formatted as YYYY-MM-DD HH:mm,Message,OptionalLink.');
      return;
    }
    onImportPosts(
      validRows.map((r) => ({
        content: r.content,
        scheduledAt: r.scheduledAt,
        accountIds: selectedIds,
      }))
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1F3A]/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Bulk composer"
    >
      <div className="w-full max-w-2xl rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] shadow-2xl overflow-hidden">
        <div className="px-5 h-14 flex items-center justify-between border-b border-[#E2E7EE] dark:border-[#233654]">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-[#1764E8]" />
            <h2 className="font-display text-[15px] font-bold text-[#111E33] dark:text-white">
              Bulk schedule posts
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#5A6B82] hover:bg-[#F0F3F7] dark:hover:bg-[#182942] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="block text-[12px] font-semibold text-[#111E33] dark:text-white mb-2">
              Target accounts
            </label>
            <div className="flex flex-wrap gap-2">
              {connected.map((acc) => {
                const active = selectedIds.includes(acc.id);
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() =>
                      setSelectedIds((prev) =>
                        active ? prev.filter((id) => id !== acc.id) : [...prev, acc.id]
                      )
                    }
                    className={`inline-flex items-center gap-2 h-8 px-3 rounded-lg border text-[12px] font-medium cursor-pointer ${
                      active
                        ? 'bg-[#0B1F3A] text-white border-[#0B1F3A] dark:bg-[#1E3A64] dark:border-[#4D8EFF]'
                        : 'bg-[#F6F8FA] text-[#111E33] border-[#E2E7EE] dark:bg-[#0B1424] dark:text-[#CBD5E1] dark:border-[#233654]'
                    }`}
                  >
                    <NetworkIcon network={acc.network} className="w-3.5 h-3.5" />
                    {acc.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[12px] font-semibold text-[#111E33] dark:text-white">
                CSV lines (YYYY-MM-DD HH:mm,Message,OptionalLink)
              </label>
              <label className="text-[12px] font-medium text-[#1764E8] dark:text-[#60A5FA] hover:underline cursor-pointer">
                Upload .csv
                <input type="file" accept=".csv,.txt" className="hidden" onChange={handleFile} />
              </label>
            </div>
            <textarea
              rows={6}
              value={rawText}
              onChange={(e) => {
                setRawText(e.target.value);
                setError('');
              }}
              className="w-full p-3 rounded-lg bg-[#F6F8FA] dark:bg-[#0B1424] border border-[#E2E7EE] dark:border-[#233654] font-mono-num text-[12px] text-[#111E33] dark:text-white focus:outline-none focus:border-[#1764E8]"
            />
            <p className="text-[12px] text-[#5A6B82] dark:text-[#93A4BD]">
              {validRows.length} valid post{validRows.length === 1 ? '' : 's'} ready to queue.
            </p>
          </div>

          {error && <p className="text-[12.5px] font-medium text-[#DC2626]">{error}</p>}
        </div>

        <div className="px-5 py-3.5 border-t border-[#E2E7EE] dark:border-[#233654] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-lg border border-[#E2E7EE] dark:border-[#233654] text-[13px] font-medium text-[#111E33] dark:text-white hover:bg-[#F6F8FA] dark:hover:bg-[#182942] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#FF4C46] hover:bg-[#E63B35] text-white text-[13px] font-semibold cursor-pointer"
          >
            <CalendarPlus className="w-4 h-4" />
            Schedule {validRows.length} post{validRows.length === 1 ? '' : 's'}
          </button>
        </div>
      </div>
    </div>
  );
}
