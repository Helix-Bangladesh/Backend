import mongoose from 'mongoose';
import type { CubexoInvoiceFileMeta } from './cubexo-warranty-registration.model';
import type { CubexoInvoiceMimeType } from './cubexo-warranty.constants';
import type { Readable } from 'node:stream';

const BUCKET_NAME = 'cubexo_warranty_invoices';

const getBucket = (): mongoose.mongo.GridFSBucket => {
  const db = mongoose.connection.db;
  if (!db) {
    throw new Error('Database connection is not ready');
  }
  return new mongoose.mongo.GridFSBucket(db, { bucketName: BUCKET_NAME });
};

/** Detect the file type from bytes — never trust the multipart Content-Type. */
export const detectInvoiceMimeType = (buffer: Buffer): CubexoInvoiceMimeType | null => {
  if (buffer.length >= 5 && buffer.subarray(0, 5).toString('ascii') === '%PDF-') {
    return 'application/pdf';
  }
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }
  return null;
};

export const sanitizeInvoiceFileName = (name: string): string => {
  const cleaned = name
    .replace(/[/\\]/g, '_')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim()
    .slice(0, 180);
  return cleaned || 'purchase-receipt';
};

/**
 * Invoices live in a private MongoDB GridFS bucket, not in a public folder or
 * public CDN. The only read path is the admin-guarded download endpoint.
 */
export const saveInvoiceToPrivateStorage = async (
  buffer: Buffer,
  meta: CubexoInvoiceFileMeta
): Promise<mongoose.Types.ObjectId> => {
  const bucket = getBucket();
  const fileId = new mongoose.Types.ObjectId();
  await new Promise<void>((resolve, reject) => {
    const upload = bucket.openUploadStreamWithId(fileId, meta.originalName, {
      metadata: {
        purpose: 'cubexo-warranty-invoice',
        mimeType: meta.mimeType,
        size: meta.size,
      },
    });
    upload.once('error', reject);
    upload.once('finish', () => resolve());
    upload.end(buffer);
  });
  return fileId;
};

export const deleteInvoiceFromPrivateStorage = async (
  fileId: mongoose.Types.ObjectId | string
): Promise<void> => {
  try {
    await getBucket().delete(new mongoose.Types.ObjectId(fileId));
  } catch {
    // Cleanup is best-effort; never mask the original failure.
  }
};

export const openInvoiceDownloadStream = (fileId: mongoose.Types.ObjectId): Readable => {
  const bucket = getBucket();
  return bucket.openDownloadStream(new mongoose.Types.ObjectId(fileId));
};
