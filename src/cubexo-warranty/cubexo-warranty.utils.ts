import { randomBytes } from 'node:crypto';
import {
  CUBEXO_SERIAL_PATTERN,
  type CubexoRegistrationStatus,
  type CubexoWarrantyDisplayStatus,
} from './cubexo-warranty.constants';

const DAY_MS = 24 * 60 * 60 * 1000;

/** `01XXXXXXXXX` — the same canonical form the guest checkout uses. */
export const normalizeCubexoPhone = (raw: string): string | null => {
  const compact = raw.replace(/[\s-]/g, '');
  if (!/^(?:\+?88)?01[3-9]\d{8}$/.test(compact)) {
    return null;
  }
  return compact.replace(/^\+?88/, '');
};

export const normalizeSerialNumber = (raw: string): string => raw.trim().toUpperCase();

export const isValidSerialNumber = (raw: string): boolean =>
  CUBEXO_SERIAL_PATTERN.test(normalizeSerialNumber(raw));

export const normalizeRegistrationReference = (raw: string): string => raw.trim().toUpperCase();

export const purchaseDateFromInput = (raw: string): Date | null => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) {
    return null;
  }
  const date = new Date(`${raw.trim()}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const isPurchaseDateAllowed = (date: Date, now: Date = new Date()): boolean => {
  const t = date.getTime();
  return t <= now.getTime() + DAY_MS && t >= now.getTime() - 3650 * DAY_MS;
};

/** Start of the purchase day in UTC. */
export const warrantyStartFromPurchaseDate = (purchaseDate: Date): Date =>
  new Date(Date.UTC(purchaseDate.getUTCFullYear(), purchaseDate.getUTCMonth(), purchaseDate.getUTCDate()));

/**
 * Calendar-month expiry, clipped to the last day of the target month and
 * inclusive through the expiry date (23:59:59.999 UTC).
 */
export const addWarrantyMonths = (startDate: Date, months: number): Date => {
  const year = startDate.getUTCFullYear();
  const month = startDate.getUTCMonth();
  const day = startDate.getUTCDate();
  const targetIndex = month + months;
  const targetYear = year + Math.floor(targetIndex / 12);
  const targetMonth = ((targetIndex % 12) + 12) % 12;
  const lastDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  return new Date(Date.UTC(targetYear, targetMonth, Math.min(day, lastDay), 23, 59, 59, 999));
};

export const computeWarrantyDisplayStatus = (
  registrationStatus: CubexoRegistrationStatus,
  warrantyExpirationDate: Date,
  now: Date = new Date()
): CubexoWarrantyDisplayStatus => {
  if (registrationStatus === 'Revoked') return 'Revoked';
  if (registrationStatus === 'Pending Verification') return 'Pending Verification';
  if (registrationStatus === 'Under Review') return 'Under Review';
  if (registrationStatus === 'Expired') return 'Expired';
  return warrantyExpirationDate.getTime() < now.getTime() ? 'Expired' : 'Active';
};

export const maskSerialNumber = (serialNumber: string): string => {
  const serial = normalizeSerialNumber(serialNumber);
  if (serial.length <= 4) {
    return `${serial.slice(0, 1)}${'*'.repeat(Math.max(0, serial.length - 1))}`;
  }
  const edge = Math.max(2, Math.min(4, Math.floor(serial.length / 5)));
  const masked = Math.max(4, serial.length - edge * 2);
  return `${serial.slice(0, edge)}${'*'.repeat(masked)}${serial.slice(-edge)}`;
};

export const generateRegistrationReference = (now: Date = new Date()): string => {
  const date = `${now.getUTCFullYear()}${String(now.getUTCMonth() + 1).padStart(2, '0')}${String(
    now.getUTCDate()
  ).padStart(2, '0')}`;
  const random = randomBytes(3).toString('hex').toUpperCase();
  return `CBX-${date}-${random}`;
};

export const escapeRegex = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const cleanCsvCell = (value: string): string =>
  value
    .trim()
    .replace(/^"+|"+$/g, '')
    .replace(/""/g, '"')
    .trim();

export interface ParsedSerialCsv {
  serials: string[];
  duplicateRows: number;
  invalidRows: number;
  totalRows: number;
}

/** First column of each row; optional header (`serialNumber`, `serial`, etc.) is skipped. */
export const parseSerialCsv = (rawCsv: string): ParsedSerialCsv => {
  const lines = rawCsv
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length === 0) {
    return { serials: [], duplicateRows: 0, invalidRows: 0, totalRows: 0 };
  }

  let start = 0;
  const firstCell = cleanCsvCell(lines[0].split(',')[0] ?? '');
  if (/^(serial(\s*number|\s*no\.?)?|serial_number|serialno|s\/n)$/i.test(firstCell)) {
    start = 1;
  }

  const seen = new Set<string>();
  const serials: string[] = [];
  let duplicateRows = 0;
  let invalidRows = 0;

  for (const line of lines.slice(start)) {
    const cell = cleanCsvCell(line.split(',')[0] ?? '');
    const normalized = normalizeSerialNumber(cell);
    if (!CUBEXO_SERIAL_PATTERN.test(normalized)) {
      invalidRows += 1;
      continue;
    }
    if (seen.has(normalized)) {
      duplicateRows += 1;
      continue;
    }
    seen.add(normalized);
    serials.push(normalized);
  }

  return { serials, duplicateRows, invalidRows, totalRows: lines.length - start };
};

export const csvEscape = (value: unknown): string => {
  if (value === null || value === undefined) return '';
  const raw =
    value instanceof Date
      ? Number.isNaN(value.getTime())
        ? ''
        : value.toISOString()
      : String(value);
  // Neutralise spreadsheet formula injection before quoting.
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export const toCsv = (headers: string[], rows: unknown[][]): string =>
  [headers, ...rows].map((row) => row.map(csvEscape).join(',')).join('\r\n');
