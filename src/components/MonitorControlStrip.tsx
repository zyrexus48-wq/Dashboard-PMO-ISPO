import React, { useEffect, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Search,
  Sun,
} from 'lucide-react';
import { DashboardFilters, DatasetMeta, ProjectRecord } from '../types/project';

interface MonitorControlStripProps {
  meta: DatasetMeta;
  allRecords: ProjectRecord[];
  filteredCount: number;
  filters: DashboardFilters;
  onChangeFilters: (next: DashboardFilters) => void;
  onResetFilters: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  isTvMode: boolean;
  onToggleTvMode: () => void;
  autoCycle: boolean;
  onToggleAutoCycle: () => void;
}

export const MonitorControlStrip: React.FC<MonitorControlStripProps> = ({
  meta,
  allRecords,
  filteredCount,
  filters,
  onChangeFilters,
  onResetFilters,
  isDark,
  onToggleTheme,
  isTvMode,
  onToggleTvMode,
  autoCycle,
  onToggleAutoCycle,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const formattedTime = new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
    .format(now)
    .replace(/\./g, ':');

  const formattedDate = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(now);

  const uniqueOptions = (key: keyof ProjectRecord): string[] => {
    const set = new Set<string>();
    for (const r of allRecords) {
      const val = String(r[key] ?? '').trim();
      if (val) set.add(val);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  };

  const budOptions = uniqueOptions('bud');
  const pmoOptions = uniqueOptions('pmo');
  const prioOptions = uniqueOptions('prioritas');
  const tahunOptions = uniqueOptions('tahunSpk').sort((a, b) => b.localeCompare(a));
  const statusOptions = uniqueOptions('validasiStatus');

  const hasActiveFilter =
    filters.bud !== 'ALL' ||
    filters.pmo !== 'ALL' ||
    filters.prioritas !== 'ALL' ||
    filters.tahunSpk !== 'ALL' ||
    filters.validasiStatus !== 'ALL' ||
    filters.progressBast !== 'ALL' ||
    filters.segmen !== 'ALL' ||
    filters.search.trim() !== '';

  return (
    <section className="space-y-4">
      {/* Executive Monitor Banner with Live Clock & Display Controls */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] px-5 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Populasi Target Closing TW-4
            </h1>
            <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
              {meta.isCustomUpload ? 'DATA UNGGAHAN MANUAL' : 'DATA MASTER TW-4'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate">
            <span>{meta.sourceName}</span>
            <span className="mx-2">·</span>
            <span className="tabular-nums font-medium text-slate-700 dark:text-slate-300">
              {filteredCount.toLocaleString('id-ID')} / {meta.totalRows.toLocaleString('id-ID')} SPK
            </span>
            {meta.snapshotDate && (
              <>
                <span className="mx-2">·</span>
                <span>Snapshot {meta.snapshotDate}</span>
              </>
            )}
          </p>
        </div>

        {/* Live Running Clock + Display Mode Controls */}
        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4 shrink-0">
          <div className="flex items-center gap-3 pr-4 border-r border-slate-200 dark:border-slate-800">
            <div className="text-left lg:text-right">
              <div className="font-mono text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white leading-none">
                {formattedTime}
                <span className="ml-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  WIB
                </span>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {formattedDate}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleAutoCycle}
              title="Putar otomatis antar tampilan monitor setiap 20 detik"
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                autoCycle
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {autoCycle ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{autoCycle ? 'Auto-Slide Aktif' : 'Auto-Slide'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTvMode}
              title="Aktifkan Mode Display Monitor Fullscreen"
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                isTvMode
                  ? 'border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {isTvMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              <span>{isTvMode ? 'Keluar Display' : 'Mode Display'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Ubah tema tampilan"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Compact Cross-Filter Bar (hidden in clean TV mode unless filters active) */}
      {!isTvMode && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] px-4 py-3 flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onChangeFilters({ ...filters, search: e.target.value })}
              placeholder="Cari NO SPK, proyek, mitra, customer, atau PM..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <select
            aria-label="Filter Divisi BUD"
            value={filters.bud}
            onChange={(e) => onChangeFilters({ ...filters, bud: e.target.value })}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="ALL">Semua BUD</option>
            {budOptions.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter Tim PMO"
            value={filters.pmo}
            onChange={(e) => onChangeFilters({ ...filters, pmo: e.target.value })}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="ALL">Semua PMO</option>
            {pmoOptions.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter Prioritas"
            value={filters.prioritas}
            onChange={(e) => onChangeFilters({ ...filters, prioritas: e.target.value })}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="ALL">Semua Prioritas</option>
            {prioOptions.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter Tahun SPK"
            value={filters.tahunSpk}
            onChange={(e) => onChangeFilters({ ...filters, tahunSpk: e.target.value })}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="ALL">Semua Tahun</option>
            {tahunOptions.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter Validasi Status"
            value={filters.validasiStatus}
            onChange={(e) => onChangeFilters({ ...filters, validasiStatus: e.target.value })}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="ALL">Semua Status</option>
            {statusOptions.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/30 text-xs font-medium hover:bg-rose-500/20 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filter</span>
            </button>
          )}
        </div>
      )}
    </section>
  );
};
