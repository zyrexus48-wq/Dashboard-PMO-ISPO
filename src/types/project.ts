export type ValidasiStatusCode = 'CLOSED' | 'OGP' | 'REVISION' | 'NS';

export interface ProjectRecord {
  id: string;
  rowNumber: number;
  noSpk: string;
  tahunSpk: string;
  p8: string;
  pmo: string;
  populasi: string;
  bast: string;
  jenisBast: string;
  populasiTw4: string;
  prioritas: string;
  namaAdmin: string;
  namaPm: string;
  bud: string;
  segmen: string;
  projectName: string;
  namaMitra: string;
  namaCc: string;
  idLop: string;
  idProject: string;
  validasiStatus: string;
  progressBast: string;
  keteranganBast: string;
  statusOrder: string;
  cekSatkom: string;
  kroscek: string;
}

export interface DatasetMeta {
  sourceName: string;
  isCustomUpload: boolean;
  uploadedAt: string;
  snapshotDate: string | null;
  totalRows: number;
}

export type PivotDimensionKey =
  | 'bud'
  | 'segmen'
  | 'pmo'
  | 'prioritas'
  | 'validasiStatus'
  | 'progressBast'
  | 'namaPm'
  | 'namaAdmin'
  | 'tahunSpk'
  | 'bast'
  | 'jenisBast'
  | 'namaMitra'
  | 'namaCc'
  | 'statusOrder'
  | 'populasi';

export type PivotValueMode = 'count' | 'rowPercent' | 'totalPercent' | 'closingRate';

export interface DashboardFilters {
  bud: string;
  pmo: string;
  prioritas: string;
  tahunSpk: string;
  validasiStatus: string;
  progressBast: string;
  segmen: string;
  search: string;
}

export interface DrillDownContext {
  title: string;
  subtitle: string;
  records: ProjectRecord[];
}
