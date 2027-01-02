/** Shared enums and limits for the CUBEXO HITECH warranty system. */

export const CUBEXO_DEFAULT_WARRANTY_MONTHS = 12;
export const CUBEXO_MIN_WARRANTY_MONTHS = 1;
export const CUBEXO_MAX_WARRANTY_MONTHS = 120;

export const CUBEXO_SERIAL_STATUSES = ['Available', 'Registered', 'Suspended', 'Invalid'] as const;
export type CubexoSerialStatus = (typeof CUBEXO_SERIAL_STATUSES)[number];

export const CUBEXO_REGISTRATION_STATUSES = [
  'Active',
  'Expired',
  'Pending Verification',
  'Under Review',
  'Revoked',
] as const;
export type CubexoRegistrationStatus = (typeof CUBEXO_REGISTRATION_STATUSES)[number];

export const CUBEXO_WARRANTY_DISPLAY_STATUSES = [
  'Active',
  'Expired',
  'Not Registered',
  'Pending Verification',
  'Under Review',
  'Revoked',
] as const;
export type CubexoWarrantyDisplayStatus = (typeof CUBEXO_WARRANTY_DISPLAY_STATUSES)[number];

/** Uppercase alphanumeric serial with common separators, 3-60 characters. */
export const CUBEXO_SERIAL_PATTERN = /^[A-Z0-9][A-Z0-9._/-]{2,59}$/;

export const CUBEXO_MAX_SERIAL_IMPORT_ROWS = 5000;
export const CUBEXO_INVOICE_MAX_BYTES = 5 * 1024 * 1024;
export const CUBEXO_INVOICE_MIME_TYPES = ['application/pdf', 'image/jpeg', 'image/png'] as const;
export type CubexoInvoiceMimeType = (typeof CUBEXO_INVOICE_MIME_TYPES)[number];
