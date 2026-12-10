import React, { useMemo, useState } from 'react';
import { ArrowLeft, Calendar, FileText, Search, X } from 'lucide-react';
import { DrillDownContext, ProjectRecord } from '../types/project';
import { parseLatestKeterangan } from '../utils/analytics';
import { StatusIndicator } from './StatusIndicator';

interface DrillDownDrawerProps {
  context: DrillDownContext | null;
  selectedRecord: ProjectRecord | null;
  onSelectRecord: (record: ProjectRecord | null) => void;
  onClose: () => void;
}

export const DrillDownDrawer: React.FC<DrillDownDrawerProps> = ({
  context,
  selectedRecord,
  onSelectRecord,
  onClose,
}) => {
  const [localQuery, setLocalQuery] = useState('');

  const filteredList = useMemo(() => {
    if (!context) return [];
    const q = localQuery.trim().toLowerCase();
    if (!q) return context.records;
    return context.records.filter((r) =>
      `${r.noSpk} ${r.projectName} ${r.namaMitra} ${r.namaCc} ${r.namaPm} ${r.progressBast}`
        .toLowerCase()
        .includes(q)
    );
  }, [context, localQuery]);

  if (!context && !selectedRecord) return null;

  const timelineEntries = selectedRecord
    ? parseLatestKeterangan(selectedRecord.keteranganBast)
    : [];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs">
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-full max-w-2xl bg-white dark:bg-[#0F172A] border-l border-slate-200 dark:border-slate-800 h-full flex flex-col shadow-2xl">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
          <div className="min-w-0">
            {selectedRecord && context && (
              <button
                type="button"
                onClick={() => onSelectRecord(null)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline mb-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali ke daftar ({context.records.length} SPK)</span>
              </button>
            )}
            <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
              {selectedRecord ? selectedRecord.noSpk : context?.title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
              {selectedRecord
                ? `${selectedRecord.segmen} · ${selectedRecord.bud} · ${selectedRecord.pmo}`
                : context?.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        {selectedRecord ? (
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <StatusIndicator status={selectedRecord.validasiStatus} />
                <span className="text-xs text-slate-400">·</span>
                <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {selectedRecord.progressBast}
                </span>
              </div>
              <h4 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
                {selectedRecord.projectName}
              </h4>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 bg-slate-50 dark:bg-slate-900/50">
                <div className="text-slate-400">Mitra</div>
                <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {selectedRecord.namaMitra}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 bg-slate-50 dark:bg-slate-900/50">
                <div className="text-slate-400">Customer (CC)</div>
                <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {selectedRecord.namaCc}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 bg-slate-50 dark:bg-slate-900/50">
                <div className="text-slate-400">Project Manager (PM)</div>
                <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {selectedRecord.namaPm}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 bg-slate-50 dark:bg-slate-900/50">
                <div className="text-slate-400">Admin</div>
                <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {selectedRecord.namaAdmin}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 bg-slate-50 dark:bg-slate-900/50">
                <div className="text-slate-400">Dokumen &amp; Jenis BAST</div>
                <div className="font-mono font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {selectedRecord.bast} · {selectedRecord.jenisBast}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 bg-slate-50 dark:bg-slate-900/50">
                <div className="text-slate-400">ID LOP / ID Project / P8</div>
                <div className="font-mono font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {selectedRecord.idLop} / {selectedRecord.idProject} / {selectedRecord.p8}
                </div>
              </div>
              <div className="col-span-2 rounded-lg border border-slate-200 dark:border-slate-800 p-3 bg-slate-50 dark:bg-slate-900/50">
                <div className="text-slate-400">Status Order &amp; Prioritas</div>
                <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {selectedRecord.statusOrder} · {selectedRecord.prioritas} · Tahun SPK {selectedRecord.tahunSpk}
                </div>
              </div>
            </div>

            {/* Chronological Keterangan BAST */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <FileText className="w-4 h-4 text-emerald-500" />
                <span>Histori Keterangan BAST</span>
              </div>

              {timelineEntries.length === 0 ? (
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 text-xs text-slate-500">
                  Belum ada catatan Keterangan BAST pada baris ini.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {timelineEntries.map((entry, idx) => (
                    <div
                      key={`${entry.dateTag}-${idx}`}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3.5"
                    >
                      <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{entry.dateTag}</span>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                        {entry.note || '-'}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={localQuery}
                  onChange={(e) => setLocalQuery(e.target.value)}
                  placeholder="Cari di dalam subset ini..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
              {filteredList.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  Tidak ada SPK ditemukan.
                </div>
              ) : (
                filteredList.slice(0, 150).map((rec) => (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => onSelectRecord(rec)}
                    className="w-full text-left px-6 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                        {rec.noSpk}
                      </span>
                      <StatusIndicator status={rec.validasiStatus} compact />
                    </div>
                    <div className="text-xs font-medium text-slate-700 dark:text-slate-200 line-clamp-2">
                      {rec.projectName}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2">
                      <span>{rec.segmen}</span>
                      <span>·</span>
                      <span>{rec.namaMitra}</span>
                      <span>·</span>
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {rec.progressBast}
                      </span>
                    </div>
                  </button>
                ))
              )}
              {filteredList.length > 150 && (
                <div className="p-4 text-center text-[11px] text-slate-400">
                  Menampilkan 150 dari {filteredList.length} SPK. Gunakan kotak pencarian di atas untuk mempersempit hasil.
                </div>
              )}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
