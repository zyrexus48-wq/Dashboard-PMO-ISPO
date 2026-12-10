import { DatasetMeta, ProjectRecord } from '../types/project';

export const DEFAULT_CSV_URL =
  '/assets/aistudio/Populasi_Target_Closing_-_TW-4_2026_POPULASI_TARGET_TW4___1__935fcfc9.csv';

export const DEFAULT_CSV_FILENAME =
  'Populasi Target Closing - TW-4 2026 (POPULASI TARGET TW4).csv';

const EXCEL_ERROR_TOKENS = new Set(['#N/A', '#REF!', '#VALUE!', '#DIV/0!', '#NAME?', '#NUM!']);

function cleanCell(raw: string | undefined): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed === '-' || EXCEL_ERROR_TOKENS.has(trimmed.toUpperCase())) {
    return '';
  }
  return trimmed;
}

function cleanTextPreserveDash(raw: string | undefined): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed || EXCEL_ERROR_TOKENS.has(trimmed.toUpperCase())) {
    return '';
  }
  return trimmed;
}

function normalizeHeaderName(header: string): string {
  return header
    .replace(/^\uFEFF/, '')
    .replace(/[`'"]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();
}

function detectDelimiter(text: string): ',' | ';' {
  const firstNewline = text.search(/\r?\n/);
  const sample = firstNewline === -1 ? text.slice(0, 1000) : text.slice(0, firstNewline);
  let commaCount = 0;
  let semiCount = 0;
  let inQuotes = false;
  for (let i = 0; i < sample.length; i++) {
    const ch = sample[i];
    if (ch === '"') inQuotes = !inQuotes;
    else if (!inQuotes) {
      if (ch === ',') commaCount++;
      else if (ch === ';') semiCount++;
    }
  }
  return semiCount > commaCount ? ';' : ',';
}

/**
 * RFC-4180 compliant CSV parser supporting multi-line quoted values,
 * escaped quotes (""), UTF-8 BOM, and comma/semicolon delimiter auto-detection.
 */
export function parseRawCsvMatrix(rawText: string): string[][] {
  const text = rawText.replace(/^\uFEFF/, '');
  const delimiter = detectDelimiter(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let val = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        val += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        val += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === delimiter) {
        row.push(val);
        val = '';
      } else if (ch === '\r' && next === '\n') {
        row.push(val);
        rows.push(row);
        row = [];
        val = '';
        i++;
      } else if (ch === '\n' || ch === '\r') {
        row.push(val);
        rows.push(row);
        row = [];
        val = '';
      } else {
        val += ch;
      }
    }
  }

  if (val.length > 0 || row.length > 0) {
    row.push(val);
    rows.push(row);
  }

  return rows;
}

interface HeaderIndexMap {
  noSpk: number;
  tahunSpk: number;
  p8: number;
  pmo: number;
  populasi: number;
  bast: number;
  jenisBast: number;
  populasiTw4: number;
  prioritas: number;
  namaAdmin: number;
  namaPm: number;
  bud: number;
  segmen: number;
  projectName: number;
  namaMitra: number;
  namaCc: number;
  idLop: number;
  idProject: number;
  validasiStatus: number;
  progressBast: number;
  keteranganBast: number;
  statusOrder: number;
  cekSatkom: number;
  kroscek: number;
}

function findColumnIndex(headers: string[], candidates: string[], prefixCandidates: string[] = []): number {
  for (const cand of candidates) {
    const idx = headers.indexOf(cand);
    if (idx !== -1) return idx;
  }
  for (const prefix of prefixCandidates) {
    const idx = headers.findIndex((h) => h.startsWith(prefix));
    if (idx !== -1) return idx;
  }
  return -1;
}

function extractSnapshotDate(rawHeaders: string[]): string | null {
  for (const h of rawHeaders) {
    const match = h.match(/(?:VALIDASI STATUS|PROGRESS BAST|KETERANGAN BAST)\s*\(([^)]+)\)/i);
    if (match && match[1]) {
      return match[1].trim();
    }
  }
  return null;
}

export interface ParsedCsvDataset {
  records: ProjectRecord[];
  meta: DatasetMeta;
  detectedColumns: string[];
}

export function parseProjectCsv(
  rawText: string,
  sourceName: string,
  isCustomUpload: boolean,
  uploadedAt = new Date().toISOString()
): ParsedCsvDataset {
  const matrix = parseRawCsvMatrix(rawText);
  if (matrix.length < 2) {
    throw new Error('File CSV kosong atau tidak memiliki baris data.');
  }

  // Locate header row (normally row 0, fallback to first row with NO SPK or PROJECT_NAME)
  let headerRowIdx = 0;
  for (let i = 0; i < Math.min(5, matrix.length); i++) {
    const normalized = matrix[i].map(normalizeHeaderName);
    if (
      normalized.some((h) => h.includes('NO SPK') || h.includes('PROJECT_NAME') || h.startsWith('VALIDASI STATUS'))
    ) {
      headerRowIdx = i;
      break;
    }
  }

  const rawHeaders = matrix[headerRowIdx];
  const normHeaders = rawHeaders.map(normalizeHeaderName);
  const snapshotDate = extractSnapshotDate(rawHeaders);

  const idxMap: HeaderIndexMap = {
    noSpk: findColumnIndex(normHeaders, ['NO SPK', 'NO_SPK', 'SPK'], ['NO SPK']),
    tahunSpk: findColumnIndex(normHeaders, ['TAHUN SPK', 'TAHUN_SPK', 'TAHUN'], ['TAHUN SPK']),
    p8: findColumnIndex(normHeaders, ['P8(1)', 'P8'], ['P8']),
    pmo: findColumnIndex(normHeaders, ['PMO'], ['PMO']),
    populasi: findColumnIndex(normHeaders, ['POPULASI'], []),
    bast: findColumnIndex(normHeaders, ['BAST'], []),
    jenisBast: findColumnIndex(normHeaders, ['JENIS BAST', 'JENIS_BAST'], ['JENIS BAST']),
    populasiTw4: findColumnIndex(normHeaders, ['POPULASI TW-4', 'POPULASI TW4'], ['POPULASI TW']),
    prioritas: findColumnIndex(normHeaders, ['PRIORITAS'], ['PRIORITAS']),
    namaAdmin: findColumnIndex(normHeaders, ['NAMA ADMIN', 'NAMA_ADMIN', 'ADMIN'], ['NAMA ADMIN']),
    namaPm: findColumnIndex(normHeaders, ['NAMA PM', 'NAMA_PM', 'PM'], ['NAMA PM']),
    bud: findColumnIndex(normHeaders, ['BUD', 'DIVISI'], ['BUD']),
    segmen: findColumnIndex(normHeaders, ['NEW SEGMEN2', 'NEW SEGMEN', 'SEGMEN'], ['NEW SEGMEN']),
    projectName: findColumnIndex(normHeaders, ['PROJECT_NAME', 'PROJECT NAME', 'NAMA PROJECT'], ['PROJECT']),
    namaMitra: findColumnIndex(normHeaders, ['NAMA_MITRA', 'NAMA MITRA', 'MITRA'], ['NAMA_MITRA', 'NAMA MITRA']),
    namaCc: findColumnIndex(normHeaders, ['NAMA_CC', 'NAMA CC', 'CUSTOMER', 'CC'], ['NAMA_CC', 'NAMA CC']),
    idLop: findColumnIndex(normHeaders, ['ID_LOP', 'ID LOP'], ['ID_LOP', 'ID LOP']),
    idProject: findColumnIndex(normHeaders, ['ID_PROJECT', 'ID PROJECT'], ['ID_PROJECT', 'ID PROJECT']),
    validasiStatus: findColumnIndex(normHeaders, ['VALIDASI STATUS'], ['VALIDASI STATUS']),
    progressBast: findColumnIndex(normHeaders, ['PROGRESS BAST'], ['PROGRESS BAST']),
    keteranganBast: findColumnIndex(normHeaders, ['KETERANGAN BAST'], ['KETERANGAN BAST']),
    statusOrder: findColumnIndex(normHeaders, ['STATUS ORDER'], ['STATUS ORDER']),
    cekSatkom: findColumnIndex(normHeaders, ['CEK SATKOM'], ['CEK SATKOM']),
    kroscek: findColumnIndex(normHeaders, ['KROSCEK'], ['KROSCEK']),
  };

  if (idxMap.validasiStatus === -1 && idxMap.progressBast === -1 && idxMap.projectName === -1) {
    throw new Error(
      'Format kolom CSV tidak sesuai. Pastikan file memuat kolom seperti NO SPK, PMO, BUD, VALIDASI STATUS, dan PROGRESS BAST.'
    );
  }

  const getVal = (row: string[], index: number): string => (index >= 0 && index < row.length ? row[index] ?? '' : '');

  const records: ProjectRecord[] = [];
  for (let i = headerRowIdx + 1; i < matrix.length; i++) {
    const row = matrix[i];
    if (!row || !row.some((cell) => cell.trim() !== '')) continue;

    const noSpk = cleanTextPreserveDash(getVal(row, idxMap.noSpk));
    const projectName = cleanTextPreserveDash(getVal(row, idxMap.projectName));
    const validasiStatus = cleanCell(getVal(row, idxMap.validasiStatus)).toUpperCase() || 'BELUM VALIDASI';
    const progressBast = cleanCell(getVal(row, idxMap.progressBast)) || 'BELUM ADA PROGRESS';

    // Skip empty phantom lines
    if (!noSpk && !projectName && validasiStatus === 'BELUM VALIDASI') continue;

    records.push({
      id: `${i}-${noSpk || projectName || 'ROW'}`,
      rowNumber: i - headerRowIdx,
      noSpk: noSpk || '-',
      tahunSpk: cleanCell(getVal(row, idxMap.tahunSpk)) || 'Tanpa Tahun',
      p8: cleanCell(getVal(row, idxMap.p8)) || '-',
      pmo: cleanCell(getVal(row, idxMap.pmo)) || 'Tanpa PMO',
      populasi: cleanCell(getVal(row, idxMap.populasi)) || 'Reguler',
      bast: cleanCell(getVal(row, idxMap.bast)) || '-',
      jenisBast: cleanCell(getVal(row, idxMap.jenisBast)) || '-',
      populasiTw4: cleanCell(getVal(row, idxMap.populasiTw4)) || 'POPULASI TW-4',
      prioritas: cleanCell(getVal(row, idxMap.prioritas)) || 'Tanpa Prioritas',
      namaAdmin: cleanCell(getVal(row, idxMap.namaAdmin)) || 'Belum Ditugaskan',
      namaPm: cleanCell(getVal(row, idxMap.namaPm)) || 'Belum Ditugaskan',
      bud: cleanCell(getVal(row, idxMap.bud)) || 'Lainnya',
      segmen: cleanCell(getVal(row, idxMap.segmen)) || 'Lainnya',
      projectName: projectName || '(Tanpa Nama Project)',
      namaMitra: cleanCell(getVal(row, idxMap.namaMitra)) || 'Tanpa Mitra',
      namaCc: cleanCell(getVal(row, idxMap.namaCc)) || 'Tanpa Customer',
      idLop: cleanCell(getVal(row, idxMap.idLop)) || '-',
      idProject: cleanCell(getVal(row, idxMap.idProject)) || '-',
      validasiStatus,
      progressBast,
      keteranganBast: getVal(row, idxMap.keteranganBast).trim(),
      statusOrder: cleanCell(getVal(row, idxMap.statusOrder)) || 'Belum Update',
      cekSatkom: cleanCell(getVal(row, idxMap.cekSatkom)),
      kroscek: cleanCell(getVal(row, idxMap.kroscek)),
    });
  }

  return {
    records,
    meta: {
      sourceName,
      isCustomUpload,
      uploadedAt,
      snapshotDate,
      totalRows: records.length,
    },
    detectedColumns: rawHeaders.filter((h) => h.trim().length > 0),
  };
}
