import mongoose from 'mongoose';
import { buildPaginatedResult, getSkip } from '../utils/pagination';
import {
  CUBEXO_DEFAULT_WARRANTY_MONTHS,
  CUBEXO_INVOICE_MAX_BYTES,
  type CubexoRegistrationStatus,
  type CubexoSerialStatus,
  type CubexoWarrantyDisplayStatus,
} from './cubexo-warranty.constants';
import {
  deleteInvoiceFromPrivateStorage,
  detectInvoiceMimeType,
  saveInvoiceToPrivateStorage,
  sanitizeInvoiceFileName,
} from './cubexo-invoice.storage';
import { CubexoProduct, type ICubexoProduct } from './cubexo-product.model';
import {
  CubexoWarrantyRegistration,
  type CubexoInvoiceFileMeta,
  type ICubexoWarrantyRegistration,
} from './cubexo-warranty-registration.model';
import { CubexoAuthorizedSerial, type ICubexoAuthorizedSerial } from './cubexo-serial.model';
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
  type CubexoRegistrationStatusUpdate,
} from './cubexo-warranty.schemas';
import type { z } from 'zod';
import {
  addWarrantyMonths,
  computeWarrantyDisplayStatus,
  escapeRegex,
  generateRegistrationReference,
  maskSerialNumber,
  normalizeSerialNumber,
  parseSerialCsv,
  toCsv,
  warrantyStartFromPurchaseDate,
} from './cubexo-warranty.utils';

export class CubexoError extends Error {
  statusCode: number;
  code: string;

  constructor(statusCode: number, code: string, message: string) {
    super(message);
    this.name = 'CubexoError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

type UploadedInvoice = {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
  size: number;
};

type LeanProduct = {
  _id: mongoose.Types.ObjectId;
  productName: string;
  productModel?: string;
  productCategory: string;
  warrantyDurationMonths: number;
  serialNumberPrefix?: string;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
};

type LeanSerial = {
  _id: mongoose.Types.ObjectId;
  serialNumber: string;
  productId: mongoose.Types.ObjectId;
  productName: string;
  productModel?: string;
  status: CubexoSerialStatus;
  createdAt?: Date;
  updatedAt?: Date;
};

type LeanRegistration = {
  _id: mongoose.Types.ObjectId;
  registrationReference: string;
  customerName: string;
  phoneNumber: string;
  email?: string;
  productId: mongoose.Types.ObjectId;
  productName: string;
  productModel?: string;
  serialNumber: string;
  purchaseDate: Date;
  purchaseLocation: string;
  invoiceFileUrl?: string;
  invoiceFileId?: mongoose.Types.ObjectId;
  invoiceFileMeta?: CubexoInvoiceFileMeta;
  warrantyStartDate: Date;
  warrantyExpirationDate: Date;
  warrantyDurationMonths: number;
  registrationStatus: CubexoRegistrationStatus;
  statusReason?: string;
  statusUpdatedAt?: Date;
  statusUpdatedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

const isDuplicateKeyError = (error: unknown): boolean =>
  typeof error === 'object' && error !== null && (error as { code?: number }).code === 11000;

const iso = (value?: Date | null): string | null =>
  value ? new Date(value).toISOString() : null;

const cleanName = (value: string): string => value.trim().replace(/\s+/g, ' ').toLowerCase();

const toPublicProduct = (product: LeanProduct) => ({
  id: product._id.toString(),
  productName: product.productName,
  productModel: product.productModel ?? null,
  productCategory: product.productCategory,
  warrantyDurationMonths:
    product.warrantyDurationMonths || CUBEXO_DEFAULT_WARRANTY_MONTHS,
});

const toAdminProduct = (product: LeanProduct) => ({
  ...toPublicProduct(product),
  serialNumberPrefix: product.serialNumberPrefix ?? null,
  isActive: product.isActive,
  createdAt: iso(product.createdAt),
  updatedAt: iso(product.updatedAt),
});

const toAdminSerial = (serial: LeanSerial) => ({
  id: serial._id.toString(),
  serialNumber: serial.serialNumber,
  productId: serial.productId.toString(),
  productName: serial.productName,
  productModel: serial.productModel ?? null,
  status: serial.status,
  createdAt: iso(serial.createdAt),
  updatedAt: iso(serial.updatedAt),
});

const toAdminRegistration = (registration: LeanRegistration, now = new Date()) => ({
  id: registration._id.toString(),
  registrationReference: registration.registrationReference,
  customerName: registration.customerName,
  phoneNumber: registration.phoneNumber,
  email: registration.email ?? null,
  productId: registration.productId.toString(),
  productName: registration.productName,
  productModel: registration.productModel ?? null,
  serialNumber: registration.serialNumber,
  purchaseDate: iso(registration.purchaseDate),
  purchaseLocation: registration.purchaseLocation,
  invoiceFileUrl: registration.invoiceFileId
    ? `/api/admin/cubexo-warranty/registrations/${registration._id.toString()}/invoice`
    : null,
  invoiceAvailable: Boolean(registration.invoiceFileId),
  invoiceFileMeta: registration.invoiceFileMeta ?? null,
  warrantyStartDate: iso(registration.warrantyStartDate),
  warrantyExpirationDate: iso(registration.warrantyExpirationDate),
  warrantyDurationMonths: registration.warrantyDurationMonths,
  registrationStatus: registration.registrationStatus,
  warrantyStatus: computeWarrantyDisplayStatus(
    registration.registrationStatus,
    new Date(registration.warrantyExpirationDate),
    now
  ),
  statusReason: registration.statusReason ?? null,
  statusUpdatedAt: iso(registration.statusUpdatedAt),
  createdAt: iso(registration.createdAt),
  updatedAt: iso(registration.updatedAt),
});

const registrationAuditSnapshot = (registration: {
  customerName?: string;
  phoneNumber?: string;
  email?: string;
  productName?: string;
  productModel?: string;
  purchaseDate?: Date;
  purchaseLocation?: string;
  warrantyDurationMonths?: number;
  warrantyExpirationDate?: Date;
  registrationStatus?: string;
}) => ({
  customerName: registration.customerName,
  phoneNumber: registration.phoneNumber,
  email: registration.email ?? null,
  productName: registration.productName,
  productModel: registration.productModel ?? null,
  purchaseDate: registration.purchaseDate ? iso(registration.purchaseDate) : null,
  purchaseLocation: registration.purchaseLocation,
  warrantyDurationMonths: registration.warrantyDurationMonths,
  warrantyExpirationDate: registration.warrantyExpirationDate
    ? iso(registration.warrantyExpirationDate)
    : null,
  registrationStatus: registration.registrationStatus,
});

const validateInvoiceFile = (
  file: UploadedInvoice | undefined
): CubexoInvoiceFileMeta | null => {
  if (!file) return null;
  if (!file.buffer || file.buffer.length === 0) {
    throw new CubexoError(400, 'INVALID_INVOICE', 'The uploaded receipt is empty');
  }
  if (file.buffer.length > CUBEXO_INVOICE_MAX_BYTES) {
    throw new CubexoError(413, 'INVOICE_TOO_LARGE', 'Receipt must be 5 MB or smaller');
  }
  const mimeType = detectInvoiceMimeType(file.buffer);
  if (!mimeType) {
    throw new CubexoError(
      400,
      'UNSUPPORTED_INVOICE',
      'Receipt must be a PDF, JPG, JPEG or PNG file'
    );
  }
  return {
    originalName: sanitizeInvoiceFileName(file.originalname),
    mimeType,
    size: file.buffer.length,
  };
};

const releaseSerialClaim = async (serialId: mongoose.Types.ObjectId): Promise<void> => {
  try {
    await CubexoAuthorizedSerial.updateOne(
      { _id: serialId, status: 'Registered' },
      { $set: { status: 'Available' } }
    ).exec();
  } catch (error) {
    console.error('[cubexo-warranty] Failed to release serial claim:', error);
  }
};

/* ── Public operations ─────────────────────────────────────────────────── */

export const listPublicCubexoProducts = async () => {
  const products = await CubexoProduct.find({ isActive: true })
    .sort({ productName: 1, productModel: 1 })
    .select('productName productModel productCategory warrantyDurationMonths')
    .lean<LeanProduct[]>()
    .exec();
  return products.map(toPublicProduct);
};

export const registerCubexoWarranty = async (
  input: CubexoPublicRegistrationInput,
  file?: UploadedInvoice
) => {
  const invoiceMeta = validateInvoiceFile(file);

  const serial = await CubexoAuthorizedSerial.findOne({ serialNumber: input.serialNumber }).exec();
  if (!serial) {
    throw new CubexoError(
      400,
      'SERIAL_NOT_AUTHORIZED',
      'We could not verify this serial number against CUBEXO HITECH authorized inventory.'
    );
  }

  const existingRegistration = await CubexoWarrantyRegistration.exists({
    serialNumber: input.serialNumber,
  });
  if (existingRegistration || serial.status === 'Registered') {
    throw new CubexoError(
      409,
      'SERIAL_ALREADY_REGISTERED',
      'This serial number is already registered for warranty.'
    );
  }
  if (serial.status !== 'Available') {
    throw new CubexoError(
      400,
      'SERIAL_NOT_ELIGIBLE',
      'This serial number is not eligible for warranty registration.'
    );
  }

  const product = await CubexoProduct.findById(serial.productId).exec();
  if (!product || !product.isActive) {
    throw new CubexoError(
      400,
      'PRODUCT_UNAVAILABLE',
      'This product is not currently available for warranty registration.'
    );
  }
  if (input.productId && input.productId !== product._id.toString()) {
    throw new CubexoError(
      400,
      'PRODUCT_SERIAL_MISMATCH',
      'The selected product does not match this serial number.'
    );
  }
  if (cleanName(input.productName) !== cleanName(product.productName)) {
    throw new CubexoError(
      400,
      'PRODUCT_SERIAL_MISMATCH',
      'The selected product does not match this serial number.'
    );
  }
  if (
    input.productModel &&
    product.productModel &&
    cleanName(input.productModel) !== cleanName(product.productModel)
  ) {
    throw new CubexoError(
      400,
      'PRODUCT_SERIAL_MISMATCH',
      'The selected product model does not match this serial number.'
    );
  }

  const duration = product.warrantyDurationMonths || CUBEXO_DEFAULT_WARRANTY_MONTHS;
  const startDate = warrantyStartFromPurchaseDate(input.purchaseDate);
  const expirationDate = addWarrantyMonths(startDate, duration);
  const initialStatus: CubexoRegistrationStatus =
    expirationDate.getTime() < Date.now() ? 'Expired' : 'Active';

  const claimed = await CubexoAuthorizedSerial.findOneAndUpdate(
    { _id: serial._id, status: 'Available' },
    { $set: { status: 'Registered' } },
    { returnDocument: 'after' }
  ).exec();
  if (!claimed) {
    throw new CubexoError(
      409,
      'SERIAL_ALREADY_REGISTERED',
      'This serial number is already registered for warranty.'
    );
  }

  let invoiceFileId: mongoose.Types.ObjectId | undefined;
  try {
    if (file && invoiceMeta) {
      invoiceFileId = await saveInvoiceToPrivateStorage(file.buffer, invoiceMeta);
    }

    const registration = new CubexoWarrantyRegistration({
      registrationReference: generateRegistrationReference(),
      customerName: input.customerName,
      phoneNumber: input.phoneNumber,
      email: input.email,
      productId: product._id,
      productName: product.productName,
      productModel: product.productModel || input.productModel,
      serialNumber: input.serialNumber,
      purchaseDate: input.purchaseDate,
      purchaseLocation: input.purchaseLocation,
      invoiceFileId,
      invoiceFileMeta: invoiceMeta ?? undefined,
      warrantyStartDate: startDate,
      warrantyExpirationDate: expirationDate,
      warrantyDurationMonths: duration,
      registrationStatus: initialStatus,
    });
    if (invoiceFileId) {
      registration.invoiceFileUrl = `/api/admin/cubexo-warranty/registrations/${registration._id.toString()}/invoice`;
    }

    await registration.save();

    return {
      registrationReference: registration.registrationReference,
      customerName: registration.customerName,
      productName: registration.productName,
      productModel: registration.productModel ?? null,
      serialNumber: registration.serialNumber,
      purchaseDate: iso(registration.purchaseDate),
      warrantyStartDate: iso(registration.warrantyStartDate),
      warrantyExpirationDate: iso(registration.warrantyExpirationDate),
      warrantyDurationMonths: registration.warrantyDurationMonths,
      registrationStatus: computeWarrantyDisplayStatus(
        registration.registrationStatus,
        registration.warrantyExpirationDate
      ),
      invoiceAttached: Boolean(invoiceFileId),
    };
  } catch (error) {
    if (invoiceFileId) {
      await deleteInvoiceFromPrivateStorage(invoiceFileId);
    }
    await releaseSerialClaim(serial._id as mongoose.Types.ObjectId);
    if (isDuplicateKeyError(error)) {
      throw new CubexoError(
        409,
        'SERIAL_ALREADY_REGISTERED',
        'This serial number is already registered for warranty.'
      );
    }
    if (error instanceof CubexoError) throw error;
    console.error('[cubexo-warranty] Registration failed:', error);
    throw new CubexoError(
      500,
      'REGISTRATION_FAILED',
      'We could not complete your warranty registration. Please try again.'
    );
  }
};

export const checkCubexoWarranty = async (input: CubexoCheckWarrantyInput) => {
  const filter: mongoose.QueryFilter<ICubexoWarrantyRegistration> = input.serialNumber
    ? { serialNumber: input.serialNumber }
    : { registrationReference: input.registrationReference };

  const registration = await CubexoWarrantyRegistration.findOne(filter).lean<LeanRegistration | null>().exec();

  if (!registration || registration.phoneNumber !== input.phoneNumber) {
    return {
      found: false as const,
      warrantyStatus: 'Not Registered' as CubexoWarrantyDisplayStatus,
    };
  }

  const warrantyStatus = computeWarrantyDisplayStatus(
    registration.registrationStatus,
    new Date(registration.warrantyExpirationDate)
  );

  return {
    found: true as const,
    productName: registration.productName,
    productModel: registration.productModel ?? null,
    maskedSerialNumber: maskSerialNumber(registration.serialNumber),
    purchaseDate: iso(registration.purchaseDate),
    warrantyStartDate: iso(registration.warrantyStartDate),
    warrantyExpirationDate: iso(registration.warrantyExpirationDate),
    warrantyDurationMonths: registration.warrantyDurationMonths,
    warrantyStatus,
  };
};

/* ── Admin overview & registrations ────────────────────────────────────── */

export const getCubexoWarrantyOverview = async () => {
  const now = new Date();
  const activeFilter: mongoose.QueryFilter<ICubexoWarrantyRegistration> = {
    registrationStatus: 'Active',
    warrantyExpirationDate: { $gte: now },
  };
  const expiredFilter: mongoose.QueryFilter<ICubexoWarrantyRegistration> = {
    $or: [
      { registrationStatus: 'Expired' },
      { registrationStatus: 'Active', warrantyExpirationDate: { $lt: now } },
    ],
  };
  const pendingFilter: mongoose.QueryFilter<ICubexoWarrantyRegistration> = {
    registrationStatus: { $in: ['Pending Verification', 'Under Review'] },
  };

  const [
    totalRegistrations,
    activeWarranties,
    expiredWarranties,
    pendingRegistrations,
    productIds,
    recent,
    activeProducts,
    availableSerials,
  ] = await Promise.all([
    CubexoWarrantyRegistration.countDocuments({}).exec(),
    CubexoWarrantyRegistration.countDocuments(activeFilter).exec(),
    CubexoWarrantyRegistration.countDocuments(expiredFilter).exec(),
    CubexoWarrantyRegistration.countDocuments(pendingFilter).exec(),
    CubexoWarrantyRegistration.distinct('productId').exec(),
    CubexoWarrantyRegistration.find({}).sort({ createdAt: -1 }).limit(5).lean<LeanRegistration[]>().exec(),
    CubexoProduct.countDocuments({ isActive: true }).exec(),
    CubexoAuthorizedSerial.countDocuments({ status: 'Available' }).exec(),
  ]);

  return {
    totalRegistrations,
    activeWarranties,
    expiredWarranties,
    pendingRegistrations,
    totalRegisteredProducts: productIds.length,
    activeProducts,
    availableSerials,
    recentRegistrations: recent.map((registration) => toAdminRegistration(registration, now)),
  };
};

const buildRegistrationFilter = (
  query: Partial<CubexoRegistrationListQuery>,
  now = new Date()
): mongoose.QueryFilter<ICubexoWarrantyRegistration> => {
  const and: mongoose.QueryFilter<ICubexoWarrantyRegistration>[] = [];

  if (query.search?.trim()) {
    const rx = new RegExp(escapeRegex(query.search.trim()), 'i');
    and.push({
      $or: [
        { customerName: rx },
        { phoneNumber: rx },
        { serialNumber: rx },
        { registrationReference: rx },
        { productName: rx },
        { productModel: rx },
      ],
    });
  }
  if (query.productId) {
    and.push({ productId: new mongoose.Types.ObjectId(query.productId) });
  }
  if (query.dateFrom) {
    const from = new Date(`${query.dateFrom}T00:00:00.000Z`);
    if (!Number.isNaN(from.getTime())) {
      and.push({ createdAt: { $gte: from } });
    }
  }
  if (query.dateTo) {
    const to = new Date(`${query.dateTo}T23:59:59.999Z`);
    if (!Number.isNaN(to.getTime())) {
      and.push({ createdAt: { $lte: to } });
    }
  }

  const status = query.status ?? 'all';
  if (status === 'Active') {
    and.push({ registrationStatus: 'Active', warrantyExpirationDate: { $gte: now } });
  } else if (status === 'Expired') {
    and.push({
      $or: [
        { registrationStatus: 'Expired' },
        { registrationStatus: 'Active', warrantyExpirationDate: { $lt: now } },
      ],
    });
  } else if (status !== 'all') {
    and.push({ registrationStatus: status });
  }

  return and.length > 0 ? { $and: and } : {};
};

export const listCubexoRegistrations = async (query: CubexoRegistrationListQuery) => {
  const now = new Date();
  const filter = buildRegistrationFilter(query, now);
  const [items, total] = await Promise.all([
    CubexoWarrantyRegistration.find(filter)
      .sort({ createdAt: -1 })
      .skip(getSkip({ page: query.page, limit: query.limit }))
      .limit(query.limit)
      .lean<LeanRegistration[]>()
      .exec(),
    CubexoWarrantyRegistration.countDocuments(filter).exec(),
  ]);

  return buildPaginatedResult(
    items.map((item) => toAdminRegistration(item, now)),
    total,
    { page: query.page, limit: query.limit }
  );
};

export const getCubexoRegistration = async (id: string) => {
  const registration = await CubexoWarrantyRegistration.findById(id)
    .lean<LeanRegistration | null>()
    .exec();
  if (!registration) {
    throw new CubexoError(404, 'REGISTRATION_NOT_FOUND', 'Warranty registration not found');
  }
  return toAdminRegistration(registration);
};

export const getCubexoRegistrationInvoiceMeta = async (id: string) => {
  const registration = await CubexoWarrantyRegistration.findById(id)
    .select('invoiceFileId invoiceFileMeta registrationReference')
    .lean<{
      invoiceFileId?: mongoose.Types.ObjectId;
      invoiceFileMeta?: CubexoInvoiceFileMeta;
      registrationReference: string;
    } | null>()
    .exec();
  if (!registration) {
    throw new CubexoError(404, 'REGISTRATION_NOT_FOUND', 'Warranty registration not found');
  }
  if (!registration.invoiceFileId || !registration.invoiceFileMeta) {
    throw new CubexoError(404, 'INVOICE_NOT_FOUND', 'No receipt was attached to this registration');
  }
  return {
    fileId: registration.invoiceFileId,
    meta: registration.invoiceFileMeta,
    registrationReference: registration.registrationReference,
  };
};

export const updateCubexoRegistration = async (
  id: string,
  payload: z.infer<typeof cubexoUpdateRegistrationSchema>
) => {
  const registration = await CubexoWarrantyRegistration.findById(id).exec();
  if (!registration) {
    throw new CubexoError(404, 'REGISTRATION_NOT_FOUND', 'Warranty registration not found');
  }
  const before = registrationAuditSnapshot(registration);

  if (payload.customerName !== undefined) registration.customerName = payload.customerName;
  if (payload.phoneNumber !== undefined) registration.phoneNumber = payload.phoneNumber;
  if (payload.email !== undefined) registration.email = payload.email || undefined;
  if (payload.purchaseLocation !== undefined) registration.purchaseLocation = payload.purchaseLocation;
  if (payload.productModel !== undefined) registration.productModel = payload.productModel || undefined;

  if (payload.purchaseDate !== undefined) {
    const startDate = warrantyStartFromPurchaseDate(payload.purchaseDate);
    const expirationDate = addWarrantyMonths(startDate, registration.warrantyDurationMonths);
    registration.purchaseDate = payload.purchaseDate;
    registration.warrantyStartDate = startDate;
    registration.warrantyExpirationDate = expirationDate;
    if (registration.registrationStatus === 'Active' || registration.registrationStatus === 'Expired') {
      registration.registrationStatus = expirationDate.getTime() < Date.now() ? 'Expired' : 'Active';
    }
  }

  await registration.save();
  const updated = registration.toObject() as unknown as LeanRegistration;
  return {
    before,
    after: registrationAuditSnapshot(updated),
    registration: toAdminRegistration(updated),
  };
};

export const updateCubexoRegistrationStatus = async (
  id: string,
  payload: CubexoRegistrationStatusUpdate,
  adminId?: string
) => {
  const registration = await CubexoWarrantyRegistration.findById(id).exec();
  if (!registration) {
    throw new CubexoError(404, 'REGISTRATION_NOT_FOUND', 'Warranty registration not found');
  }
  const before = {
    registrationStatus: registration.registrationStatus,
    statusReason: registration.statusReason ?? null,
  };

  const serial = await CubexoAuthorizedSerial.findOne({ serialNumber: registration.serialNumber }).exec();
  if (payload.registrationStatus === 'Active' && serial?.status === 'Invalid') {
    throw new CubexoError(
      409,
      'SERIAL_INVALID',
      'This serial number is marked invalid and cannot be reactivated'
    );
  }

  registration.registrationStatus = payload.registrationStatus;
  registration.statusReason = payload.reason;
  registration.statusUpdatedAt = new Date();
  if (adminId) {
    registration.statusUpdatedBy = new mongoose.Types.ObjectId(adminId);
  }
  await registration.save();

  if (serial) {
    if (payload.registrationStatus === 'Revoked') {
      serial.status = 'Suspended';
      await serial.save();
    } else if (payload.registrationStatus === 'Active' && serial.status === 'Suspended') {
      serial.status = 'Registered';
      await serial.save();
    }
  }

  const updated = registration.toObject() as unknown as LeanRegistration;
  return {
    before,
    after: {
      registrationStatus: registration.registrationStatus,
      statusReason: registration.statusReason ?? null,
    },
    registration: toAdminRegistration(updated),
  };
};

export const exportCubexoRegistrationsCsv = async (
  query: Partial<CubexoRegistrationListQuery>
): Promise<string> => {
  const now = new Date();
  const filter = buildRegistrationFilter(query, now);
  const registrations = await CubexoWarrantyRegistration.find(filter)
    .sort({ createdAt: -1 })
    .limit(50_000)
    .lean<LeanRegistration[]>()
    .exec();

  const dateOnly = (value?: Date | null): string =>
    value ? new Date(value).toISOString().slice(0, 10) : '';

  const rows = registrations.map((registration) => {
    const status = computeWarrantyDisplayStatus(
      registration.registrationStatus,
      new Date(registration.warrantyExpirationDate),
      now
    );
    return [
      registration.registrationReference,
      registration.customerName,
      registration.phoneNumber,
      registration.email ?? '',
      registration.productName,
      registration.productModel ?? '',
      registration.serialNumber,
      dateOnly(registration.purchaseDate),
      registration.purchaseLocation,
      dateOnly(registration.warrantyStartDate),
      dateOnly(registration.warrantyExpirationDate),
      registration.warrantyDurationMonths,
      registration.registrationStatus,
      status,
      registration.invoiceFileId ? 'Yes' : 'No',
      registration.statusReason ?? '',
      iso(registration.createdAt),
    ];
  });

  return toCsv(
    [
      'Registration Reference',
      'Customer Name',
      'Phone Number',
      'Email',
      'Product Name',
      'Product Model',
      'Serial Number',
      'Purchase Date',
      'Purchase Location',
      'Warranty Start Date',
      'Warranty Expiration Date',
      'Warranty Duration (Months)',
      'Registration Status',
      'Warranty Status',
      'Receipt Attached',
      'Status Reason',
      'Registered At',
    ],
    rows
  );
};

/* ── Admin products ────────────────────────────────────────────────────── */

type ProductQuery = {
  search?: string;
  status: 'all' | 'active' | 'inactive';
  page: number;
  limit: number;
};

export const listCubexoProducts = async (query: ProductQuery) => {
  const filter: mongoose.QueryFilter<ICubexoProduct> = {};
  if (query.status === 'active') filter.isActive = true;
  if (query.status === 'inactive') filter.isActive = false;
  if (query.search?.trim()) {
    const rx = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [
      { productName: rx },
      { productModel: rx },
      { productCategory: rx },
      { serialNumberPrefix: rx },
    ];
  }
  const [items, total] = await Promise.all([
    CubexoProduct.find(filter)
      .sort({ createdAt: -1 })
      .skip(getSkip({ page: query.page, limit: query.limit }))
      .limit(query.limit)
      .lean<LeanProduct[]>()
      .exec(),
    CubexoProduct.countDocuments(filter).exec(),
  ]);
  return buildPaginatedResult(items.map(toAdminProduct), total, {
    page: query.page,
    limit: query.limit,
  });
};

export const createCubexoProduct = async (
  payload: z.infer<typeof cubexoCreateProductSchema>
) => {
  const product = await CubexoProduct.create({
    ...payload,
    productModel: payload.productModel,
    serialNumberPrefix: payload.serialNumberPrefix,
  });
  return toAdminProduct(product.toObject() as unknown as LeanProduct);
};

export const updateCubexoProduct = async (
  id: string,
  payload: z.infer<typeof cubexoUpdateProductSchema>
) => {
  const product = await CubexoProduct.findById(id).exec();
  if (!product) {
    throw new CubexoError(404, 'PRODUCT_NOT_FOUND', 'Product not found');
  }
  const before = {
    productName: product.productName,
    productModel: product.productModel ?? null,
    productCategory: product.productCategory,
    warrantyDurationMonths: product.warrantyDurationMonths,
    serialNumberPrefix: product.serialNumberPrefix ?? null,
    isActive: product.isActive,
  };
  if (payload.productName !== undefined) product.productName = payload.productName;
  if (payload.productModel !== undefined) product.productModel = payload.productModel || undefined;
  if (payload.productCategory !== undefined) product.productCategory = payload.productCategory;
  if (payload.warrantyDurationMonths !== undefined) {
    product.warrantyDurationMonths = payload.warrantyDurationMonths;
  }
  if (payload.serialNumberPrefix !== undefined) {
    product.serialNumberPrefix = payload.serialNumberPrefix || undefined;
  }
  if (payload.isActive !== undefined) product.isActive = payload.isActive;

  await product.save();

  if (payload.productName !== undefined || payload.productModel !== undefined) {
    await CubexoAuthorizedSerial.updateMany(
      { productId: product._id },
      {
        $set: {
          productName: product.productName,
          ...(product.productModel ? { productModel: product.productModel } : {}),
        },
      }
    ).exec();
  }

  const updated = product.toObject() as unknown as LeanProduct;
  return {
    before,
    after: {
      productName: product.productName,
      productModel: product.productModel ?? null,
      productCategory: product.productCategory,
      warrantyDurationMonths: product.warrantyDurationMonths,
      serialNumberPrefix: product.serialNumberPrefix ?? null,
      isActive: product.isActive,
    },
    product: toAdminProduct(updated),
  };
};

/* ── Admin authorized serials ─────────────────────────────────────────── */

type SerialQuery = {
  search?: string;
  productId?: string;
  status: 'all' | CubexoSerialStatus;
  page: number;
  limit: number;
};

export const listCubexoSerials = async (query: SerialQuery) => {
  const filter: mongoose.QueryFilter<ICubexoAuthorizedSerial> = {};
  if (query.productId) filter.productId = new mongoose.Types.ObjectId(query.productId);
  if (query.status !== 'all') filter.status = query.status;
  if (query.search?.trim()) {
    const rx = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [{ serialNumber: rx }, { productName: rx }, { productModel: rx }];
  }
  const [items, total] = await Promise.all([
    CubexoAuthorizedSerial.find(filter)
      .sort({ createdAt: -1 })
      .skip(getSkip({ page: query.page, limit: query.limit }))
      .limit(query.limit)
      .lean<LeanSerial[]>()
      .exec(),
    CubexoAuthorizedSerial.countDocuments(filter).exec(),
  ]);
  return buildPaginatedResult(items.map(toAdminSerial), total, {
    page: query.page,
    limit: query.limit,
  });
};

export const createCubexoSerial = async (
  payload: z.infer<typeof cubexoCreateSerialSchema>
) => {
  const product = await CubexoProduct.findById(payload.productId).exec();
  if (!product) {
    throw new CubexoError(404, 'PRODUCT_NOT_FOUND', 'Product not found');
  }
  if (product.serialNumberPrefix && !payload.serialNumber.startsWith(product.serialNumberPrefix)) {
    throw new CubexoError(
      400,
      'SERIAL_PREFIX_MISMATCH',
      `Serial number must start with ${product.serialNumberPrefix}`
    );
  }
  try {
    const serial = await CubexoAuthorizedSerial.create({
      serialNumber: payload.serialNumber,
      productId: product._id,
      productName: product.productName,
      productModel: product.productModel,
      status: 'Available',
    });
    return toAdminSerial(serial.toObject() as unknown as LeanSerial);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new CubexoError(409, 'SERIAL_ALREADY_EXISTS', 'This serial number already exists');
    }
    throw error;
  }
};

export const updateCubexoSerialStatus = async (
  id: string,
  payload: z.infer<typeof cubexoUpdateSerialStatusSchema>
) => {
  const serial = await CubexoAuthorizedSerial.findById(id).exec();
  if (!serial) {
    throw new CubexoError(404, 'SERIAL_NOT_FOUND', 'Serial number not found');
  }
  if (serial.status === 'Registered') {
    throw new CubexoError(
      409,
      'SERIAL_REGISTERED_LOCKED',
      'Registered serials are managed from their warranty registration'
    );
  }
  const before = { status: serial.status };
  serial.status = payload.status;
  await serial.save();
  const updated = serial.toObject() as unknown as LeanSerial;
  return { before, after: { status: serial.status }, serial: toAdminSerial(updated) };
};

export const importCubexoSerials = async (
  payload: z.infer<typeof cubexoImportSerialsSchema>
) => {
  const product = await CubexoProduct.findById(payload.productId).exec();
  if (!product) {
    throw new CubexoError(404, 'PRODUCT_NOT_FOUND', 'Product not found');
  }
  const parsed = parseSerialCsv(payload.csv);
  const maxRows = payload.maxRows ?? 5000;
  if (parsed.serials.length > maxRows) {
    throw new CubexoError(
      400,
      'IMPORT_TOO_LARGE',
      `Import is limited to ${maxRows} serial numbers at a time`
    );
  }
  if (parsed.serials.length === 0) {
    throw new CubexoError(
      400,
      'EMPTY_IMPORT',
      'No valid serial numbers were found in the CSV file'
    );
  }

  let prefixMismatches = 0;
  const eligible = parsed.serials.filter((serial) => {
    if (product.serialNumberPrefix && !serial.startsWith(product.serialNumberPrefix)) {
      prefixMismatches += 1;
      return false;
    }
    return true;
  });

  if (eligible.length === 0) {
    throw new CubexoError(
      400,
      'NO_ELIGIBLE_SERIALS',
      product.serialNumberPrefix
        ? `None of the serial numbers start with ${product.serialNumberPrefix}`
        : 'No valid serial numbers were found in the CSV file'
    );
  }

  const operations = eligible.map((serialNumber) => ({
    updateOne: {
      filter: { serialNumber },
      update: {
        $setOnInsert: {
          serialNumber,
          productId: product._id,
          productName: product.productName,
          productModel: product.productModel,
          status: 'Available' as CubexoSerialStatus,
        },
      },
      upsert: true,
    },
  }));

  const result = await CubexoAuthorizedSerial.bulkWrite(operations, { ordered: false });

  return {
    totalRows: parsed.totalRows,
    inserted: result.upsertedCount,
    existingDuplicates: Math.max(0, eligible.length - result.upsertedCount),
    duplicatesInFile: parsed.duplicateRows,
    invalidRows: parsed.invalidRows,
    prefixMismatches,
  };
};

export const deleteCubexoProductUnused = async (id: string): Promise<void> => {
  // Products are deactivated, never deleted, so existing serials and
  // registrations keep their references. Kept internal for future cleanup tools.
  const count = await CubexoAuthorizedSerial.countDocuments({
    productId: new mongoose.Types.ObjectId(id),
  }).exec();
  if (count > 0) {
    throw new CubexoError(409, 'PRODUCT_IN_USE', 'Deactivate the product instead of deleting it');
  }
};
