import React from 'react';
import { BarChart3, Grid3X3, ListFilter, Upload } from 'lucide-react';

export type ActiveView = 'overview' | 'pivot' | 'projects';

interface MonitorHeaderProps {
  activeView: ActiveView;
  onChangeView: (view: ActiveView) => void;
  onOpenUpload: () => void;
  isTvMode: boolean;
}

export const MonitorHeader: React.FC<MonitorHeaderProps> = ({
  activeView,
  onChangeView,
  onOpenUpload,
  isTvMode,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800/90 bg-white/95 dark:bg-[#0B111E]/95 backdrop-blur-md">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-lg bg-emerald-600 dark:bg-emerald-500/15 border border-emerald-600/20 dark:border-emerald-400/30 flex items-center justify-center text-white dark:text-emerald-400">
            <BarChart3 className="w-5 h-5" />
          </div>
          <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
            TW-4 Target Monitor
          </span>
        </div>

        {/* Zone 2: Concise Single-Line Nav Tabs */}
        <nav className="flex items-center gap-1 sm:gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => onChangeView('overview')}
            className={`whitespace-nowrap shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              activeView === 'overview'
                ? 'bg-slate-900 text-white dark:bg-slate-800 dark:text-emerald-400'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/50'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Ringkasan &amp; Grafik</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeView('pivot')}
            className={`whitespace-nowrap shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              activeView === 'pivot'
                ? 'bg-slate-900 text-white dark:bg-slate-800 dark:text-emerald-400'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/50'
            }`}
          >
            <Grid3X3 className="w-4 h-4" />
            <span>Pivot Matrix</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeView('projects')}
            className={`whitespace-nowrap shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              activeView === 'projects'
                ? 'bg-slate-900 text-white dark:bg-slate-800 dark:text-emerald-400'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/50'
            }`}
          >
            <ListFilter className="w-4 h-4" />
            <span>Daftar SPK</span>
          </button>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {!isTvMode && (
            <button
              type="button"
              onClick={onOpenUpload}
              className="whitespace-nowrap shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors cursor-pointer shadow-sm"
            >
              <Upload className="w-4 h-4" />
              <span>Upload CSV</span>
            </button>
          )}
          {isTvMode && (
            <button
              type="button"
              onClick={onOpenUpload}
              className="whitespace-nowrap shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-sm font-medium transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Ganti CSV</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
