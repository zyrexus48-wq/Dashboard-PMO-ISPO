/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { CsvUploadModal } from './components/CsvUploadModal';
import { DrillDownDrawer } from './components/DrillDownDrawer';
import { InteractiveCharts } from './components/InteractiveCharts';
import { MonitorControlStrip } from './components/MonitorControlStrip';
import { ActiveView, MonitorHeader } from './components/MonitorHeader';
import { PivotTableSection } from './components/PivotTableSection';
import { ProjectListSection } from './components/ProjectListSection';
import { TargetAchievementPanel } from './components/TargetAchievementPanel';
import {
  DashboardFilters,
  DatasetMeta,
  DrillDownContext,
  ProjectRecord,
} from './types/project';
import { EMPTY_FILTERS, filterRecords } from './utils/analytics';
import {
  DEFAULT_CSV_FILENAME,
  DEFAULT_CSV_URL,
  ParsedCsvDataset,
  parseProjectCsv,
} from './utils/csvParser';

const STORAGE_CSV_KEY = 'tw4_custom_csv_payload_v1';
const STORAGE_TARGET_KEY = 'tw4_target_closing_pct_v1';
const STORAGE_THEME_KEY = 'tw4_monitor_theme_v1';

export default function App() {
  const [records, setRecords] = useState<ProjectRecord[]>([]);
  const [meta, setMeta] = useState<DatasetMeta>({
    sourceName: DEFAULT_CSV_FILENAME,
    isCustomUpload: false,
    uploadedAt: new Date().toISOString(),
    snapshotDate: null,
    totalRows: 0,
  });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activeView, setActiveView] = useState<ActiveView>('overview');
  const [filters, setFilters] = useState<DashboardFilters>(EMPTY_FILTERS);
  const [targetPercent, setTargetPercent] = useState<number>(() => {
    const saved = window.localStorage.getItem(STORAGE_TARGET_KEY);
    const num = saved ? Number(saved) : 100;
    return Number.isFinite(num) && num >= 1 && num <= 100 ? num : 100;
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = window.localStorage.getItem(STORAGE_THEME_KEY);
    return saved ? saved === 'dark' : true;
  });

  const [isTvMode, setIsTvMode] = useState(false);
  const [autoCycle, setAutoCycle] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const [drillContext, setDrillContext] = useState<DrillDownContext | null>(null);
  const [inspectedRecord, setInspectedRecord] = useState<ProjectRecord | null>(null);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem(STORAGE_THEME_KEY, isDark ? 'dark' : 'light');
  }, [isDark]);

  // Persist target closing %
  useEffect(() => {
    window.localStorage.setItem(STORAGE_TARGET_KEY, String(targetPercent));
  }, [targetPercent]);

  // Auto-cycle monitor views between Overview & Pivot Matrix when enabled
  useEffect(() => {
    if (!autoCycle) return;
    const id = window.setInterval(() => {
      setActiveView((prev) => (prev === 'overview' ? 'pivot' : 'overview'));
    }, 20000);
    return () => window.clearInterval(id);
  }, [autoCycle]);

  // Sync TV mode with browser Fullscreen state
  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsTvMode(false);
      }
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const loadDefaultDataset = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch(DEFAULT_CSV_URL);
      if (!res.ok) {
        throw new Error(`Gagal memuat data default (${res.status})`);
      }
      const text = await res.text();
      const parsed = parseProjectCsv(text, DEFAULT_CSV_FILENAME, false);
      setRecords(parsed.records);
      setMeta(parsed.meta);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Gagal memuat dataset CSV.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load: check localStorage custom upload first, else load default CSV
  useEffect(() => {
    const savedPayload = window.localStorage.getItem(STORAGE_CSV_KEY);
    if (savedPayload) {
      try {
        const { rawText, sourceName, uploadedAt } = JSON.parse(savedPayload) as {
          rawText: string;
          sourceName: string;
          uploadedAt: string;
        };
        const parsed = parseProjectCsv(rawText, sourceName, true, uploadedAt);
        setRecords(parsed.records);
        setMeta(parsed.meta);
        setLoading(false);
        return;
      } catch {
        window.localStorage.removeItem(STORAGE_CSV_KEY);
      }
    }
    loadDefaultDataset();
  }, [loadDefaultDataset]);

  const handleApplyUploadedCsv = (parsed: ParsedCsvDataset, rawText: string) => {
    setRecords(parsed.records);
    setMeta(parsed.meta);
    setFilters(EMPTY_FILTERS);
    try {
      window.localStorage.setItem(
        STORAGE_CSV_KEY,
        JSON.stringify({
          rawText,
          sourceName: parsed.meta.sourceName,
          uploadedAt: parsed.meta.uploadedAt,
        })
      );
    } catch {
      // If CSV exceeds localStorage quota (~5MB), keep active in memory for session
    }
  };

  const handleRestoreDefault = () => {
    window.localStorage.removeItem(STORAGE_CSV_KEY);
    setFilters(EMPTY_FILTERS);
    loadDefaultDataset();
  };

  const handleToggleTvMode = async () => {
    const next = !isTvMode;
    setIsTvMode(next);
    try {
      if (next && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      } else if (!next && document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen API can be blocked in embedded iframe; CSS TV layout still applies cleanly
    }
  };

  const filteredRecords = useMemo(() => filterRecords(records, filters), [records, filters]);

  const handleToggleStatusFilter = (status: string) => {
    setFilters((prev) => ({
      ...prev,
      validasiStatus: prev.validasiStatus === status ? 'ALL' : status,
    }));
  };

  const handleOpenDrillDown = (title: string, subtitle: string, subset: ProjectRecord[]) => {
    setInspectedRecord(null);
    setDrillContext({ title, subtitle, records: subset });
  };

  const handleInspectSingleRecord = (record: ProjectRecord) => {
    setDrillContext(null);
    setInspectedRecord(record);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#090D16] text-slate-900 dark:text-slate-100 flex flex-col">
      <MonitorHeader
        activeView={activeView}
        onChangeView={setActiveView}
        onOpenUpload={() => setIsUploadOpen(true)}
        isTvMode={isTvMode}
      />

      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5">
        <MonitorControlStrip
          meta={meta}
          allRecords={records}
          filteredCount={filteredRecords.length}
          filters={filters}
          onChangeFilters={setFilters}
          onResetFilters={() => setFilters(EMPTY_FILTERS)}
          isDark={isDark}
          onToggleTheme={() => setIsDark((d) => !d)}
          isTvMode={isTvMode}
          onToggleTvMode={handleToggleTvMode}
          autoCycle={autoCycle}
          onToggleAutoCycle={() => setAutoCycle((a) => !a)}
        />

        {loading ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-16 text-center space-y-3">
            <div className="w-8 h-8 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin mx-auto" />
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Memuat dan memproses data POPULASI TARGET TW-4...
            </p>
          </div>
        ) : loadError ? (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-8 text-center space-y-3">
            <p className="text-sm font-semibold text-rose-700 dark:text-rose-300">{loadError}</p>
            <button
              type="button"
              onClick={() => setIsUploadOpen(true)}
              className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
            >
              Upload File CSV Secara Manual
            </button>
          </div>
        ) : (
          <>
            <TargetAchievementPanel
              records={filteredRecords}
              targetPercent={targetPercent}
              onChangeTargetPercent={setTargetPercent}
              filters={filters}
              onToggleStatusFilter={handleToggleStatusFilter}
              onSelectDrillDown={handleOpenDrillDown}
              isTvMode={isTvMode}
            />

            {activeView === 'overview' && (
              <>
                <InteractiveCharts
                  records={filteredRecords}
                  filters={filters}
                  onChangeFilters={setFilters}
                  onSelectDrillDown={handleOpenDrillDown}
                />
                <PivotTableSection
                  records={filteredRecords}
                  onSelectDrillDown={handleOpenDrillDown}
                />
              </>
            )}

            {activeView === 'pivot' && (
              <PivotTableSection
                records={filteredRecords}
                onSelectDrillDown={handleOpenDrillDown}
              />
            )}

            {activeView === 'projects' && (
              <ProjectListSection
                records={filteredRecords}
                onInspectRecord={handleInspectSingleRecord}
              />
            )}
          </>
        )}
      </main>

      <CsvUploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        currentMeta={meta}
        onApplyDataset={handleApplyUploadedCsv}
        onRestoreDefault={handleRestoreDefault}
      />

      <DrillDownDrawer
        context={drillContext}
        selectedRecord={inspectedRecord}
        onSelectRecord={setInspectedRecord}
        onClose={() => {
          setDrillContext(null);
          setInspectedRecord(null);
        }}
      />
    </div>
  );
}
