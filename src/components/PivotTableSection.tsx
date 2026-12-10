import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Download, Grid3X3 } from 'lucide-react';
import {
  PivotDimensionKey,
  PivotValueMode,
  ProjectRecord,
} from '../types/project';
import {
  buildPivotMatrix,
  exportPivotToCsv,
  getDimensionLabel,
  PIVOT_DIMENSIONS,
} from '../utils/analytics';

interface PivotTableSectionProps {
  records: ProjectRecord[];
  onSelectDrillDown: (title: string, subtitle: string, subset: ProjectRecord[]) => void;
}

interface PivotPreset {
  label: string;
  row: PivotDimensionKey;
  col: PivotDimensionKey;
}

const PRESETS: PivotPreset[] = [
  { label: 'Segmen × Status', row: 'segmen', col: 'validasiStatus' },
  { label: 'PMO × Status', row: 'pmo', col: 'validasiStatus' },
  { label: 'PM × Status', row: 'namaPm', col: 'validasiStatus' },
  { label: 'BUD × Progress BAST', row: 'bud', col: 'progressBast' },
  { label: 'Prioritas × Tahun SPK', row: 'prioritas', col: 'tahunSpk' },
  { label: 'Mitra × Status', row: 'namaMitra', col: 'validasiStatus' },
];

export const PivotTableSection: React.FC<PivotTableSectionProps> = ({
  records,
  onSelectDrillDown,
}) => {
  const [rowDim, setRowDim] = useState<PivotDimensionKey>('segmen');
  const [colDim, setColDim] = useState<PivotDimensionKey>('validasiStatus');
  const [valueMode, setValueMode] = useState<PivotValueMode>('count');
  const [sortBy, setSortBy] = useState<'totalDesc' | 'alpha' | 'closedDesc'>('totalDesc');

  const matrix = useMemo(
    () => buildPivotMatrix(records, rowDim, colDim, sortBy),
    [records, rowDim, colDim, sortBy]
  );

  const handleSwapDimensions = () => {
    setRowDim(colDim);
    setColDim(rowDim);
  };

  const handleExportCsv = () => {
    const csvContent = exportPivotToCsv(matrix, getDimensionLabel(rowDim));
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pivot-${rowDim}-x-${colDim}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const formatCellValue = (count: number, rowTotal: number, grandTotal: number): string => {
    if (count === 0) return '—';
    if (valueMode === 'count') return count.toLocaleString('id-ID');
    if (valueMode === 'rowPercent') return `${((count / (rowTotal || 1)) * 100).toFixed(1)}%`;
    if (valueMode === 'totalPercent') return `${((count / (grandTotal || 1)) * 100).toFixed(1)}%`;
    return count.toLocaleString('id-ID');
  };

  const getCellHeatStyle = (colKey: string, count: number): string => {
    if (count === 0) return 'text-slate-300 dark:text-slate-700';
    const up = colKey.toUpperCase();
    const intensity = Math.min(1, count / Math.max(1, matrix.maxCell * 0.75));
    if (up === 'CLOSED') {
      return intensity > 0.45
        ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold'
        : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-semibold';
    }
    if (up === 'OGP') {
      return intensity > 0.45
        ? 'bg-sky-500/20 text-sky-700 dark:text-sky-300 font-bold'
        : 'bg-sky-500/10 text-sky-700 dark:text-sky-400 font-semibold';
    }
    if (up === 'REVISION') {
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 font-semibold';
    }
    if (intensity > 0.65) {
      return 'bg-slate-200/80 dark:bg-slate-700/60 text-slate-900 dark:text-white font-semibold';
    }
    if (intensity > 0.25) {
      return 'bg-slate-100 dark:bg-slate-800/50 text-slate-800 dark:text-slate-200';
    }
    return 'text-slate-700 dark:text-slate-300';
  };

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
      {/* Pivot Header & Controls */}
      <div className="p-5 border-b border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Grid3X3 className="w-4 h-4 text-emerald-500" />
              <span>Tabel Pivot Interaktif Multi-Dimensi</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Klik angka pada sel manapun untuk melihat daftar SPK dan catatan BAST di balik angka tersebut
            </p>
          </div>

          {/* Preset Buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            {PRESETS.map((p) => {
              const active = rowDim === p.row && colDim === p.col;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setRowDim(p.row);
                    setColDim(p.col);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Axis Configurators */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Baris:</span>
            <select
              aria-label="Dimensi Baris Pivot"
              value={rowDim}
              onChange={(e) => setRowDim(e.target.value as PivotDimensionKey)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              {PIVOT_DIMENSIONS.map((d) => (
                <option key={d.key} value={d.key}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleSwapDimensions}
            title="Tukar dimensi Baris dan Kolom"
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Kolom:</span>
            <select
              aria-label="Dimensi Kolom Pivot"
              value={colDim}
              onChange={(e) => setColDim(e.target.value as PivotDimensionKey)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              {PIVOT_DIMENSIONS.map((d) => (
                <option key={d.key} value={d.key}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Tampilan:</span>
            <select
              aria-label="Mode Nilai Pivot"
              value={valueMode}
              onChange={(e) => setValueMode(e.target.value as PivotValueMode)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              <option value="count">Jumlah SPK</option>
              <option value="rowPercent">% dari Baris</option>
              <option value="totalPercent">% dari Grand Total</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Urutan:</span>
            <select
              aria-label="Urutan Baris Pivot"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'totalDesc' | 'alpha' | 'closedDesc')}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              <option value="totalDesc">Total Terbanyak</option>
              <option value="closedDesc">Closed Terbanyak</option>
              <option value="alpha">Abjad (A-Z)</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Ekspor Pivot CSV</span>
          </button>
        </div>
      </div>

      {/* Pivot Matrix Grid */}
      <div className="overflow-x-auto max-h-[600px]">
        <table className="w-full border-collapse text-xs">
          <thead className="sticky top-0 z-20 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="sticky left-0 z-30 bg-slate-100 dark:bg-slate-900 text-left px-4 py-3 font-bold text-slate-700 dark:text-slate-200 border-r border-slate-200 dark:border-slate-800 min-w-[200px]">
                {getDimensionLabel(rowDim)}
              </th>
              {matrix.colKeys.map((ck) => (
                <th
                  key={ck}
                  className="text-right px-3.5 py-3 font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap min-w-[96px]"
                >
                  {ck}
                </th>
              ))}
              <th className="text-right px-4 py-3 font-bold text-slate-900 dark:text-white bg-slate-200/70 dark:bg-slate-800/80 whitespace-nowrap border-l border-slate-200 dark:border-slate-700">
                Grand Total
              </th>
              <th className="text-right px-3.5 py-3 font-semibold text-emerald-700 dark:text-emerald-400 bg-slate-200/70 dark:bg-slate-800/80 whitespace-nowrap">
                Aktif (CLS+OGP)
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {matrix.rowKeys.length === 0 ? (
              <tr>
                <td
                  colSpan={matrix.colKeys.length + 3}
                  className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400"
                >
                  Tidak ada data yang cocok dengan filter saat ini.
                </td>
              </tr>
            ) : (
              matrix.rowKeys.map((rk) => {
                const rTotal = matrix.rowTotals[rk] || 0;
                const rActive = matrix.rowClosedOgp[rk] || 0;
                const rActivePct = rTotal ? (rActive / rTotal) * 100 : 0;

                return (
                  <tr
                    key={rk}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td
                      onClick={() => {
                        const subset = records.filter((r) => (r[rowDim] || 'Lainnya') === rk);
                        onSelectDrillDown(
                          `${getDimensionLabel(rowDim)}: ${rk}`,
                          `${subset.length.toLocaleString('id-ID')} SPK`,
                          subset
                        );
                      }}
                      className="sticky left-0 z-10 bg-white dark:bg-[#111827] px-4 py-2.5 font-semibold text-slate-800 dark:text-slate-100 border-r border-slate-200 dark:border-slate-800 cursor-pointer hover:text-emerald-600 dark:hover:text-emerald-400"
                    >
                      <span className="line-clamp-1">{rk}</span>
                    </td>

                    {matrix.colKeys.map((ck) => {
                      const count = matrix.counts[rk]?.[ck] || 0;
                      const heatCls = getCellHeatStyle(ck, count);

                      return (
                        <td
                          key={ck}
                          onClick={() => {
                            if (!count) return;
                            const subset = records.filter(
                              (r) =>
                                (r[rowDim] || 'Lainnya') === rk &&
                                (r[colDim] || 'Lainnya') === ck
                            );
                            onSelectDrillDown(
                              `${rk} × ${ck}`,
                              `${subset.length.toLocaleString('id-ID')} SPK`,
                              subset
                            );
                          }}
                          className={`text-right px-3.5 py-2.5 font-mono tabular-nums transition-colors ${heatCls} ${
                            count > 0 ? 'cursor-pointer hover:ring-1 hover:ring-inset hover:ring-emerald-500/60' : ''
                          }`}
                        >
                          {formatCellValue(count, rTotal, matrix.grandTotal)}
                        </td>
                      );
                    })}

                    <td
                      onClick={() => {
                        const subset = records.filter((r) => (r[rowDim] || 'Lainnya') === rk);
                        onSelectDrillDown(
                          `Total ${rk}`,
                          `${subset.length.toLocaleString('id-ID')} SPK`,
                          subset
                        );
                      }}
                      className="text-right px-4 py-2.5 font-mono font-bold tabular-nums text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-800/40 border-l border-slate-200 dark:border-slate-800 cursor-pointer hover:text-emerald-600 dark:hover:text-emerald-400"
                    >
                      {rTotal.toLocaleString('id-ID')}
                    </td>

                    <td className="text-right px-3.5 py-2.5 font-mono tabular-nums bg-slate-50 dark:bg-slate-800/40">
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                        {rActivePct.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>

          {matrix.rowKeys.length > 0 && (
            <tfoot className="sticky bottom-0 z-20 bg-slate-100 dark:bg-slate-900 border-t-2 border-slate-300 dark:border-slate-700 font-bold">
              <tr>
                <td className="sticky left-0 z-30 bg-slate-100 dark:bg-slate-900 px-4 py-3 text-slate-900 dark:text-white border-r border-slate-200 dark:border-slate-800">
                  Grand Total ({matrix.rowKeys.length} Baris)
                </td>
                {matrix.colKeys.map((ck) => (
                  <td
                    key={ck}
                    onClick={() => {
                      const subset = records.filter((r) => (r[colDim] || 'Lainnya') === ck);
                      onSelectDrillDown(
                        `Total Kolom: ${ck}`,
                        `${subset.length.toLocaleString('id-ID')} SPK`,
                        subset
                      );
                    }}
                    className="text-right px-3.5 py-3 font-mono tabular-nums text-slate-900 dark:text-white cursor-pointer hover:text-emerald-600 dark:hover:text-emerald-400"
                  >
                    {(matrix.colTotals[ck] || 0).toLocaleString('id-ID')}
                  </td>
                ))}
                <td className="text-right px-4 py-3 font-mono tabular-nums text-emerald-700 dark:text-emerald-400 bg-slate-200/70 dark:bg-slate-800 border-l border-slate-200 dark:border-slate-700">
                  {matrix.grandTotal.toLocaleString('id-ID')}
                </td>
                <td className="text-right px-3.5 py-3 font-mono tabular-nums text-emerald-700 dark:text-emerald-400 bg-slate-200/70 dark:bg-slate-800">
                  {matrix.grandTotal
                    ? (
                        (records.filter(
                          (r) =>
                            r.validasiStatus.toUpperCase() === 'CLOSED' ||
                            r.validasiStatus.toUpperCase() === 'OGP'
                        ).length /
                          matrix.grandTotal) *
                        100
                      ).toFixed(1)
                    : '0.0'}
                  %
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </section>
  );
};
