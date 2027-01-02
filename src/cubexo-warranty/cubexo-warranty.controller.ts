import { Request, Response } from 'express';
import { recordActivity } from '../activity-log/activity-log.service';
import type { AuthenticatedAdminRequest } from '../middleware/auth.middleware';
import { readUploadedFile } from '../middleware/upload-validator.middleware';
import { openInvoiceDownloadStream } from './cubexo-invoice.storage';
import {
  checkCubexoWarranty,
  createCubexoProduct,
  createCubexoSerial,
  CubexoError,
  exportCubexoRegistrationsCsv,
  getCubexoRegistration,
  getCubexoRegistrationInvoiceMeta,
  getCubexoWarrantyOverview,
  importCubexoSerials,
  listCubexoProducts,
  listCubexoRegistrations,
  listCubexoSerials,
  listPublicCubexoProducts,
  registerCubexoWarranty,
  updateCubexoProduct,
  updateCubexoRegistration,
  updateCubexoRegistrationStatus,
  updateCubexoSerialStatus,
} from './cubexo-warranty.service';
import {
  cubexoCreateProductSchema,
  cubexoCreateSerialSchema,
  cubexoImportSerialsSchema,
  cubexoUpdateProductSchema,
  cubexoUpdateRegistrationSchema,
  cubexoUpdateRegistrationStatusSchema,
  cubexoUpdateSerialStatusSchema,
  type CubexoCheckWarrantyInput,
  type CubexoPublicRegistrationInput,
  type CubexoRegistrationListQuery,
} from './cubexo-warranty.schemas';

const routeId = (req: Request): string => String(req.params.id);

const sendError = (res: Response, error: unknown, fallback: string, scope: string): void => {
  if (error instanceof CubexoError) {
    res.status(error.statusCode).json({
      success: false,
      code: error.code,
      message: error.message,
    });
    return;
  }
  console.error(`[cubexo-warranty] ${scope}:`, error);
  res.status(500).json({ success: false, message: fallback });
};

/* ── Public ────────────────────────────────────────────────────────────── */

export const publicListProducts = async (_req: Request, res: Response): Promise<void> => {
  try {
    const products = await listPublicCubexoProducts();
    res.status(200).json({ success: true, products });
  } catch (error) {
    sendError(res, error, 'Unable to load products', 'list public products');
  }
};

export const publicRegisterWarranty = async (req: Request, res: Response): Promise<void> => {
  try {
    const input = req.body as CubexoPublicRegistrationInput;
    const registration = await registerCubexoWarranty(input, readUploadedFile(req));
    res.status(201).json({ success: true, registration });
  } catch (error) {
    sendError(res, error, 'Unable to complete warranty registration', 'register warranty');
  }
};

export const publicCheckWarranty = async (req: Request, res: Response): Promise<void> => {
  try {
    const input = req.body as CubexoCheckWarrantyInput;
    const result = await checkCubexoWarranty(input);
    res.status(200).json({ success: true, result });
  } catch (error) {
    sendError(res, error, 'Unable to check warranty status', 'check warranty');
  }
};

/* ── Admin overview & registrations ───────────────────────────────────── */

export const adminOverview = async (_req: Request, res: Response): Promise<void> => {
  try {
    const overview = await getCubexoWarrantyOverview();
    res.status(200).json({ success: true, overview });
  } catch (error) {
    sendError(res, error, 'Unable to load warranty overview', 'admin overview');
  }
};

export const adminListRegistrations = async (req: Request, res: Response): Promise<void> => {
  try {
    const query = req.query as unknown as CubexoRegistrationListQuery;
    const result = await listCubexoRegistrations(query);
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    sendError(res, error, 'Unable to load warranty registrations', 'list registrations');
  }
};

export const adminGetRegistration = async (req: Request, res: Response): Promise<void> => {
  try {
    const registration = await getCubexoRegistration(routeId(req));
    res.status(200).json({ success: true, registration });
  } catch (error) {
    sendError(res, error, 'Unable to load warranty registration', 'get registration');
  }
};

export const adminUpdateRegistration = async (
  req: AuthenticatedAdminRequest,
  res: Response
): Promise<void> => {
  try {
    const payload = req.body as ReturnType<typeof cubexoUpdateRegistrationSchema.parse>;
    const result = await updateCubexoRegistration(routeId(req), payload);
    await recordActivity(req, {
      action: 'UPDATE',
      entityType: 'CUBEXO_WARRANTY_REGISTRATION',
      entityId: result.registration.id,
      entityName: `${result.registration.registrationReference} · ${result.registration.customerName}`,
      description: `Updated CUBEXO warranty registration ${result.registration.registrationReference}`,
      before: result.before,
      after: result.after,
    });
    res.status(200).json({ success: true, registration: result.registration });
  } catch (error) {
    sendError(res, error, 'Unable to update warranty registration', 'update registration');
  }
};

export const adminUpdateRegistrationStatus = async (
  req: AuthenticatedAdminRequest,
  res: Response
): Promise<void> => {
  try {
    const payload = req.body as ReturnType<typeof cubexoUpdateRegistrationStatusSchema.parse>;
    const result = await updateCubexoRegistrationStatus(
      routeId(req),
      payload,
      req.admin?.id
    );
    await recordActivity(req, {
      action: 'STATUS_CHANGE',
      entityType: 'CUBEXO_WARRANTY_REGISTRATION',
      entityId: result.registration.id,
      entityName: `${result.registration.registrationReference} · ${result.registration.customerName}`,
      description: `Changed CUBEXO warranty registration ${result.registration.registrationReference} from ${result.before.registrationStatus} to ${result.after.registrationStatus}`,
      before: result.before,
      after: result.after,
    });
    res.status(200).json({ success: true, registration: result.registration });
  } catch (error) {
    sendError(res, error, 'Unable to update warranty status', 'update registration status');
  }
};

export const adminDownloadInvoice = async (req: Request, res: Response): Promise<void> => {
  try {
    const { fileId, meta, registrationReference } = await getCubexoRegistrationInvoiceMeta(
      routeId(req)
    );
    const stream = openInvoiceDownloadStream(fileId);
    res.setHeader('Content-Type', meta.mimeType);
    res.setHeader('Content-Length', String(meta.size));
    res.setHeader('Content-Disposition', `inline; filename="${meta.originalName.replace(/"/g, '')}"`);
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Registration-Reference', registrationReference);
    stream.on('error', (error) => {
      console.error('[cubexo-warranty] Invoice stream failed:', error);
      if (!res.headersSent) {
        res.status(500).json({ success: false, message: 'Unable to read the receipt' });
      } else {
        res.end();
      }
    });
    stream.pipe(res);
  } catch (error) {
    sendError(res, error, 'Unable to download receipt', 'download invoice');
  }
};

export const adminExportRegistrations = async (req: Request, res: Response): Promise<void> => {
  try {
    const query = req.query as unknown as Partial<CubexoRegistrationListQuery>;
    const csv = await exportCubexoRegistrationsCsv(query);
    const filename = `cubexo-warranty-registrations-${new Date().toISOString().slice(0, 10)}.csv`;
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Cache-Control', 'private, no-store');
    res.status(200).send(`\uFEFF${csv}`);
  } catch (error) {
    sendError(res, error, 'Unable to export registrations', 'export registrations');
  }
};

/* ── Admin products ───────────────────────────────────────────────────── */

export const adminListProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    const query = req.query as unknown as {
      search?: string;
      status: 'all' | 'active' | 'inactive';
      page: number;
      limit: number;
    };
    const result = await listCubexoProducts(query);
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    sendError(res, error, 'Unable to load products', 'list products');
  }
};

export const adminCreateProduct = async (
  req: AuthenticatedAdminRequest,
  res: Response
): Promise<void> => {
  try {
    const payload = req.body as ReturnType<typeof cubexoCreateProductSchema.parse>;
    const product = await createCubexoProduct(payload);
    await recordActivity(req, {
      action: 'CREATE',
      entityType: 'CUBEXO_PRODUCT',
      entityId: product.id,
      entityName: product.productName,
      description: `Created CUBEXO warranty product ${product.productName}`,
      after: product,
    });
    res.status(201).json({ success: true, product });
  } catch (error) {
    sendError(res, error, 'Unable to create product', 'create product');
  }
};

export const adminUpdateProduct = async (
  req: AuthenticatedAdminRequest,
  res: Response
): Promise<void> => {
  try {
    const payload = req.body as ReturnType<typeof cubexoUpdateProductSchema.parse>;
    const result = await updateCubexoProduct(routeId(req), payload);
    await recordActivity(req, {
      action: result.after.isActive === false && result.before.isActive ? 'STATUS_CHANGE' : 'UPDATE',
      entityType: 'CUBEXO_PRODUCT',
      entityId: result.product.id,
      entityName: result.product.productName,
      description: `Updated CUBEXO warranty product ${result.product.productName}`,
      before: result.before,
      after: result.after,
    });
    res.status(200).json({ success: true, product: result.product });
  } catch (error) {
    sendError(res, error, 'Unable to update product', 'update product');
  }
};

/* ── Admin authorized serials ─────────────────────────────────────────── */

export const adminListSerials = async (req: Request, res: Response): Promise<void> => {
  try {
    const query = req.query as unknown as {
      search?: string;
      productId?: string;
      status: 'all' | 'Available' | 'Registered' | 'Suspended' | 'Invalid';
      page: number;
      limit: number;
    };
    const result = await listCubexoSerials(query);
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    sendError(res, error, 'Unable to load serial numbers', 'list serials');
  }
};

export const adminCreateSerial = async (
  req: AuthenticatedAdminRequest,
  res: Response
): Promise<void> => {
  try {
    const payload = req.body as ReturnType<typeof cubexoCreateSerialSchema.parse>;
    const serial = await createCubexoSerial(payload);
    await recordActivity(req, {
      action: 'CREATE',
      entityType: 'CUBEXO_SERIAL',
      entityId: serial.id,
      entityName: serial.serialNumber,
      description: `Added authorized serial ${serial.serialNumber} for ${serial.productName}`,
      after: serial,
    });
    res.status(201).json({ success: true, serial });
  } catch (error) {
    sendError(res, error, 'Unable to add serial number', 'create serial');
  }
};

export const adminUpdateSerialStatus = async (
  req: AuthenticatedAdminRequest,
  res: Response
): Promise<void> => {
  try {
    const payload = req.body as ReturnType<typeof cubexoUpdateSerialStatusSchema.parse>;
    const result = await updateCubexoSerialStatus(routeId(req), payload);
    await recordActivity(req, {
      action: 'STATUS_CHANGE',
      entityType: 'CUBEXO_SERIAL',
      entityId: result.serial.id,
      entityName: result.serial.serialNumber,
      description: `Changed authorized serial ${result.serial.serialNumber} from ${result.before.status} to ${result.after.status}`,
      before: result.before,
      after: result.after,
    });
    res.status(200).json({ success: true, serial: result.serial });
  } catch (error) {
    sendError(res, error, 'Unable to update serial status', 'update serial status');
  }
};

export const adminImportSerials = async (
  req: AuthenticatedAdminRequest,
  res: Response
): Promise<void> => {
  try {
    const payload = req.body as ReturnType<typeof cubexoImportSerialsSchema.parse>;
    const result = await importCubexoSerials(payload);
    await recordActivity(req, {
      action: 'CREATE',
      entityType: 'CUBEXO_SERIAL',
      entityName: `CSV import (${result.inserted} added)`,
      description: `Imported authorized serial numbers from CSV: ${result.inserted} added, ${result.existingDuplicates} duplicates, ${result.invalidRows} invalid, ${result.prefixMismatches} prefix mismatches`,
      after: result,
    });
    res.status(200).json({ success: true, result });
  } catch (error) {
    sendError(res, error, 'Unable to import serial numbers', 'import serials');
  }
};
