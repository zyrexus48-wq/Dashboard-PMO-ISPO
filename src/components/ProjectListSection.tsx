import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Eye, FileSpreadsheet } from 'lucide-react';
import { ProjectRecord } from '../types/project';
import { StatusIndicator } from './StatusIndicator';

interface ProjectListSectionProps {
  records: ProjectRecord[];
  onInspectRecord: (record: ProjectRecord) => void;
}

const PAGE_SIZE = 25;

export const ProjectListSection: React.FC<ProjectListSectionProps> = ({
  records,
  onInspectRecord,
}) => {
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(records.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const pageRecords = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return records.slice(start, start + PAGE_SIZE);
  }, [records, safePage]);

  const handleExportFiltered = () => {
    const escape = (v: string) => {
      const s = v || '';
      return s.includes(',') || s.includes('"') || s.includes('\n')
        ? `"${s.replace(/"/g, '""')}"`
        : s;
    };
    const headers = [
      'NO SPK',
      'TAHUN SPK',
      'PMO',
      'PRIORITAS',
      'BUD',
      'SEGMEN',
      'PROJECT_NAME',
      'NAMA_MITRA',
      'NAMA_CC',
      'NAMA PM',
      'VALIDASI STATUS',
      'PROGRESS BAST',
      'STATUS ORDER',
    ];
    const rows = records.map((r) =>
      [
        r.noSpk,
        r.tahunSpk,
        r.pmo,
        r.prioritas,
        r.bud,
        r.segmen,
        r.projectName,
        r.namaMitra,
        r.namaCc,
        r.namaPm,
        r.validasiStatus,
        r.progressBast,
        r.statusOrder,
      ]
        .map(escape)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daftar-spk-tw4-${records.length}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
      <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
            <span>Daftar Detail Proyek &amp; SPK</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Menampilkan <span className="font-mono font-semibold tabular-nums">{records.length.toLocaleString('id-ID')}</span> SPK · Klik baris untuk membaca histori Keterangan BAST lengkap
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportFiltered}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Ekspor Daftar CSV</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead className="bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
            <tr>
              <th className="text-left px-4 py-3 font-semibold whitespace-nowrap">NO SPK / Tahun</th>
              <th className="text-left px-3 py-3 font-semibold whitespace-nowrap">Segmen / PMO</th>
              <th className="text-left px-3 py-3 font-semibold min-w-[260px]">Nama Project</th>
              <th className="text-left px-3 py-3 font-semibold min-w-[160px]">Mitra &amp; Customer</th>
              <th className="text-left px-3 py-3 font-semibold whitespace-nowrap">PM</th>
              <th className="text-left px-3 py-3 font-semibold whitespace-nowrap">Status Validasi</th>
              <th className="text-left px-3 py-3 font-semibold whitespace-nowrap">Progress BAST</th>
              <th className="text-right px-4 py-3 font-semibold whitespace-nowrap">Detail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {pageRecords.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-sm text-slate-500">
                  Tidak ada SPK yang sesuai dengan filter pencarian.
                </td>
              </tr>
            ) : (
              pageRecords.map((rec) => (
                <tr
                  key={rec.id}
                  onClick={() => onInspectRecord(rec)}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                >
                  <td className="px-4 py-3 align-top">
                    <div className="font-mono font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {rec.noSpk}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 font-mono">
                      {rec.tahunSpk} · {rec.prioritas}
                    </div>
                  </td>
                  <td className="px-3 py-3 align-top whitespace-nowrap">
                    <div className="font-mono font-bold text-slate-800 dark:text-slate-200">
                      {rec.segmen}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {rec.pmo}
                    </div>
                  </td>
                  <td className="px-3 py-3 align-top">
                    <div className="font-medium text-slate-900 dark:text-slate-100 line-clamp-2">
                      {rec.projectName}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 font-mono">
                      {rec.idProject !== '-' ? rec.idProject : rec.idLop}
                    </div>
                  </td>
                  <td className="px-3 py-3 align-top">
                    <div className="font-medium text-slate-800 dark:text-slate-200 line-clamp-1">
                      {rec.namaMitra}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                      {rec.namaCc}
                    </div>
                  </td>
                  <td className="px-3 py-3 align-top whitespace-nowrap text-slate-700 dark:text-slate-300">
                    {rec.namaPm}
                  </td>
                  <td className="px-3 py-3 align-top whitespace-nowrap">
                    <StatusIndicator status={rec.validasiStatus} compact />
                  </td>
                  <td className="px-3 py-3 align-top whitespace-nowrap">
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {rec.progressBast}
                    </span>
                    {rec.statusOrder !== 'Belum Update' && (
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {rec.statusOrder}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 align-top text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onInspectRecord(rec);
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Eye className="w-3 h-3" />
                      <span>Lihat</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono tabular-nums">
            Halaman {safePage} dari {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
