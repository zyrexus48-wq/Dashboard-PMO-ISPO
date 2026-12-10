import React, { useMemo, useState } from 'react';
import { BarChart3, PieChart, Sparkles, TrendingUp } from 'lucide-react';
import { DashboardFilters, ProjectRecord } from '../types/project';
import { computeBreakdownBy } from '../utils/analytics';

interface InteractiveChartsProps {
  records: ProjectRecord[];
  filters: DashboardFilters;
  onChangeFilters: (next: DashboardFilters) => void;
  onSelectDrillDown: (title: string, subtitle: string, subset: ProjectRecord[]) => void;
}

const STATUS_META: Record<
  string,
  { label: string; color: string; stroke: string; bgBar: string; text: string }
> = {
  CLOSED: {
    label: 'Closed (Selesai)',
    color: '#10b981',
    stroke: 'stroke-emerald-500',
    bgBar: 'bg-emerald-500',
    text: 'text-emerald-600 dark:text-emerald-400',
  },
  OGP: {
    label: 'OGP (Proses BAST)',
    color: '#0ea5e9',
    stroke: 'stroke-sky-500',
    bgBar: 'bg-sky-500',
    text: 'text-sky-600 dark:text-sky-400',
  },
  REVISION: {
    label: 'Revision (Revisi)',
    color: '#f59e0b',
    stroke: 'stroke-amber-500',
    bgBar: 'bg-amber-500',
    text: 'text-amber-600 dark:text-amber-400',
  },
  NS: {
    label: 'NS (Belum Submit)',
    color: '#f43f5e',
    stroke: 'stroke-rose-500',
    bgBar: 'bg-rose-500',
    text: 'text-rose-600 dark:text-rose-400',
  },
};

function getProgressCategoryColor(progress: string): string {
  const up = progress.toUpperCase();
  if (up.includes('TAKE OUT') || up === 'DONE' || up.includes('DONE -')) return 'bg-emerald-500';
  if (up.includes('ONLINE APPROVE') || up.includes('SIGNING') || up.includes('CHECK BY')) return 'bg-sky-500';
  if (up.includes('REVISION')) return 'bg-amber-500';
  if (up.includes('ISSUE')) return 'bg-rose-500';
  return 'bg-indigo-500/80';
}

export const InteractiveCharts: React.FC<InteractiveChartsProps> = ({
  records,
  filters,
  onChangeFilters,
  onSelectDrillDown,
}) => {
  const [hoveredStatus, setHoveredStatus] = useState<string | null>(null);
  const [hoveredSegment, setHoveredSegment] = useState<string | null>(null);
  const [hoveredStage, setHoveredStage] = useState<string | null>(null);
  const [rightTab, setRightTab] = useState<'tahunSpk' | 'namaMitra' | 'namaPm'>('tahunSpk');

  const statusBreakdown = useMemo(() => {
    const order = ['CLOSED', 'OGP', 'REVISION', 'NS'];
    const raw = computeBreakdownBy(records, 'validasiStatus');
    return raw.sort((a, b) => {
      const ia = order.indexOf(a.key.toUpperCase());
      const ib = order.indexOf(b.key.toUpperCase());
      if (ia !== -1 && ib !== -1) return ia - ib;
      return b.total - a.total;
    });
  }, [records]);

  const progressBreakdown = useMemo(
    () => computeBreakdownBy(records, 'progressBast').slice(0, 12),
    [records]
  );

  const segmentBreakdown = useMemo(() => computeBreakdownBy(records, 'segmen'), [records]);

  const rankingBreakdown = useMemo(() => {
    const raw = computeBreakdownBy(records, rightTab);
    if (rightTab === 'tahunSpk') {
      return raw.sort((a, b) => b.key.localeCompare(a.key));
    }
    return raw.slice(0, 10);
  }, [records, rightTab]);

  // Donut Ring Math
  const totalCount = records.length || 1;
  const radius = 66;
  const circumference = 2 * Math.PI * radius;
  let runningOffset = 0;

  const donutSlices = statusBreakdown.map((item) => {
    const fraction = item.total / totalCount;
    const dashLength = fraction * circumference;
    const offset = runningOffset;
    runningOffset += dashLength;
    return {
      ...item,
      fraction,
      dashLength,
      offset,
      meta: STATUS_META[item.key.toUpperCase()] ?? {
        label: item.key,
        color: '#64748b',
        stroke: 'stroke-slate-500',
        bgBar: 'bg-slate-500',
        text: 'text-slate-500',
      },
    };
  });

  const activeDonutItem = hoveredStatus
    ? donutSlices.find((s) => s.key === hoveredStatus)
    : null;

  const maxProgressTotal = progressBreakdown[0]?.total || 1;
  const maxSegmentTotal = segmentBreakdown[0]?.total || 1;
  const maxRankingTotal = Math.max(...rankingBreakdown.map((r) => r.total), 1);

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Chart 1: Interactive Status Donut (4 cols) */}
      <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <PieChart className="w-4 h-4 text-emerald-500" />
              <span>Komposisi Validasi Status</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Klik segmen untuk cross-filter dashboard
            </p>
          </div>
          {filters.validasiStatus !== 'ALL' && (
            <button
              type="button"
              onClick={() => onChangeFilters({ ...filters, validasiStatus: 'ALL' })}
              className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              Semua
            </button>
          )}
        </div>

        <div className="flex items-center justify-center py-2">
          <div className="relative w-44 h-44 flex items-center justify-center">
            <svg viewBox="0 0 180 180" className="w-full h-full -rotate-90">
              <circle
                cx="90"
                cy="90"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="22"
                className="text-slate-100 dark:text-slate-800"
              />
              {donutSlices.map((slice) => {
                const isSelected = filters.validasiStatus === slice.key;
                const isDimmed =
                  (hoveredStatus && hoveredStatus !== slice.key) ||
                  (filters.validasiStatus !== 'ALL' && !isSelected);
                return (
                  <circle
                    key={slice.key}
                    cx="90"
                    cy="90"
                    r={radius}
                    fill="none"
                    stroke={slice.meta.color}
                    strokeWidth={hoveredStatus === slice.key || isSelected ? 26 : 22}
                    strokeDasharray={`${Math.max(0, slice.dashLength - 1.5)} ${circumference}`}
                    strokeDashoffset={-slice.offset}
                    className="transition-all duration-300 cursor-pointer"
                    style={{ opacity: isDimmed ? 0.35 : 1 }}
                    onMouseEnter={() => setHoveredStatus(slice.key)}
                    onMouseLeave={() => setHoveredStatus(null)}
                    onClick={() =>
                      onChangeFilters({
                        ...filters,
                        validasiStatus: filters.validasiStatus === slice.key ? 'ALL' : slice.key,
                      })
                    }
                  />
                );
              })}
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
              {activeDonutItem ? (
                <>
                  <span className={`text-[11px] font-bold uppercase ${activeDonutItem.meta.text}`}>
                    {activeDonutItem.key}
                  </span>
                  <span className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white leading-tight">
                    {activeDonutItem.total.toLocaleString('id-ID')}
                  </span>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {(activeDonutItem.fraction * 100).toFixed(1)}%
                  </span>
                </>
              ) : (
                <>
                  <span className="text-[11px] font-semibold uppercase text-slate-400">
                    Total SPK
                  </span>
                  <span className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white leading-tight">
                    {records.length.toLocaleString('id-ID')}
                  </span>
                  <span className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {((donutSlices.find((s) => s.key === 'CLOSED')?.fraction ?? 0) * 100).toFixed(1)}% Closed
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-1.5 mt-3">
          {donutSlices.map((slice) => {
            const active = filters.validasiStatus === slice.key;
            return (
              <button
                key={slice.key}
                type="button"
                onMouseEnter={() => setHoveredStatus(slice.key)}
                onMouseLeave={() => setHoveredStatus(null)}
                onClick={() =>
                  onChangeFilters({
                    ...filters,
                    validasiStatus: active ? 'ALL' : slice.key,
                  })
                }
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-100 dark:bg-slate-800 font-semibold'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <span className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                  <span
                    className="w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: slice.meta.color }}
                  />
                  <span>{slice.meta.label}</span>
                </span>
                <span className="font-mono tabular-nums text-slate-900 dark:text-white">
                  <strong>{slice.total.toLocaleString('id-ID')}</strong>{' '}
                  <span className="text-slate-400">({(slice.fraction * 100).toFixed(1)}%)</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chart 2: Pipeline Progress BAST (8 cols) */}
      <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-sky-500" />
              <span>Pipeline Tahapan Progress BAST (Top 12)</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Klik batang tahapan untuk melihat daftar SPK atau cross-filter
            </p>
          </div>

          {filters.progressBast !== 'ALL' && (
            <button
              type="button"
              onClick={() => onChangeFilters({ ...filters, progressBast: 'ALL' })}
              className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
            >
              Hapus Filter Tahapan ({filters.progressBast})
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          {progressBreakdown.map((item) => {
            const widthPct = (item.total / maxProgressTotal) * 100;
            const sharePct = records.length ? (item.total / records.length) * 100 : 0;
            const isSelected = filters.progressBast === item.key;
            const barColor = getProgressCategoryColor(item.key);

            return (
              <div
                key={item.key}
                onMouseEnter={() => setHoveredStage(item.key)}
                onMouseLeave={() => setHoveredStage(null)}
                onClick={() => {
                  const subset = records.filter((r) => r.progressBast === item.key);
                  onSelectDrillDown(
                    `Tahapan: ${item.key}`,
                    `${subset.length.toLocaleString('id-ID')} SPK pada tahap progress ini`,
                    subset
                  );
                }}
                className={`group rounded-lg px-2 py-1 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-sky-500/10'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700 dark:text-slate-200 truncate pr-3">
                    {item.key}
                  </span>
                  <div className="flex items-center gap-3 shrink-0 font-mono tabular-nums">
                    {hoveredStage === item.key && (
                      <span className="hidden sm:inline text-[11px] text-slate-400">
                        CLS {item.closed} · OGP {item.ogp} · REV {item.revision} · NS {item.ns}
                      </span>
                    )}
                    <span className="font-bold text-slate-900 dark:text-white">
                      {item.total.toLocaleString('id-ID')}
                    </span>
                    <span className="w-12 text-right text-slate-400">
                      {sharePct.toFixed(1)}%
                    </span>
                  </div>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    style={{ width: `${Math.max(2, widthPct)}%` }}
                    className={`h-full rounded-full ${barColor} transition-all duration-300 group-hover:brightness-110`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Chart 3: Segmen Stacked Bar Chart (7 cols) */}
      <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-500" />
              <span>Distribusi Closing per Segmen (NEW SEGMEN2)</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Klik segmen untuk filter · Hover untuk detail komposisi status
            </p>
          </div>
          {filters.segmen !== 'ALL' && (
            <button
              type="button"
              onClick={() => onChangeFilters({ ...filters, segmen: 'ALL' })}
              className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              Semua Segmen
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          {segmentBreakdown.map((seg) => {
            const totalW = (seg.total / maxSegmentTotal) * 100;
            const closedW = seg.total ? (seg.closed / seg.total) * 100 : 0;
            const ogpW = seg.total ? (seg.ogp / seg.total) * 100 : 0;
            const revW = seg.total ? (seg.revision / seg.total) * 100 : 0;
            const nsW = seg.total ? (seg.ns / seg.total) * 100 : 0;
            const isSelected = filters.segmen === seg.key;

            return (
              <button
                key={seg.key}
                type="button"
                onMouseEnter={() => setHoveredSegment(seg.key)}
                onMouseLeave={() => setHoveredSegment(null)}
                onClick={() =>
                  onChangeFilters({
                    ...filters,
                    segmen: isSelected ? 'ALL' : seg.key,
                  })
                }
                className={`w-full text-left rounded-lg px-2.5 py-1.5 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-500/10 ring-1 ring-emerald-500/40'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-100">
                    {seg.key}
                  </span>
                  <div className="flex items-center gap-3 font-mono tabular-nums">
                    {hoveredSegment === seg.key ? (
                      <span className="text-[11px] text-slate-500 dark:text-slate-300">
                        <span className="text-emerald-500">{seg.closed} CLS</span> ·{' '}
                        <span className="text-sky-500">{seg.ogp} OGP</span> ·{' '}
                        <span className="text-amber-500">{seg.revision} REV</span> ·{' '}
                        <span className="text-rose-400">{seg.ns} NS</span>
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400">
                        Aktif {seg.activePct.toFixed(0)}%
                      </span>
                    )}
                    <span className="font-bold text-slate-900 dark:text-white w-9 text-right">
                      {seg.total}
                    </span>
                  </div>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    style={{ width: `${Math.max(3, totalW)}%` }}
                    className="h-full flex rounded-full overflow-hidden"
                  >
                    <div style={{ width: `${closedW}%` }} className="bg-emerald-500" />
                    <div style={{ width: `${ogpW}%` }} className="bg-sky-500" />
                    <div style={{ width: `${revW}%` }} className="bg-amber-500" />
                    <div style={{ width: `${nsW}%` }} className="bg-rose-500/75" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chart 4: Tahun SPK / Top Mitra / Top PM Switcher (5 cols) */}
      <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Analisis Beban &amp; Kontributor</span>
          </h3>

          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-900 text-xs">
            <button
              type="button"
              onClick={() => setRightTab('tahunSpk')}
              className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                rightTab === 'tahunSpk'
                  ? 'bg-slate-900 text-white dark:bg-slate-700'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Tahun SPK
            </button>
            <button
              type="button"
              onClick={() => setRightTab('namaMitra')}
              className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                rightTab === 'namaMitra'
                  ? 'bg-slate-900 text-white dark:bg-slate-700'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Top Mitra
            </button>
            <button
              type="button"
              onClick={() => setRightTab('namaPm')}
              className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                rightTab === 'namaPm'
                  ? 'bg-slate-900 text-white dark:bg-slate-700'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Top PM
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          {rankingBreakdown.map((item) => {
            const w = (item.total / maxRankingTotal) * 100;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  const subset = records.filter((r) => r[rightTab] === item.key);
                  onSelectDrillDown(
                    `${rightTab === 'tahunSpk' ? 'Tahun SPK' : rightTab === 'namaMitra' ? 'Mitra' : 'PM'}: ${item.key}`,
                    `${subset.length.toLocaleString('id-ID')} SPK (${item.closed} Closed, ${item.ogp} OGP)`,
                    subset
                  );
                }}
                className="w-full text-left rounded-lg px-2 py-1 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700 dark:text-slate-200 truncate pr-2">
                    {item.key}
                  </span>
                  <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
                    <span className="text-emerald-600 dark:text-emerald-400">{item.closed}</span>
                    <span className="text-slate-400 mx-1">/</span>
                    <span className="text-sky-600 dark:text-sky-400">{item.ogp}</span>
                    <span className="text-slate-400 mx-1">/</span>
                    <strong className="text-slate-900 dark:text-white">{item.total}</strong>
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    style={{ width: `${Math.max(3, w)}%` }}
                    className="h-full flex rounded-full overflow-hidden"
                  >
                    <div
                      style={{ width: `${item.total ? (item.closed / item.total) * 100 : 0}%` }}
                      className="bg-emerald-500"
                    />
                    <div
                      style={{ width: `${item.total ? (item.ogp / item.total) * 100 : 0}%` }}
                      className="bg-sky-500"
                    />
                    <div
                      style={{
                        width: `${item.total ? ((item.ns + item.revision) / item.total) * 100 : 0}%`,
                      }}
                      className="bg-slate-400/60 dark:bg-slate-600"
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-slate-400 mt-3 text-right">
          Format angka: Closed / OGP / Total SPK (klik baris untuk detail)
        </p>
      </div>
    </section>
  );
};
