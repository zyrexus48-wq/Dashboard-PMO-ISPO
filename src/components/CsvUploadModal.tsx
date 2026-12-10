import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileUp,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import { DatasetMeta } from '../types/project';
import { ParsedCsvDataset, parseProjectCsv } from '../utils/csvParser';
import { computeTargetMetrics } from '../utils/analytics';

interface CsvUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentMeta: DatasetMeta;
  onApplyDataset: (parsed: ParsedCsvDataset, rawText: string) => void;
  onRestoreDefault: () => void;
}

export const CsvUploadModal: React.FC<CsvUploadModalProps> = ({
  isOpen,
  onClose,
  currentMeta,
  onApplyDataset,
  onRestoreDefault,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [preview, setPreview] = useState<{
    parsed: ParsedCsvDataset;
    rawText: string;
  } | null>(null);

  if (!isOpen) return null;

  const processFile = (file: File) => {
    setErrorMsg(null);
    if (!file.name.toLowerCase().endsWith('.csv') && !file.type.includes('csv') && !file.type.includes('text')) {
      setErrorMsg('Harap unggah file berformat .csv yang valid.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || '');
        const parsed = parseProjectCsv(text, file.name, true);
        if (parsed.records.length === 0) {
          setErrorMsg('File CSV terbaca, tetapi tidak ditemukan baris proyek yang valid.');
          return;
        }
        setPreview({ parsed, rawText: text });
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Gagal membaca file CSV.');
      }
    };
    reader.onerror = () => {
      setErrorMsg('Terjadi kesalahan saat membaca file dari perangkat Anda.');
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const previewMetrics = preview
    ? computeTargetMetrics(preview.parsed.records, 100)
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative z-10 w-full max-w-xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Upload &amp; Perbarui Data CSV
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Impor manual sheet POPULASI TARGET TW4 terbaru
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal upload"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Active Dataset Summary */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Dataset Aktif Saat Ini
              </div>
              <div className="text-xs font-semibold text-slate-900 dark:text-white truncate mt-0.5">
                {currentMeta.sourceName}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
                {currentMeta.totalRows.toLocaleString('id-ID')} SPK
                {currentMeta.snapshotDate ? ` · Snapshot ${currentMeta.snapshotDate}` : ''}
              </div>
            </div>

            {currentMeta.isCustomUpload && (
              <button
                type="button"
                onClick={() => {
                  onRestoreDefault();
                  setPreview(null);
                  setErrorMsg(null);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Kembalikan Default</span>
              </button>
            )}
          </div>

          {/* Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`rounded-xl border-2 border-dashed p-8 text-center transition-colors cursor-pointer ${
              isDragging
                ? 'border-emerald-500 bg-emerald-500/10'
                : 'border-slate-300 dark:border-slate-700 hover:border-emerald-500/70 bg-slate-50/50 dark:bg-slate-900/30'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) processFile(file);
                e.target.value = '';
              }}
            />
            <FileUp className="w-8 h-8 text-emerald-500 mx-auto mb-3" />
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              Klik untuk memilih file CSV atau seret ke sini
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Mendukung kolom standar POPULASI TARGET TW4 (NO SPK, PMO, BUD, NEW SEGMEN2, VALIDASI STATUS, PROGRESS BAST)
            </p>
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Upload Preview */}
          {preview && previewMetrics && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>File Siap Diterapkan: {preview.parsed.meta.sourceName}</span>
                </span>
                <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                  {previewMetrics.total.toLocaleString('id-ID')} SPK
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center font-mono text-xs">
                <div className="rounded-lg bg-white dark:bg-slate-900 p-2 border border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] text-slate-400">CLOSED</div>
                  <div className="font-bold text-emerald-600 dark:text-emerald-400">
                    {previewMetrics.closed}
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-slate-900 p-2 border border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] text-slate-400">OGP</div>
                  <div className="font-bold text-sky-600 dark:text-sky-400">
                    {previewMetrics.ogp}
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-slate-900 p-2 border border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] text-slate-400">REVISION</div>
                  <div className="font-bold text-amber-600 dark:text-amber-400">
                    {previewMetrics.revision}
                  </div>
                </div>
                <div className="rounded-lg bg-white dark:bg-slate-900 p-2 border border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] text-slate-400">NS</div>
                  <div className="font-bold text-rose-600 dark:text-rose-400">
                    {previewMetrics.ns}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2.5 bg-slate-50 dark:bg-slate-900/50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={!preview}
            onClick={() => {
              if (!preview) return;
              onApplyDataset(preview.parsed, preview.rawText);
              setPreview(null);
              onClose();
            }}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            Terapkan Data CSV Ini
          </button>
        </div>
      </div>
    </div>
  );
};
