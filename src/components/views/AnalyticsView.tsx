import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowUpDown, Download, Printer } from 'lucide-react';
import { SocialAccount, SocialNetwork, SocialPost } from '../../types/hootsuite';
import {
  downloadCsv,
  formatCompactNumber,
  formatDateKey,
  formatShortDateTime,
  NETWORK_META,
} from '../../utils/format';
import { BEST_TIME_HEATMAP } from '../../data/seedData';
import { NetworkIcon } from '../NetworkIcon';

type DateRange = '7d' | '30d' | '90d';
type AnalyticsTab = 'overview' | 'best_times' | 'benchmarks';
type SortKey = 'impressions' | 'engagements' | 'clicks' | 'rate';

interface AnalyticsViewProps {
  accounts: SocialAccount[];
  posts: SocialPost[];
  theme: 'light' | 'dark';
  onOpenPost: (postId: string) => void;
}

const HEATMAP_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HEATMAP_HOURS = [
  '12a',
  '2a',
  '4a',
  '6a',
  '8a',
  '10a',
  '12p',
  '2p',
  '4p',
  '6p',
  '8p',
  '10p',
];

const BENCHMARKS = [
  { network: 'instagram' as SocialNetwork, yours: 5.4, industry: 3.1, freqYours: 5.2, freqIndustry: 4.5 },
  { network: 'linkedin' as SocialNetwork, yours: 4.8, industry: 2.8, freqYours: 3.8, freqIndustry: 3.0 },
  { network: 'tiktok' as SocialNetwork, yours: 7.9, industry: 5.6, freqYours: 4.4, freqIndustry: 4.0 },
  { network: 'x' as SocialNetwork, yours: 2.6, industry: 1.7, freqYours: 8.5, freqIndustry: 7.2 },
  { network: 'facebook' as SocialNetwork, yours: 2.1, industry: 1.5, freqYours: 3.5, freqIndustry: 4.1 },
  { network: 'youtube' as SocialNetwork, yours: 4.2, industry: 3.4, freqYours: 1.6, freqIndustry: 1.2 },
];

export function AnalyticsView({
  accounts,
  posts,
  theme,
  onOpenPost,
}: AnalyticsViewProps) {
  const [tab, setTab] = useState<AnalyticsTab>('overview');
  const [range, setRange] = useState<DateRange>('30d');
  const [network, setNetwork] = useState<SocialNetwork | 'all'>('all');
  const [sortKey, setSortKey] = useState<SortKey>('impressions');
  const [sortAsc, setSortAsc] = useState(false);

  const multiplier = range === '7d' ? 0.28 : range === '30d' ? 1 : 2.85;
  const netFactor = network === 'all' ? 1 : 0.24;

  const trendData = useMemo(() => {
    const points = range === '7d' ? 7 : range === '30d' ? 14 : 18;
    const baseImp = network === 'all' ? 21000 : 6400;
    const baseEng = network === 'all' ? 1480 : 490;
    return Array.from({ length: points }, (_, i) => {
      const wave = 1 + Math.sin(i * 0.85) * 0.28 + Math.cos(i * 0.35) * 0.14;
      const d = new Date();
      d.setDate(d.getDate() - (points - 1 - i) * (range === '90d' ? 5 : range === '30d' ? 2 : 1));
      return {
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        impressions: Math.round(baseImp * wave),
        engagements: Math.round(baseEng * wave * (0.95 + (i % 3) * 0.08)),
      };
    });
  }, [range, network]);

  const networkBreakdown = useMemo(() => {
    return (['tiktok', 'instagram', 'linkedin', 'x', 'facebook', 'youtube'] as SocialNetwork[]).map(
      (net, idx) => {
        const reachBase = [118000, 96400, 62300, 48200, 31400, 27900][idx];
        const engBase = [9100, 6420, 3980, 1840, 1120, 1590][idx];
        return {
          name: NETWORK_META[net].label.replace(' (Twitter)', ''),
          impressions: Math.round(reachBase * multiplier),
          engagements: Math.round(engBase * multiplier),
        };
      }
    );
  }, [multiplier]);

  const publishedRows = useMemo(() => {
    const rows = posts
      .filter((p) => p.status === 'published' && p.metrics)
      .filter((p) => {
        if (network === 'all') return true;
        const nets = accounts
          .filter((a) => p.accountIds.includes(a.id))
          .map((a) => a.network);
        return nets.includes(network);
      })
      .map((p) => {
        const m = p.metrics!;
        const rate = m.impressions > 0 ? (m.engagements / m.impressions) * 100 : 0;
        return { post: p, ...m, rate };
      });
    rows.sort((a, b) => (sortAsc ? a[sortKey] - b[sortKey] : b[sortKey] - a[sortKey]));
    return rows;
  }, [posts, network, accounts, sortKey, sortAsc]);

  const kpis = {
    impressions: Math.round(384200 * multiplier * netFactor),
    engagements: Math.round(24050 * multiplier * netFactor),
    clicks: Math.round(8640 * multiplier * netFactor),
    rate: network === 'tiktok' ? '7.9%' : network === 'linkedin' ? '4.8%' : '6.2%',
    followers: Math.round(
      (network === 'all'
        ? accounts.reduce((s, a) => s + a.followers, 0)
        : accounts.find((a) => a.network === network)?.followers ?? 0)
    ),
    responseTime: range === '7d' ? '28m' : '34m',
  };

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc((v) => !v);
    else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  const handleExport = () => {
    const rows: string[][] = [
      ['Post', 'Date', 'Impressions', 'Engagements', 'Rate %', 'Link Clicks'],
      ...publishedRows.map((r) => [
        r.post.content,
        formatShortDateTime(r.post.scheduledAt),
        String(r.impressions),
        String(r.engagements),
        r.rate.toFixed(2),
        String(r.clicks),
      ]),
    ];
    downloadCsv(`hootsuite-analytics-${range}-${formatDateKey(new Date())}.csv`, rows);
  };

  const gridStroke = theme === 'dark' ? '#233654' : '#E2E7EE';
  const tickFill = theme === 'dark' ? '#93A4BD' : '#5A6B82';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#111E33' : '#FFFFFF',
    borderColor: theme === 'dark' ? '#233654' : '#E2E7EE',
    borderRadius: 10,
    fontSize: 12,
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1400px] mx-auto space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center p-1 rounded-lg bg-[#EBF0F5] dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654]">
            {(
              [
                ['overview', 'Overview'],
                ['best_times', 'Best time to post'],
                ['benchmarks', 'Benchmarks'],
              ] as Array<[AnalyticsTab, string]>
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

          <div className="inline-flex items-center p-1 rounded-lg bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654]">
            {(['7d', '30d', '90d'] as DateRange[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`px-2.5 py-1 rounded-md font-mono-num text-[12px] font-semibold cursor-pointer ${
                  range === r
                    ? 'bg-[#0B1F3A] text-white dark:bg-[#FF4C46]'
                    : 'text-[#5A6B82] dark:text-[#93A4BD]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <select
            value={network}
            onChange={(e) => setNetwork(e.target.value as SocialNetwork | 'all')}
            className="h-9 px-3 rounded-lg bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] text-[12.5px] text-[#111E33] dark:text-white"
          >
            <option value="all">All networks</option>
            {(['instagram', 'x', 'linkedin', 'facebook', 'tiktok', 'youtube'] as SocialNetwork[]).map(
              (n) => (
                <option key={n} value={n}>
                  {NETWORK_META[n].label}
                </option>
              )
            )}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#E2E7EE] dark:border-[#233654] bg-white dark:bg-[#111E33] text-[12.5px] font-medium text-[#111E33] dark:text-white hover:bg-[#F6F8FA] cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" /> Print report
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0B1F3A] hover:bg-[#132C4E] dark:bg-[#FF4C46] dark:hover:bg-[#E63B35] text-white text-[12.5px] font-semibold cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-[#E2E7EE] dark:divide-[#233654]">
        {[
          { label: 'Impressions', value: formatCompactNumber(kpis.impressions), delta: '+18.4%' },
          { label: 'Engagements', value: formatCompactNumber(kpis.engagements), delta: '+12.1%' },
          { label: 'Eng. rate', value: kpis.rate, delta: '+0.8pt' },
          { label: 'Link clicks', value: formatCompactNumber(kpis.clicks), delta: '+22.6%' },
          { label: 'Followers', value: formatCompactNumber(kpis.followers), delta: '+6.4%' },
          { label: 'Avg. reply time', value: kpis.responseTime, delta: '-19%' },
        ].map((stat) => (
          <div key={stat.label} className="p-4">
            <p className="text-[12px] text-[#5A6B82] dark:text-[#93A4BD]">{stat.label}</p>
            <p className="font-mono-num text-[22px] font-bold text-[#111E33] dark:text-white mt-0.5">
              {stat.value}
            </p>
            <p className="font-mono-num text-[11.5px] text-[#15803D] dark:text-[#4ADE80] mt-0.5">
              {stat.delta} vs prev
            </p>
          </div>
        ))}
      </section>

      {tab === 'overview' && (
        <>
          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <section className="lg:col-span-7 p-5 rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654]">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-display text-[15px] font-bold text-[#111E33] dark:text-white">
                    Impressions & engagement trend
                  </h3>
                  <p className="text-[12px] text-[#5A6B82] dark:text-[#93A4BD]">
                    {range === '7d' ? 'Last 7 days' : range === '30d' ? 'Last 30 days' : 'Last 90 days'} ·{' '}
                    {network === 'all' ? 'All networks' : NETWORK_META[network].label}
                  </p>
                </div>
              </div>
              <div className="h-[270px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                    <defs>
                      <linearGradient id="hootImp" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1764E8" stopOpacity={0.22} />
                        <stop offset="95%" stopColor="#1764E8" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: tickFill, fontSize: 11 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fill: tickFill, fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={formatCompactNumber} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Area
                      type="monotone"
                      dataKey="impressions"
                      name="Impressions"
                      stroke="#1764E8"
                      strokeWidth={2}
                      fill="url(#hootImp)"
                    />
                    <Area
                      type="monotone"
                      dataKey="engagements"
                      name="Engagements"
                      stroke="#FF4C46"
                      strokeWidth={2}
                      fillOpacity={0}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="lg:col-span-5 p-5 rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654]">
              <h3 className="font-display text-[15px] font-bold text-[#111E33] dark:text-white mb-1">
                Performance by network
              </h3>
              <p className="text-[12px] text-[#5A6B82] dark:text-[#93A4BD] mb-4">
                Total impressions across connected channels
              </p>
              <div className="h-[270px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={networkBreakdown} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: tickFill, fontSize: 11 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fill: tickFill, fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={formatCompactNumber} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar
                      dataKey="impressions"
                      name="Impressions"
                      fill={theme === 'dark' ? '#4D8EFF' : '#0B1F3A'}
                      radius={[6, 6, 0, 0]}
                    />
                    <Bar dataKey="engagements" name="Engagements" fill="#FF4C46" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          {/* Sortable Top Posts Table */}
          <section className="rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E7EE] dark:border-[#233654]">
              <h3 className="font-display text-[15px] font-bold text-[#111E33] dark:text-white">
                Top performing posts
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead className="bg-[#F6F8FA] dark:bg-[#0B1424] border-b border-[#E2E7EE] dark:border-[#233654] text-[12px] text-[#5A6B82] dark:text-[#93A4BD]">
                  <tr>
                    <th className="py-2.5 px-5 font-medium">Post</th>
                    <th className="py-2.5 px-4 font-medium">Networks</th>
                    <th className="py-2.5 px-4 font-medium text-right">
                      <button type="button" onClick={() => handleSort('impressions')} className="inline-flex items-center gap-1 cursor-pointer">
                        Impressions <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-2.5 px-4 font-medium text-right">
                      <button type="button" onClick={() => handleSort('engagements')} className="inline-flex items-center gap-1 cursor-pointer">
                        Engagements <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-2.5 px-4 font-medium text-right">
                      <button type="button" onClick={() => handleSort('rate')} className="inline-flex items-center gap-1 cursor-pointer">
                        Rate <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-2.5 px-5 font-medium text-right">
                      <button type="button" onClick={() => handleSort('clicks')} className="inline-flex items-center gap-1 cursor-pointer">
                        Clicks <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E7EE] dark:divide-[#233654]">
                  {publishedRows.map((row) => {
                    const postAccs = accounts.filter((a) => row.post.accountIds.includes(a.id));
                    return (
                      <tr
                        key={row.post.id}
                        onClick={() => onOpenPost(row.post.id)}
                        className="hover:bg-[#F6F8FA] dark:hover:bg-[#182942]/60 cursor-pointer transition-colors"
                      >
                        <td className="py-3 px-5 max-w-md">
                          <p className="text-[#111E33] dark:text-white line-clamp-1">
                            {row.post.content}
                          </p>
                          <p className="font-mono-num text-[11px] text-[#7A8AA0] mt-0.5">
                            {formatShortDateTime(row.post.scheduledAt)}
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5">
                            {postAccs.map((a) => (
                              <NetworkIcon key={a.id} network={a.network} className="w-4 h-4" />
                            ))}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right font-mono-num text-[#111E33] dark:text-white">
                          {formatCompactNumber(row.impressions)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono-num text-[#111E33] dark:text-white">
                          {formatCompactNumber(row.engagements)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono-num font-semibold text-[#15803D] dark:text-[#4ADE80]">
                          {row.rate.toFixed(1)}%
                        </td>
                        <td className="py-3 px-5 text-right font-mono-num text-[#111E33] dark:text-white">
                          {formatCompactNumber(row.clicks)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {tab === 'best_times' && (
        <section className="p-5 sm:p-6 rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-[16px] font-bold text-[#111E33] dark:text-white">
                Best time to publish heatmap
              </h3>
              <p className="text-[12.5px] text-[#5A6B82] dark:text-[#93A4BD]">
                Darker cells indicate higher predicted audience engagement index (0–100).
              </p>
            </div>
            <div className="flex items-center gap-2 text-[11.5px] text-[#5A6B82] dark:text-[#93A4BD]">
              <span>Low</span>
              <span className="w-4 h-4 rounded bg-[#EBF2FC] dark:bg-[#15243D]" />
              <span className="w-4 h-4 rounded bg-[#8FB8F8] dark:bg-[#1D4E9B]" />
              <span className="w-4 h-4 rounded bg-[#1764E8]" />
              <span>Peak</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[640px] space-y-1.5">
              <div className="grid grid-cols-[52px_repeat(12,1fr)] gap-1.5 text-[11px] font-mono-num text-[#5A6B82] dark:text-[#93A4BD]">
                <span />
                {HEATMAP_HOURS.map((h) => (
                  <span key={h} className="text-center">
                    {h}
                  </span>
                ))}
              </div>
              {BEST_TIME_HEATMAP.map((row, dayIdx) => (
                <div key={HEATMAP_DAYS[dayIdx]} className="grid grid-cols-[52px_repeat(12,1fr)] gap-1.5 items-center">
                  <span className="text-[12px] font-semibold text-[#111E33] dark:text-white">
                    {HEATMAP_DAYS[dayIdx]}
                  </span>
                  {row.map((val, hIdx) => {
                    const opacity = Math.max(0.1, val / 100);
                    return (
                      <div
                        key={hIdx}
                        title={`${HEATMAP_DAYS[dayIdx]} ${HEATMAP_HOURS[hIdx]} — Score ${val}/100`}
                        className="h-9 rounded-md flex items-center justify-center font-mono-num text-[11px] font-medium transition-transform hover:scale-105"
                        style={{
                          backgroundColor: `rgba(23, 100, 232, ${opacity})`,
                          color: val >= 55 ? '#FFFFFF' : theme === 'dark' ? '#CBD5E1' : '#111E33',
                        }}
                      >
                        {val}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {tab === 'benchmarks' && (
        <section className="rounded-xl bg-white dark:bg-[#111E33] border border-[#E2E7EE] dark:border-[#233654] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E7EE] dark:border-[#233654]">
            <h3 className="font-display text-[15px] font-bold text-[#111E33] dark:text-white">
              Industry benchmarks — Design & consumer goods
            </h3>
            <p className="text-[12.5px] text-[#5A6B82] dark:text-[#93A4BD]">
              Compare your engagement rate and weekly publishing cadence against peer medians.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="bg-[#F6F8FA] dark:bg-[#0B1424] border-b border-[#E2E7EE] dark:border-[#233654] text-[12px] text-[#5A6B82] dark:text-[#93A4BD]">
                <tr>
                  <th className="py-3 px-5 font-medium">Network</th>
                  <th className="py-3 px-4 font-medium text-right">Your eng. rate</th>
                  <th className="py-3 px-4 font-medium text-right">Industry median</th>
                  <th className="py-3 px-4 font-medium text-right">Posts / week (you)</th>
                  <th className="py-3 px-5 font-medium text-right">Posts / week (median)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E7EE] dark:divide-[#233654]">
                {BENCHMARKS.map((row) => (
                  <tr key={row.network}>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-2.5">
                        <NetworkIcon network={row.network} className="w-4 h-4" />
                        <span className="font-medium text-[#111E33] dark:text-white">
                          {NETWORK_META[row.network].label}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-num font-semibold text-[#15803D] dark:text-[#4ADE80]">
                      {row.yours.toFixed(1)}%
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-num text-[#5A6B82] dark:text-[#93A4BD]">
                      {row.industry.toFixed(1)}%
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-num text-[#111E33] dark:text-white">
                      {row.freqYours.toFixed(1)}
                    </td>
                    <td className="py-3.5 px-5 text-right font-mono-num text-[#5A6B82] dark:text-[#93A4BD]">
                      {row.freqIndustry.toFixed(1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
