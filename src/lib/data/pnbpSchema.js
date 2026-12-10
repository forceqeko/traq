import { getMonthName } from './monthUtils.js';

export const PNBP_DATASET_CODE = 'PNBP_MASTER';
export const PNBP_DATASET_ID = '00000000-0000-0000-0000-000000000999';

/**
 * 16 Header resmi Master Data PNBP
 */
export const PNBP_MASTER_HEADERS = [
  'No.',
  'UPT',
  'Satpel',
  'Karantina',
  'Nomor Kwitansi',
  'Tanggal Kwitansi',
  'Jenis Permohonan',
  'Nama Wajib Bayar',
  'Tipe Bayar',
  'Total PNBP',
  'Kode Billing',
  'NTPN',
  'NTB',
  'Tanggal Billing',
  'Tanggal Setor',
  'Bank',
];

export const PNBP_DEFAULT_TABLE_COLUMNS = [
  'Satpel',
  'Karantina',
  'Nomor Kwitansi',
  'Tanggal Kwitansi',
  'Jenis Permohonan',
  'Nama Wajib Bayar',
  'Total PNBP',
  'Kode Billing',
  'Bank',
];

export const PNBP_COLUMN_META = [
  { key: 'No.', label: 'No.', data_type: 'text', aliases: ['no', 'no.', 'nomor'] },
  { key: 'UPT', label: 'UPT', data_type: 'text', aliases: ['upt', 'unit pelaksana teknis'] },
  { key: 'Satpel', label: 'Satpel', data_type: 'text', aliases: ['satpel', 'satuan pelayanan', 'wilker'] },
  { key: 'Karantina', label: 'Karantina', data_type: 'text', aliases: ['karantina', 'jenis karantina', 'sektor'] },
  { key: 'Nomor Kwitansi', label: 'Nomor Kwitansi', data_type: 'text', aliases: ['nomor kwitansi', 'no kwitansi', 'no. kwitansi', 'kwitansi'] },
  { key: 'Tanggal Kwitansi', label: 'Tanggal Kwitansi', data_type: 'date', aliases: ['tanggal kwitansi', 'tgl kwitansi', 'tgl. kwitansi'] },
  { key: 'Jenis Permohonan', label: 'Jenis Permohonan', data_type: 'text', aliases: ['jenis permohonan', 'permohonan', 'layanan'] },
  { key: 'Nama Wajib Bayar', label: 'Nama Wajib Bayar', data_type: 'text', aliases: ['nama wajib bayar', 'wajib bayar', 'pemohon', 'pengguna jasa'] },
  { key: 'Tipe Bayar', label: 'Tipe Bayar', data_type: 'text', aliases: ['tipe bayar', 'metode bayar', 'jenis bayar'] },
  { key: 'Total PNBP', label: 'Total PNBP', data_type: 'currency', aliases: ['total pnbp', 'nilai pnbp', 'jumlah pnbp', 'pnbp', 'total'] },
  { key: 'Kode Billing', label: 'Kode Billing', data_type: 'text', aliases: ['kode billing', 'billing', 'no billing'] },
  { key: 'NTPN', label: 'NTPN', data_type: 'text', aliases: ['ntpn'] },
  { key: 'NTB', label: 'NTB', data_type: 'text', aliases: ['ntb'] },
  { key: 'Tanggal Billing', label: 'Tanggal Billing', data_type: 'date', aliases: ['tanggal billing', 'tgl billing', 'tgl. billing'] },
  { key: 'Tanggal Setor', label: 'Tanggal Setor', data_type: 'date', aliases: ['tanggal setor', 'tgl setor', 'tgl. setor'] },
  { key: 'Bank', label: 'Bank', data_type: 'text', aliases: ['bank', 'bank persepsi'] },
];

export const PNBP_X_DIMENSIONS = [
  { key: 'Karantina', label: 'Karantina (Hewan / Ikan / Tumbuhan)' },
  { key: 'Satpel', label: 'Satpel' },
  { key: 'Bulan', label: 'Bulan (Dari Tanggal Kwitansi)' },
  { key: 'Jenis Permohonan', label: 'Jenis Permohonan' },
  { key: 'Nama Wajib Bayar', label: 'Nama Wajib Bayar' },
  { key: 'Tipe Bayar', label: 'Tipe Bayar' },
  { key: 'Bank', label: 'Bank' },
  { key: 'UPT', label: 'UPT' },
  { key: 'Tanggal Kwitansi', label: 'Tanggal Kwitansi' },
  { key: 'Tanggal Billing', label: 'Tanggal Billing' },
  { key: 'Tanggal Setor', label: 'Tanggal Setor' },
];

export const PNBP_Y_METRICS = [
  { key: 'Total PNBP', label: 'Total PNBP (Rp)', type: 'currency' },
  { key: 'Frekuensi Kwitansi', label: 'Frekuensi Kwitansi (Nomor Kwitansi - Unique)', type: 'count' },
  { key: 'Frekuensi Billing', label: 'Frekuensi Kode Billing (Unique)', type: 'count' },
  { key: 'Jumlah Baris', label: 'Jumlah Transaksi (Baris)', type: 'count' },
];

export const PNBP_AGGREGATE_METRICS = [
  { id: 'total_pnbp', label: 'Total Nilai PNBP (Rp)', desc: 'Penjumlahan nilai Total PNBP dalam Rupiah' },
  { id: 'pnbp_percent', label: 'Kontribusi PNBP (%)', desc: 'Persentase kontribusi terhadap total PNBP keseluruhan' },
  { id: 'kwitansi_count', label: 'Frekuensi Kwitansi (Unique)', desc: 'Jumlah Nomor Kwitansi unik yang diterbitkan' },
  { id: 'billing_count', label: 'Frekuensi Kode Billing (Unique)', desc: 'Jumlah Kode Billing unik' },
  { id: 'avg_pnbp', label: 'Rata-rata PNBP / Kwitansi (Rp)', desc: 'Rata-rata nilai PNBP per kwitansi unik' },
  { id: 'rows', label: 'Jumlah Transaksi (Baris)', desc: 'Total baris transaksi pada master data PNBP' },
];

const ID_MONTH_MAP = {
  jan: 1, januari: 1, january: 1,
  feb: 2, februari: 2, february: 2,
  mar: 3, maret: 3, march: 3,
  apr: 4, april: 4,
  mei: 5, may: 5,
  jun: 6, juni: 6, june: 6,
  jul: 7, juli: 7, july: 7,
  agu: 8, ags: 8, agustus: 8, aug: 8, august: 8,
  sep: 9, sept: 9, september: 9,
  okt: 10, oktober: 10, oct: 10, october: 10,
  nov: 11, november: 11,
  des: 12, desember: 12, dec: 12, december: 12,
};

/**
 * Parse currency value (Rp / Indonesian / US formats) safely into a number.
 */
export function parsePnbpAmount(val) {
  if (val === null || val === undefined || val === '') return 0;
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;

  let str = String(val).trim();
  if (!str || str === '-') return 0;

  // Strip Rp currency text & spaces
  str = str.replace(/rp\.?/gi, '').replace(/\s+/g, '');

  const hasDot = str.includes('.');
  const hasComma = str.includes(',');

  if (hasDot && hasComma) {
    const lastDot = str.lastIndexOf('.');
    const lastComma = str.lastIndexOf(',');
    if (lastComma > lastDot) {
      // Indonesian style: 1.250.000,50
      str = str.replace(/\./g, '').replace(',', '.');
    } else {
      // US style: 1,250,000.50
      str = str.replace(/,/g, '');
    }
  } else if (hasDot) {
    const parts = str.split('.');
    if (parts.length > 2 || (parts.length === 2 && parts[1].length === 3)) {
      // Thousand separator dots: 150.000 or 1.250.000
      str = str.replace(/\./g, '');
    }
  } else if (hasComma) {
    const parts = str.split(',');
    if (parts.length > 2 || (parts.length === 2 && parts[1].length === 3)) {
      // Thousand separator commas: 150,000
      str = str.replace(/,/g, '');
    } else {
      // Decimal comma: 150,50
      str = str.replace(',', '.');
    }
  }

  const parsed = parseFloat(str.replace(/[^0-9.-]/g, ''));
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Parse Excel serial number, ISO date, DD/MM/YYYY, or text date into { ymd, year, month }.
 */
export function parsePnbpDate(val) {
  if (val === null || val === undefined || val === '') return null;

  if (val instanceof Date && !isNaN(val.getTime())) {
    const y = val.getFullYear();
    const m = val.getMonth() + 1;
    const d = val.getDate();
    return {
      ymd: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
      year: y,
      month: m,
    };
  }

  // Excel numeric date serial (approx 1954 to 2119)
  if (typeof val === 'number' && val > 20000 && val < 80000) {
    const utcDays = Math.floor(val - 25569);
    const utcMs = utcDays * 86400 * 1000;
    const d = new Date(utcMs);
    if (!isNaN(d.getTime())) {
      const yr = d.getUTCFullYear();
      const mo = d.getUTCMonth() + 1;
      const dy = d.getUTCDate();
      return {
        ymd: `${yr}-${String(mo).padStart(2, '0')}-${String(dy).padStart(2, '0')}`,
        year: yr,
        month: mo,
      };
    }
  }

  const raw = String(val).trim();
  if (!raw || raw === '-') return null;

  // Numeric string Excel serial
  if (/^\d{5}(\.\d+)?$/.test(raw)) {
    return parsePnbpDate(Number(raw));
  }

  // ISO YYYY-MM-DD or YYYY/MM/DD (with optional time)
  const isoMatch = raw.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (isoMatch) {
    const y = Number(isoMatch[1]);
    const m = Number(isoMatch[2]);
    const d = Number(isoMatch[3]);
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return {
        ymd: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        year: y,
        month: m,
      };
    }
  }

  // DD/MM/YYYY or DD-MM-YYYY (with optional time)
  const dmyMatch = raw.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
  if (dmyMatch) {
    const p1 = Number(dmyMatch[1]);
    const p2 = Number(dmyMatch[2]);
    const y = Number(dmyMatch[3]);
    // Assume DD/MM/YYYY unless second segment > 12 (MM/DD/YYYY)
    const d = p2 > 12 ? p2 : p1;
    const m = p2 > 12 ? p1 : p2;
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return {
        ymd: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        year: y,
        month: m,
      };
    }
  }

  // DD MMM YYYY (Indonesian or English)
  const textMatch = raw.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
  if (textMatch) {
    const d = Number(textMatch[1]);
    const moName = textMatch[2].toLowerCase();
    const y = Number(textMatch[3]);
    const m = ID_MONTH_MAP[moName];
    if (m && d >= 1 && d <= 31) {
      return {
        ymd: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        year: y,
        month: m,
      };
    }
  }

  return null;
}

/**
 * Resolves Karantina sector from PNBP row ('hewan' | 'ikan' | 'tumbuhan' | 'lainnya')
 */
export function resolvePnbpSector(rowOrVal) {
  const raw =
    typeof rowOrVal === 'string'
      ? rowOrVal
      : (rowOrVal?.Karantina ?? rowOrVal?.karantina ?? rowOrVal?._commodity_type ?? '');
  const lower = String(raw || '').trim().toLowerCase();
  if (!lower) return 'lainnya';
  if (lower.includes('hewan') || lower === 'kh') return 'hewan';
  if (lower.includes('ikan') || lower === 'ki') return 'ikan';
  if (lower.includes('tumbuhan') || lower === 'kt') return 'tumbuhan';
  return 'lainnya';
}

export function formatPnbpSectorLabel(sector) {
  if (sector === 'hewan') return 'Hewan';
  if (sector === 'ikan') return 'Ikan';
  if (sector === 'tumbuhan') return 'Tumbuhan';
  return 'Lainnya';
}

/**
 * Build header map from raw Excel headers to canonical 16 PNBP headers.
 */
export function mapPnbpHeaders(rawHeaders = []) {
  const mapping = new Map();
  const matchedCanonical = new Set();

  rawHeaders.forEach((rawHeader) => {
    const clean = String(rawHeader || '').trim();
    const lower = clean.toLowerCase().replace(/\s+/g, ' ');
    const alphaNum = lower.replace(/[^a-z0-9]/g, '');

    const found = PNBP_COLUMN_META.find((meta) => {
      if (meta.key.toLowerCase() === lower) return true;
      return meta.aliases.some((a) => a === lower || a.replace(/[^a-z0-9]/g, '') === alphaNum);
    });

    if (found) {
      mapping.set(rawHeader, found.key);
      matchedCanonical.add(found.key);
    } else if (clean) {
      mapping.set(rawHeader, clean);
    }
  });

  return { mapping, matchedCanonical };
}

/**
 * Normalize parsed PNBP Excel rows into canonical 16-column objects.
 */
export function normalizePnbpExcelRows(headers = [], rows = []) {
  const { mapping } = mapPnbpHeaders(headers);

  return (rows || []).map((rawRow) => {
    const out = {};
    Object.keys(rawRow || {}).forEach((origKey) => {
      const targetKey = mapping.get(origKey) || origKey;
      let val = rawRow[origKey];

      if (targetKey === 'Total PNBP') {
        val = parsePnbpAmount(val);
      } else if (
        targetKey === 'Tanggal Kwitansi' ||
        targetKey === 'Tanggal Billing' ||
        targetKey === 'Tanggal Setor'
      ) {
        const parsedDate = parsePnbpDate(val);
        val = parsedDate ? parsedDate.ymd : (val !== undefined && val !== null ? String(val).trim() : '');
      } else {
        val = val !== undefined && val !== null ? String(val).trim() : '';
      }

      if (out[targetKey] === undefined || out[targetKey] === '') {
        out[targetKey] = val;
      }
    });

    // Ensure all 16 canonical fields exist
    PNBP_MASTER_HEADERS.forEach((h) => {
      if (out[h] === undefined) {
        out[h] = h === 'Total PNBP' ? 0 : '';
      }
    });

    const dateInfo = parsePnbpDate(out['Tanggal Kwitansi']) || parsePnbpDate(out['Tanggal Setor']) || parsePnbpDate(out['Tanggal Billing']);
    if (dateInfo && !out.Bulan) {
      out.Bulan = getMonthName(dateInfo.month);
    }

    return out;
  });
}

/**
 * Validate uploaded PNBP Excel against the 16 expected Master Data PNBP headers.
 */
export function validatePnbpExcelData(headers = [], rows = []) {
  const warnings = [];
  const errors = [];

  if (!rows || rows.length === 0) {
    errors.push('File Excel PNBP tidak memiliki baris data.');
    return { isValid: false, warnings, errors, matchedHeaders: [], missingHeaders: PNBP_MASTER_HEADERS, previewStats: null };
  }

  const { matchedCanonical } = mapPnbpHeaders(headers);
  const matchedHeaders = PNBP_MASTER_HEADERS.filter((h) => matchedCanonical.has(h));
  const missingHeaders = PNBP_MASTER_HEADERS.filter((h) => !matchedCanonical.has(h));

  if (!matchedCanonical.has('Total PNBP')) {
    errors.push('Kolom wajib "Total PNBP" tidak ditemukan pada header Excel.');
  }
  if (!matchedCanonical.has('Karantina')) {
    errors.push('Kolom wajib "Karantina" (Hewan/Ikan/Tumbuhan) tidak ditemukan pada header Excel.');
  }

  if (missingHeaders.length > 0) {
    warnings.push(
      `${missingHeaders.length} kolom standar PNBP tidak ditemukan: ${missingHeaders.join(', ')}`
    );
  }

  const normalized = normalizePnbpExcelRows(headers, rows);
  let totalAll = 0;
  let totalHewan = 0;
  let totalIkan = 0;
  let totalTumbuhan = 0;

  normalized.forEach((r) => {
    const amt = parsePnbpAmount(r['Total PNBP']);
    const sec = resolvePnbpSector(r.Karantina);
    totalAll += amt;
    if (sec === 'hewan') totalHewan += amt;
    else if (sec === 'ikan') totalIkan += amt;
    else if (sec === 'tumbuhan') totalTumbuhan += amt;
  });

  return {
    isValid: errors.length === 0,
    warnings,
    errors,
    matchedHeaders,
    missingHeaders,
    normalizedRows: normalized,
    previewStats: {
      rowCount: normalized.length,
      totalAll,
      totalHewan,
      totalIkan,
      totalTumbuhan,
    },
  };
}
