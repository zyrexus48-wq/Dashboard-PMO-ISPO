import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CircleDashed,
  Clock,
  Layers,
  Target,
} from 'lucide-react';
import { DashboardFilters, ProjectRecord } from '../types/project';
import { computeBreakdownBy, computeTargetMetrics } from '../utils/analytics';

interface TargetAchievementPanelProps {
  records: ProjectRecord[];
  targetPercent: number;
  onChangeTargetPercent: (val: number) => void;
  filters: DashboardFilters;
  onToggleStatusFilter: (status: string) => void;
  onSelectDrillDown: (title: string, subtitle: string, subset: ProjectRecord[]) => void;
  isTvMode: boolean;
}

export const TargetAchievementPanel: React.FC<TargetAchievementPanelProps> = ({
  records,
  targetPercent,
  onChangeTargetPercent,
  filters,
  onToggleStatusFilter,
  onSelectDrillDown,
  isTvMode,
}) => {
  const metrics = computeTargetMetrics(records, targetPercent);
  const byBud = computeBreakdownBy(records, 'bud');
  const byPmo = computeBreakdownBy(records, 'pmo').sort((a, b) => a.key.localeCompare(b.key));
  const byPriority = computeBreakdownBy(records, 'prioritas').sort((a, b) => a.key.localeCompare(b.key));

  const targetPresets = [25, 50, 75, 100];

  return (
    <section className="space-y-4">
      {/* 4 Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1: Total Populasi */}
        <button
          type="button"
          onClick={() =>
            onSelectDrillDown(
              'Seluruh Populasi Aktif',
              `${metrics.total.toLocaleString('id-ID')} SPK sesuai filter saat ini`,
              records
            )
          }
          className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Populasi TW-4
            </span>
            <Layers className="w-4 h-4 text-slate-400 dark:text-slate-500" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl sm:text-4xl font-bold tabular-nums text-slate-900 dark:text-white">
              {metrics.total.toLocaleString('id-ID')}
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">SPK</span>
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Target Closing {targetPercent}%: <span className="font-mono font-semibold text-slate-700 dark:text-slate-200 tabular-nums">{metrics.targetCount.toLocaleString('id-ID')} SPK</span>
          </div>
        </button>

        {/* Card 2: CLOSED */}
        <button
          type="button"
          onClick={() => onToggleStatusFilter('CLOSED')}
          className={`text-left rounded-xl border p-5 transition-colors cursor-pointer ${
            filters.validasiStatus === 'CLOSED'
              ? 'border-emerald-500 bg-emerald-500/10 dark:bg-emerald-500/10'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] hover:border-emerald-500/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Realisasi Closed
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="font-mono text-3xl sm:text-4xl font-bold tabular-nums text-slate-900 dark:text-white">
              {metrics.closed.toLocaleString('id-ID')}
            </span>
            <span className="font-mono text-sm font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
              {metrics.closedRate.toFixed(1)}%
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Capaian vs Target: <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">{metrics.attainmentOfTarget.toFixed(1)}%</span>
          </div>
        </button>

        {/* Card 3: OGP */}
        <button
          type="button"
          onClick={() => onToggleStatusFilter('OGP')}
          className={`text-left rounded-xl border p-5 transition-colors cursor-pointer ${
            filters.validasiStatus === 'OGP'
              ? 'border-sky-500 bg-sky-500/10 dark:bg-sky-500/10'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] hover:border-sky-500/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
              OGP (Verifikasi BAST/BAUT)
            </span>
            <Clock className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="font-mono text-3xl sm:text-4xl font-bold tabular-nums text-slate-900 dark:text-white">
              {metrics.ogp.toLocaleString('id-ID')}
            </span>
            <span className="font-mono text-sm font-semibold tabular-nums text-sky-600 dark:text-sky-400">
              {metrics.total ? ((metrics.ogp / metrics.total) * 100).toFixed(1) : '0.0'}%
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Siap Approve / Done: <span className="font-mono font-semibold text-sky-700 dark:text-sky-400 tabular-nums">{metrics.nearClosingOgp.toLocaleString('id-ID')} SPK</span>
          </div>
        </button>

        {/* Card 4: NS + REVISION */}
        <button
          type="button"
          onClick={() => onToggleStatusFilter('NS')}
          className={`text-left rounded-xl border p-5 transition-colors cursor-pointer ${
            filters.validasiStatus === 'NS' || filters.validasiStatus === 'REVISION'
              ? 'border-amber-500 bg-amber-500/10 dark:bg-amber-500/10'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] hover:border-amber-500/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              NS &amp; Revisi (Open Backlog)
            </span>
            {metrics.revision > 0 ? (
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            ) : (
              <CircleDashed className="w-4 h-4 text-rose-500" />
            )}
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="font-mono text-3xl sm:text-4xl font-bold tabular-nums text-slate-900 dark:text-white">
              {(metrics.ns + metrics.revision).toLocaleString('id-ID')}
            </span>
            <span className="font-mono text-sm font-semibold tabular-nums text-amber-600 dark:text-amber-400">
              {metrics.total ? (((metrics.ns + metrics.revision) / metrics.total) * 100).toFixed(1) : '0.0'}%
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            NS <span className="font-mono font-semibold text-slate-700 dark:text-slate-200 tabular-nums">{metrics.ns}</span>
            <span className="mx-1.5">·</span>
            Revisi <span className="font-mono font-semibold text-amber-600 dark:text-amber-400 tabular-nums">{metrics.revision}</span>
          </div>
        </button>
      </div>

      {/* Real-Time Target Achievement Master Meter + BUD / PMO / Priority Indicators */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Indikator Pencapaian Target Closing Real-Time
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                Closed Aktual <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">{metrics.closed}</span> SPK
                <span className="mx-1.5">·</span>
                Proyeksi Near-Closing (Approve/Done) <span className="font-mono font-semibold text-sky-600 dark:text-sky-400 tabular-nums">+{metrics.nearClosingOgp}</span> SPK
                <span className="mx-1.5">·</span>
                Sisa Gap ke Target <span className="font-mono font-semibold text-slate-700 dark:text-slate-200 tabular-nums">{metrics.gapToTarget.toLocaleString('id-ID')}</span> SPK
              </p>
            </div>
          </div>

          {!isTvMode && (
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Target:</span>
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-900">
                {targetPresets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onChangeTargetPercent(preset)}
                    className={`px-2.5 py-1 rounded-md font-mono text-xs font-semibold transition-colors cursor-pointer ${
                      targetPercent === preset
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {preset}%
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={1}
                max={100}
                aria-label="Persentase Target Kustom"
                value={targetPercent}
                onChange={(e) => {
                  const val = Math.max(1, Math.min(100, Number(e.target.value) || 1));
                  onChangeTargetPercent(val);
                }}
                className="w-16 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono text-xs font-semibold text-center text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          )}
        </div>

        {/* Multi-layer Real-Time Progress Bar */}
        <div className="space-y-2">
          <div className="h-4 w-full rounded-lg bg-slate-100 dark:bg-slate-800/90 overflow-hidden flex relative">
            {/* Closed Actual */}
            <div
              style={{ width: `${Math.min(100, metrics.closedRate)}%` }}
              className="h-full bg-emerald-500 transition-all duration-500"
              title={`CLOSED: ${metrics.closed} SPK (${metrics.closedRate.toFixed(1)}%)`}
            />
            {/* Near Closing OGP */}
            <div
              style={{
                width: `${Math.min(
                  100 - metrics.closedRate,
                  metrics.total ? (metrics.nearClosingOgp / metrics.total) * 100 : 0
                )}%`,
              }}
              className="h-full bg-sky-500 transition-all duration-500"
              title={`Siap Closing (Online Approve / Done): ${metrics.nearClosingOgp} SPK`}
            />
            {/* Other OGP */}
            <div
              style={{
                width: `${Math.min(
                  100,
                  metrics.total ? ((metrics.ogp - metrics.nearClosingOgp) / metrics.total) * 100 : 0
                )}%`,
              }}
              className="h-full bg-indigo-500/60 transition-all duration-500"
              title={`OGP Verifikasi Berjalan: ${metrics.ogp - metrics.nearClosingOgp} SPK`}
            />
            {/* Target Marker Line */}
            {targetPercent < 100 && (
              <div
                style={{ left: `${targetPercent}%` }}
                className="absolute top-0 bottom-0 w-0.5 bg-slate-900 dark:bg-white z-10"
                title={`Garis Target ${targetPercent}%`}
              />
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
                <span>Closed ({metrics.closedRate.toFixed(1)}%)</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-sky-500 inline-block" />
                <span>Siap Approve/Done (+{metrics.total ? ((metrics.nearClosingOgp / metrics.total) * 100).toFixed(1) : '0.0'}%)</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500/60 inline-block" />
                <span>OGP Check ADM/PM/MGR ({metrics.total ? (((metrics.ogp - metrics.nearClosingOgp) / metrics.total) * 100).toFixed(1) : '0.0'}%)</span>
              </span>
            </div>
            <span className="font-mono font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
              Total Pipeline Aktif (Closed + OGP): {metrics.pipelineActiveRate.toFixed(1)}% ({metrics.closed + metrics.ogp} SPK)
            </span>
          </div>
        </div>

        {/* Sub-Target Attainment Bars: PMO & BUD & Prioritas */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 pt-2 border-t border-slate-100 dark:border-slate-800">
          {/* BUD */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Capaian per Divisi (BUD)
            </div>
            {byBud.map((item) => (
              <div key={item.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-200 truncate pr-2">
                    {item.key}
                  </span>
                  <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
                    <strong className="text-emerald-600 dark:text-emerald-400">{item.closed}</strong> Closed ·{' '}
                    <strong className="text-sky-600 dark:text-sky-400">{item.ogp}</strong> OGP / {item.total}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
                  <div style={{ width: `${item.closedPct}%` }} className="bg-emerald-500" />
                  <div
                    style={{ width: `${item.total ? (item.ogp / item.total) * 100 : 0}%` }}
                    className="bg-sky-500/80"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* PMO */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Capaian per Tim PMO
            </div>
            {byPmo.map((item) => (
              <div key={item.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-200">{item.key}</span>
                  <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    <strong className="text-emerald-600 dark:text-emerald-400">{item.closed}</strong> Closed ·{' '}
                    <strong className="text-sky-600 dark:text-sky-400">{item.ogp}</strong> OGP / {item.total} ({item.activePct.toFixed(0)}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
                  <div style={{ width: `${item.closedPct}%` }} className="bg-emerald-500" />
                  <div
                    style={{ width: `${item.total ? (item.ogp / item.total) * 100 : 0}%` }}
                    className="bg-sky-500/80"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Prioritas */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Capaian per Prioritas
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {byPriority.map((item) => (
                <div
                  key={item.key}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-3 py-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      {item.key}
                    </span>
                    <span className="font-mono text-xs font-bold tabular-nums text-slate-900 dark:text-white">
                      {item.total}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11px] font-mono tabular-nums">
                    <span className="text-emerald-600 dark:text-emerald-400">{item.closed} CLS</span>
                    <span className="text-sky-600 dark:text-sky-400">{item.ogp} OGP</span>
                    <span className="text-slate-500">{item.ns + item.revision} OPN</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
