import {
  DashboardFilters,
  PivotDimensionKey,
  ProjectRecord,
} from '../types/project';

export const EMPTY_FILTERS: DashboardFilters = {
  bud: 'ALL',
  pmo: 'ALL',
  prioritas: 'ALL',
  tahunSpk: 'ALL',
  validasiStatus: 'ALL',
  progressBast: 'ALL',
  segmen: 'ALL',
  search: '',
};

export interface DimensionOption {
  key: PivotDimensionKey;
  label: string;
}

export const PIVOT_DIMENSIONS: DimensionOption[] = [
  { key: 'segmen', label: 'Segmen (NEW SEGMEN2)' },
  { key: 'pmo', label: 'Tim PMO' },
  { key: 'bud', label: 'Divisi / BUD' },
  { key: 'validasiStatus', label: 'Validasi Status' },
  { key: 'progressBast', label: 'Progress BAST' },
  { key: 'prioritas', label: 'Prioritas' },
  { key: 'tahunSpk', label: 'Tahun SPK' },
  { key: 'namaPm', label: 'Nama PM' },
  { key: 'namaAdmin', label: 'Nama Admin' },
  { key: 'bast', label: 'Dokumen (BAST/BAKD/BAU)' },
  { key: 'jenisBast', label: 'Jenis BAST' },
  { key: 'statusOrder', label: 'Status Order' },
  { key: 'populasi', label: 'Kategori Populasi / LOB' },
  { key: 'namaMitra', label: 'Nama Mitra' },
  { key: 'namaCc', label: 'Nama Customer (CC)' },
];

export function getDimensionLabel(key: PivotDimensionKey): string {
  return PIVOT_DIMENSIONS.find((d) => d.key === key)?.label ?? key;
}

export function isNearClosingProgress(progressBast: string): boolean {
  const up = progressBast.toUpperCase();
  return (
    up === 'DONE' ||
    up.includes('DONE -') ||
    up.includes('ONLINE APPROVE') ||
    up.includes('SIGNING PROCESS') ||
    up.includes('TAKE OUT')
  );
}

export function isClosedRecord(record: ProjectRecord): boolean {
  return record.validasiStatus.toUpperCase() === 'CLOSED';
}

export function isOgpRecord(record: ProjectRecord): boolean {
  return record.validasiStatus.toUpperCase() === 'OGP';
}

export function isRevisionRecord(record: ProjectRecord): boolean {
  return record.validasiStatus.toUpperCase() === 'REVISION';
}

export function isNsRecord(record: ProjectRecord): boolean {
  return record.validasiStatus.toUpperCase() === 'NS';
}

export function filterRecords(records: ProjectRecord[], filters: DashboardFilters): ProjectRecord[] {
  const q = filters.search.trim().toLowerCase();
  return records.filter((r) => {
    if (filters.bud !== 'ALL' && r.bud !== filters.bud) return false;
    if (filters.pmo !== 'ALL' && r.pmo !== filters.pmo) return false;
    if (filters.prioritas !== 'ALL' && r.prioritas !== filters.prioritas) return false;
    if (filters.tahunSpk !== 'ALL' && r.tahunSpk !== filters.tahunSpk) return false;
    if (filters.validasiStatus !== 'ALL' && r.validasiStatus !== filters.validasiStatus) return false;
    if (filters.progressBast !== 'ALL' && r.progressBast !== filters.progressBast) return false;
    if (filters.segmen !== 'ALL' && r.segmen !== filters.segmen) return false;
    if (q) {
      const hay =
        `${r.noSpk} ${r.p8} ${r.projectName} ${r.namaMitra} ${r.namaCc} ${r.namaPm} ${r.namaAdmin} ${r.idLop} ${r.idProject} ${r.segmen} ${r.progressBast}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export interface TargetMetrics {
  total: number;
  closed: number;
  ogp: number;
  revision: number;
  ns: number;
  nearClosingOgp: number; // OGP that is DONE / ONLINE APPROVE / SIGNING
  closedRate: number; // %
  pipelineActiveRate: number; // (CLOSED + OGP) / total %
  effectiveReadyRate: number; // (CLOSED + nearClosingOgp) / total %
  targetCount: number;
  gapToTarget: number;
  attainmentOfTarget: number; // closed / targetCount %
  pipelineAttainmentOfTarget: number; // (closed + nearClosingOgp) / targetCount %
}

export function computeTargetMetrics(records: ProjectRecord[], targetPercent: number): TargetMetrics {
  const total = records.length;
  let closed = 0;
  let ogp = 0;
  let revision = 0;
  let ns = 0;
  let nearClosingOgp = 0;

  for (const r of records) {
    const s = r.validasiStatus.toUpperCase();
    if (s === 'CLOSED') {
      closed++;
    } else if (s === 'OGP') {
      ogp++;
      if (isNearClosingProgress(r.progressBast)) {
        nearClosingOgp++;
      }
    } else if (s === 'REVISION') {
      revision++;
    } else {
      ns++;
    }
  }

  const safeTotal = total || 1;
  const targetCount = Math.max(1, Math.round((total * targetPercent) / 100));
  const gapToTarget = Math.max(0, targetCount - closed);

  return {
    total,
    closed,
    ogp,
    revision,
    ns,
    nearClosingOgp,
    closedRate: (closed / safeTotal) * 100,
    pipelineActiveRate: ((closed + ogp) / safeTotal) * 100,
    effectiveReadyRate: ((closed + nearClosingOgp) / safeTotal) * 100,
    targetCount,
    gapToTarget,
    attainmentOfTarget: Math.min(100, (closed / targetCount) * 100),
    pipelineAttainmentOfTarget: Math.min(100, ((closed + nearClosingOgp) / targetCount) * 100),
  };
}

export interface BreakdownItem {
  key: string;
  total: number;
  closed: number;
  ogp: number;
  revision: number;
  ns: number;
  nearClosing: number;
  closedPct: number;
  activePct: number;
}

export function computeBreakdownBy(
  records: ProjectRecord[],
  dimension: PivotDimensionKey
): BreakdownItem[] {
  const map = new Map<string, BreakdownItem>();

  for (const r of records) {
    const k = r[dimension] || 'Lainnya';
    let item = map.get(k);
    if (!item) {
      item = {
        key: k,
        total: 0,
        closed: 0,
        ogp: 0,
        revision: 0,
        ns: 0,
        nearClosing: 0,
        closedPct: 0,
        activePct: 0,
      };
      map.set(k, item);
    }
    item.total++;
    const s = r.validasiStatus.toUpperCase();
    if (s === 'CLOSED') item.closed++;
    else if (s === 'OGP') {
      item.ogp++;
      if (isNearClosingProgress(r.progressBast)) item.nearClosing++;
    } else if (s === 'REVISION') item.revision++;
    else item.ns++;
  }

  const list = Array.from(map.values());
  for (const item of list) {
    item.closedPct = item.total ? (item.closed / item.total) * 100 : 0;
    item.activePct = item.total ? ((item.closed + item.ogp) / item.total) * 100 : 0;
  }

  return list.sort((a, b) => b.total - a.total || a.key.localeCompare(b.key));
}

export interface PivotMatrixResult {
  rowKeys: string[];
  colKeys: string[];
  counts: Record<string, Record<string, number>>;
  rowTotals: Record<string, number>;
  colTotals: Record<string, number>;
  rowClosedOgp: Record<string, number>;
  grandTotal: number;
  maxCell: number;
}

const VALIDASI_ORDER = ['CLOSED', 'OGP', 'REVISION', 'NS'];

export function buildPivotMatrix(
  records: ProjectRecord[],
  rowDim: PivotDimensionKey,
  colDim: PivotDimensionKey,
  sortBy: 'totalDesc' | 'alpha' | 'closedDesc' = 'totalDesc'
): PivotMatrixResult {
  const counts: Record<string, Record<string, number>> = {};
  const rowTotals: Record<string, number> = {};
  const colTotals: Record<string, number> = {};
  const rowClosedOgp: Record<string, number> = {};
  const rowClosed: Record<string, number> = {};
  let maxCell = 0;

  for (const r of records) {
    const rk = r[rowDim] || 'Lainnya';
    const ck = r[colDim] || 'Lainnya';

    if (!counts[rk]) counts[rk] = {};
    counts[rk][ck] = (counts[rk][ck] || 0) + 1;
    if (counts[rk][ck] > maxCell) maxCell = counts[rk][ck];

    rowTotals[rk] = (rowTotals[rk] || 0) + 1;
    colTotals[ck] = (colTotals[ck] || 0) + 1;

    const vs = r.validasiStatus.toUpperCase();
    if (vs === 'CLOSED') {
      rowClosed[rk] = (rowClosed[rk] || 0) + 1;
      rowClosedOgp[rk] = (rowClosedOgp[rk] || 0) + 1;
    } else if (vs === 'OGP') {
      rowClosedOgp[rk] = (rowClosedOgp[rk] || 0) + 1;
    }
  }

  const rowKeys = Object.keys(rowTotals).sort((a, b) => {
    if (sortBy === 'alpha') return a.localeCompare(b);
    if (sortBy === 'closedDesc') {
      return (rowClosed[b] || 0) - (rowClosed[a] || 0) || (rowTotals[b] || 0) - (rowTotals[a] || 0);
    }
    return (rowTotals[b] || 0) - (rowTotals[a] || 0) || a.localeCompare(b);
  });

  const colKeys = Object.keys(colTotals).sort((a, b) => {
    if (colDim === 'validasiStatus') {
      const ia = VALIDASI_ORDER.indexOf(a.toUpperCase());
      const ib = VALIDASI_ORDER.indexOf(b.toUpperCase());
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
    }
    return (colTotals[b] || 0) - (colTotals[a] || 0) || a.localeCompare(b);
  });

  return {
    rowKeys,
    colKeys,
    counts,
    rowTotals,
    colTotals,
    rowClosedOgp,
    grandTotal: records.length,
    maxCell,
  };
}

export function exportPivotToCsv(
  matrix: PivotMatrixResult,
  rowLabel: string
): string {
  const escape = (v: string | number) => {
    const s = String(v);
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const lines: string[] = [];
  lines.push([escape(rowLabel), ...matrix.colKeys.map(escape), 'Grand Total', 'Kontribusi (%)'].join(','));

  for (const rk of matrix.rowKeys) {
    const rt = matrix.rowTotals[rk] || 0;
    const pct = matrix.grandTotal ? ((rt / matrix.grandTotal) * 100).toFixed(1) : '0.0';
    const rowVals = matrix.colKeys.map((ck) => matrix.counts[rk]?.[ck] || 0);
    lines.push([escape(rk), ...rowVals, rt, `${pct}%`].join(','));
  }

  const colTotalVals = matrix.colKeys.map((ck) => matrix.colTotals[ck] || 0);
  lines.push(['Grand Total', ...colTotalVals, matrix.grandTotal, '100.0%'].join(','));

  return lines.join('\r\n');
}

export function parseLatestKeterangan(raw: string): { dateTag: string; note: string }[] {
  if (!raw.trim()) return [];
  const lines = raw.split(/\r?\n/);
  const entries: { dateTag: string; note: string }[] = [];
  let currentDate = '';
  let buffer: string[] = [];

  const dateLineRegex = /^(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)\s*:?\s*(.*)$/;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const m = trimmed.match(dateLineRegex);
    if (m) {
      if (currentDate || buffer.length > 0) {
        entries.push({ dateTag: currentDate || 'Catatan', note: buffer.join('\n').trim() });
      }
      currentDate = m[1];
      buffer = m[2] ? [m[2]] : [];
    } else {
      buffer.push(trimmed);
    }
  }

  if (currentDate || buffer.length > 0) {
    entries.push({ dateTag: currentDate || 'Catatan', note: buffer.join('\n').trim() });
  }

  return entries;
}
