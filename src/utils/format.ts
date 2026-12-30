import { PostStatus, SocialNetwork } from '../types/hootsuite';

export const NETWORK_META: Record<
  SocialNetwork,
  {
    label: string;
    shortLabel: string;
    color: string;
    bgSoft: string;
    charLimit: number;
    recommendedRatio: string;
  }
> = {
  instagram: {
    label: 'Instagram',
    shortLabel: 'IG',
    color: '#E1306C',
    bgSoft: '#FDE8F0',
    charLimit: 2200,
    recommendedRatio: '4:5 / 1:1',
  },
  x: {
    label: 'X (Twitter)',
    shortLabel: 'X',
    color: '#111827',
    bgSoft: '#ECEEF1',
    charLimit: 280,
    recommendedRatio: '16:9',
  },
  linkedin: {
    label: 'LinkedIn',
    shortLabel: 'IN',
    color: '#0A66C2',
    bgSoft: '#E6F0FA',
    charLimit: 3000,
    recommendedRatio: '1.91:1',
  },
  facebook: {
    label: 'Facebook',
    shortLabel: 'FB',
    color: '#1877F2',
    bgSoft: '#E7F1FE',
    charLimit: 63206,
    recommendedRatio: '16:9 / 1:1',
  },
  tiktok: {
    label: 'TikTok',
    shortLabel: 'TT',
    color: '#0F172A',
    bgSoft: '#EBF0F5',
    charLimit: 2200,
    recommendedRatio: '9:16',
  },
  youtube: {
    label: 'YouTube',
    shortLabel: 'YT',
    color: '#DC2626',
    bgSoft: '#FDECEC',
    charLimit: 5000,
    recommendedRatio: '16:9',
  },
};

export const STATUS_META: Record<
  PostStatus,
  { label: string; colorClass: string; dotColor: string }
> = {
  published: {
    label: 'Published',
    colorClass: 'text-[#15803D] dark:text-[#4ADE80]',
    dotColor: '#16A34A',
  },
  scheduled: {
    label: 'Scheduled',
    colorClass: 'text-[#1764E8] dark:text-[#60A5FA]',
    dotColor: '#1764E8',
  },
  draft: {
    label: 'Draft',
    colorClass: 'text-[#5A6B82] dark:text-[#93A4BD]',
    dotColor: '#64748B',
  },
  pending_approval: {
    label: 'Needs approval',
    colorClass: 'text-[#B45309] dark:text-[#FBBF24]',
    dotColor: '#D97706',
  },
  rejected: {
    label: 'Changes requested',
    colorClass: 'text-[#DC2626] dark:text-[#F87171]',
    dotColor: '#DC2626',
  },
};

export function formatCompactNumber(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(num >= 10_000 ? 0 : 1)}K`;
  return num.toString();
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const absSec = Math.floor(Math.abs(diffMs) / 1000);
  const future = diffMs < 0;

  if (absSec < 60) return future ? 'in <1m' : 'Just now';
  const mins = Math.floor(absSec / 60);
  if (mins < 60) return future ? `in ${mins}m` : `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return future ? `in ${hrs}h` : `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return future ? `in ${days}d` : `${days}d ago`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatShortDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function toDateTimeLocalValue(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function generateShortLink(): string {
  const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let slug = '';
  for (let i = 0; i < 6; i++) {
    slug += chars[Math.floor(Math.random() * chars.length)];
  }
  return `https://ow.ly/${slug}`;
}

export function appendUtmParams(
  rawUrl: string,
  source: string,
  medium: string,
  campaign: string
): string {
  try {
    const normalized = rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`;
    const url = new URL(normalized);
    if (source) url.searchParams.set('utm_source', source);
    if (medium) url.searchParams.set('utm_medium', medium);
    if (campaign) url.searchParams.set('utm_campaign', campaign);
    return url.toString();
  } catch {
    return rawUrl;
  }
}

export function downloadCsv(filename: string, rows: string[][]): void {
  const csv = rows
    .map((row) =>
      row
        .map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`)
        .join(',')
    )
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}
