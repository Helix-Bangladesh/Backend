/**
 * Live integration verification for the CUBEXO HITECH warranty module.
 *
 * Requires MONGODB_URI. Uses a unique QA prefix, never seeds permanent inventory,
 * and removes every temporary product, serial, registration and GridFS receipt.
 * Run with: npm run verify:cubexo-warranty
 */
import '../src/env';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { connectDB } from '../src/data-source';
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
} from '../src/cubexo-warranty/cubexo-warranty.service';
import {
  cubexoCheckWarrantySchema,
  cubexoCreateProductSchema,
  cubexoCreateSerialSchema,
  cubexoImportSerialsSchema,
  cubexoProductListQuerySchema,
  cubexoPublicRegistrationSchema,
  cubexoRegistrationListQuerySchema,
  cubexoSerialListQuerySchema,
  cubexoUpdateProductSchema,
  cubexoUpdateRegistrationSchema,
  cubexoUpdateRegistrationStatusSchema,
  cubexoUpdateSerialStatusSchema,
} from '../src/cubexo-warranty/cubexo-warranty.schemas';
import { CubexoProduct } from '../src/cubexo-warranty/cubexo-product.model';
import { CubexoAuthorizedSerial } from '../src/cubexo-warranty/cubexo-serial.model';
import { CubexoWarrantyRegistration } from '../src/cubexo-warranty/cubexo-warranty-registration.model';
import { openInvoiceDownloadStream } from '../src/cubexo-warranty/cubexo-invoice.storage';
import {
  addWarrantyMonths,
  toCsv,
} from '../src/cubexo-warranty/cubexo-warranty.utils';

const DAY = 24 * 60 * 60 * 1000;
const runId = `QAT${Date.now().toString(36).toUpperCase()}`;
const createdProductIds: mongoose.Types.ObjectId[] = [];
let passed = 0;

const ok = (name: string) => {
  passed += 1;
  console.log(`  PASS ${name}`);
};

const dateDaysAgo = (days: number): string =>
  new Date(Date.now() - days * DAY).toISOString().slice(0, 10);

const expectCubexo = async (fn: () => Promise<unknown>, statusCode: number, code: string) => {
  let thrown: unknown;
  try {
    await fn();
  } catch (error) {
    thrown = error;
  }
  assert.ok(thrown instanceof CubexoError, `expected CubexoError ${code}, got ${String(thrown)}`);
  assert.equal(thrown.statusCode, statusCode, `status for ${code}: ${thrown.message}`);
  assert.equal(thrown.code, code);
};

async function cleanup() {
  const serialFilter = { serialNumber: { $regex: `^${runId}` } };
  const registrations = await CubexoWarrantyRegistration.find(serialFilter)
    .select('_id invoiceFileId')
    .lean<{ _id: mongoose.Types.ObjectId; invoiceFileId?: mongoose.Types.ObjectId }[]>()
    .exec();

  for (const registration of registrations) {
    if (registration.invoiceFileId) {
      const bucket = mongoose.connection.db
        ? new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'cubexo_warranty_invoices' })
        : null;
      if (bucket) {
        try {
          await bucket.delete(registration.invoiceFileId);
        } catch {
          // already removed by the application rollback
        }
      }
    }
  }

  await CubexoWarrantyRegistration.deleteMany(serialFilter).exec();
  await CubexoAuthorizedSerial.deleteMany(serialFilter).exec();
  if (createdProductIds.length > 0) {
    await CubexoProduct.deleteMany({ _id: { $in: createdProductIds } }).exec();
  }
}

async function run() {
  console.log(`CUBEXO warranty verification run ${runId}`);

  await Promise.all([
    CubexoProduct.init(),
    CubexoAuthorizedSerial.init(),
    CubexoWarrantyRegistration.init(),
  ]);
  ok('model indexes initialized');

  const registrationIndexes = await CubexoWarrantyRegistration.collection.indexes();
  assert.ok(registrationIndexes.some((index) => index.key.serialNumber === 1 && index.unique === true));
  assert.ok(
    registrationIndexes.some((index) => index.key.registrationReference === 1 && index.unique === true),
  );
  const serialIndexes = await CubexoAuthorizedSerial.collection.indexes();
  assert.ok(serialIndexes.some((index) => index.key.serialNumber === 1 && index.unique === true));
  ok('unique indexes exist for registration serial, reference and authorized serial');

  /* ── Validation contracts ─────────────────────────────────────────── */

  const validRaw = {
    customerName: 'QA Temp Customer',
    phoneNumber: '+880 1712-345678',
    email: 'qa.customer@example.com',
    productName: 'QA Temp Product',
    productModel: 'QA-M1',
    serialNumber: `${runId}-A01`,
    purchaseDate: dateDaysAgo(30),
    purchaseLocation: 'QA Temp Shop',
  };
  const firstParsed = cubexoPublicRegistrationSchema.parse(validRaw);
  assert.equal(firstParsed.phoneNumber, '01712345678');
  assert.ok(firstParsed.purchaseDate instanceof Date);
  assert.equal(firstParsed.serialNumber, `${runId}-A01`);
  assert.equal(cubexoPublicRegistrationSchema.safeParse({ ...validRaw, customerName: '   ' }).success, false);
  assert.equal(cubexoPublicRegistrationSchema.safeParse({ ...validRaw, phoneNumber: '12345' }).success, false);
  assert.equal(cubexoPublicRegistrationSchema.safeParse({ ...validRaw, email: 'bad-email' }).success, false);
  assert.equal(
    cubexoPublicRegistrationSchema.safeParse({ ...validRaw, serialNumber: 'bad serial!' }).success,
    false,
  );
  assert.equal(
    cubexoPublicRegistrationSchema.safeParse({ ...validRaw, purchaseDate: dateDaysAgo(-3) }).success,
    false,
  );
  assert.equal(cubexoPublicRegistrationSchema.safeParse({ ...validRaw, purchaseDate: '30-01-2026' }).success, false);
  ok('public registration schema rejects missing, malformed phone/email/serial and future purchase dates');

  assert.equal(cubexoCheckWarrantySchema.safeParse({ phoneNumber: '01712345678' }).success, false);
  assert.equal(
    cubexoCheckWarrantySchema.safeParse({
      serialNumber: `${runId}-A01`,
      registrationReference: 'CBX-20260101-ABCDEF',
      phoneNumber: '01712345678',
    }).success,
    false,
  );
  const parsedCheck = cubexoCheckWarrantySchema.parse({
    registrationReference: 'cbx-20260101-abcdef',
    phoneNumber: '+8801712345678',
  });
  assert.equal(parsedCheck.registrationReference, 'CBX-20260101-ABCDEF');
  assert.equal(parsedCheck.phoneNumber, '01712345678');
  ok('warranty check schema requires exactly one identifier and canonicalizes phone/reference');

  assert.equal(cubexoCreateProductSchema.safeParse({ productName: 'X', productCategory: 'Y', warrantyDurationMonths: 0 }).success, false);
  assert.equal(cubexoCreateProductSchema.safeParse({ productName: 'X', productCategory: 'Y', warrantyDurationMonths: 121 }).success, false);
  assert.equal(cubexoCreateProductSchema.safeParse({ productName: 'X', productCategory: 'Y', warrantyDurationMonths: 1.5 }).success, false);
  assert.equal(cubexoRegistrationListQuerySchema.safeParse({ status: 'Anything' }).success, false);
  assert.equal(cubexoRegistrationListQuerySchema.safeParse({ dateFrom: 'yesterday' }).success, false);
  assert.equal(cubexoRegistrationListQuerySchema.safeParse({ productId: 'not-an-object-id' }).success, false);
  assert.equal(cubexoUpdateRegistrationStatusSchema.safeParse({ registrationStatus: 'Revoked' }).success, false);
  assert.equal(
    cubexoUpdateRegistrationStatusSchema.safeParse({ registrationStatus: 'Revoked', reason: '  ' }).success,
    false,
  );
  ok('product, list and revoke-reason validation contracts hold');

  /* ── Authorized inventory ─────────────────────────────────────────── */

  const productAResult = await createCubexoProduct(
    cubexoCreateProductSchema.parse({
      productName: `QA Temp Earbuds ${runId}`,
      productModel: 'QA-M1',
      productCategory: 'QA Temp Category',
      warrantyDurationMonths: 12,
      serialNumberPrefix: runId,
    }),
  );
  createdProductIds.push(new mongoose.Types.ObjectId(productAResult.id));
  const productB = await createCubexoProduct(
    cubexoCreateProductSchema.parse({
      productName: `QA Temp Cable ${runId}`,
      productModel: 'QA-B1',
      productCategory: 'QA Temp Category',
      warrantyDurationMonths: 1,
    }),
  );
  createdProductIds.push(new mongoose.Types.ObjectId(productB.id));
  assert.equal(productAResult.warrantyDurationMonths, 12);
  assert.equal(productAResult.isActive, true);
  assert.equal(productAResult.serialNumberPrefix, runId);
  assert.equal(productB.warrantyDurationMonths, 1);
  assert.equal(productB.serialNumberPrefix, null);
  ok('products can be created with default/custom durations and optional serial prefix');

  const publicProducts = await listPublicCubexoProducts();
  assert.ok(publicProducts.some((product) => product.id === productAResult.id));
  assert.ok(!('isActive' in (publicProducts[0] as object)));

  const makeSerial = async (productId: string, suffix: string) => {
    const serial = await createCubexoSerial(
      cubexoCreateSerialSchema.parse({ productId, serialNumber: `${runId}-${suffix}` }),
    );
    assert.equal(serial.status, 'Available');
    return serial;
  };

  const serialA01 = await makeSerial(productAResult.id, 'A01');
  const serialA02 = await makeSerial(productAResult.id, 'A02');
  const serialA03 = await makeSerial(productAResult.id, 'A03');
  const serialA04 = await makeSerial(productAResult.id, 'A04');
  const serialB01 = await makeSerial(productB.id, 'B01');
  const serialB02 = await makeSerial(productB.id, 'B02');
  await expectCubexo(
    () => createCubexoSerial(cubexoCreateSerialSchema.parse({ productId: productAResult.id, serialNumber: 'WRONG-PREFIX-0001' })),
    400,
    'SERIAL_PREFIX_MISMATCH',
  );
  await expectCubexo(
    () => createCubexoSerial(cubexoCreateSerialSchema.parse({ productId: productAResult.id, serialNumber: `${runId}-A01` })),
    409,
    'SERIAL_ALREADY_EXISTS',
  );
  ok('authorized serials enforce uniqueness and product prefix');

  /* ── Public registration ──────────────────────────────────────────── */

  const rawA01 = {
    ...validRaw,
    productId: productAResult.id,
    productName: productAResult.productName,
    productModel: productAResult.productModel as string,
  };
  const register = (raw: Record<string, unknown>, file?: { buffer: Buffer; originalname: string; mimetype: string; size: number }) =>
    registerCubexoWarranty(cubexoPublicRegistrationSchema.parse(raw), file);

  await expectCubexo(
    () => register({ ...rawA01, serialNumber: `${runId}-NOPE` }),
    400,
    'SERIAL_NOT_AUTHORIZED',
  );
  ok('unauthorized serial cannot be registered');

  const invoiceBytes = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n');
  const regA01 = await register(rawA01, {
    buffer: invoiceBytes,
    originalname: '../../receipt QA (1).pdf',
    mimetype: 'text/plain',
    size: invoiceBytes.length,
  });
  assert.match(regA01.registrationReference, /^CBX-\d{8}-[A-F0-9]{6}$/);
  assert.equal(regA01.registrationStatus, 'Active');
  assert.equal(regA01.warrantyDurationMonths, 12);
  assert.equal(regA01.invoiceAttached, true);
  assert.equal(regA01.customerName, 'QA Temp Customer');
  assert.equal(regA01.productModel, 'QA-M1');
  const expectedStart = new Date(`${dateDaysAgo(30)}T00:00:00.000Z`);
  const expectedExpiryA = addWarrantyMonths(expectedStart, 12);
  assert.equal(regA01.warrantyStartDate, expectedStart.toISOString());
  assert.equal(regA01.warrantyExpirationDate, expectedExpiryA.toISOString());
  assert.equal((await CubexoAuthorizedSerial.findById(serialA01.id).lean().exec())?.status, 'Registered');
  ok('authorized serial registers, expiry is calculated from purchase date and duration, receipt accepted by magic bytes');

  const storedA01 = await CubexoWarrantyRegistration.findOne({ serialNumber: `${runId}-A01` }).lean().exec();
  assert.ok(storedA01?.invoiceFileId);
  assert.equal(storedA01?.invoiceFileMeta?.mimeType, 'application/pdf');
  assert.ok(!storedA01?.invoiceFileMeta?.originalName.includes('/'));
  assert.equal(storedA01?.invoiceFileUrl, `/api/admin/cubexo-warranty/registrations/${storedA01?._id.toString()}/invoice`);
  const adminA01 = await getCubexoRegistration(storedA01!._id.toString());
  assert.equal(adminA01.invoiceAvailable, true);
  assert.equal(adminA01.invoiceFileUrl?.startsWith('/api/admin/'), true);
  const invoiceMeta = await getCubexoRegistrationInvoiceMeta(storedA01!._id.toString());
  assert.equal(invoiceMeta.meta.mimeType, 'application/pdf');
  assert.equal(invoiceMeta.meta.size, invoiceBytes.length);
  assert.equal(invoiceMeta.registrationReference, regA01.registrationReference);
  const stream = openInvoiceDownloadStream(invoiceMeta.fileId);
  const chunks: Buffer[] = [];
  await new Promise<void>((resolve, reject) => {
    stream.on('data', (chunk: Buffer) => chunks.push(chunk));
    stream.on('end', resolve);
    stream.on('error', reject);
  });
  assert.deepEqual(Buffer.concat(chunks), invoiceBytes);
  ok('receipt is stored privately in GridFS and downloadable only through admin metadata path');

  await expectCubexo(() => register({ ...rawA01, customerName: 'QA Duplicate Attempt', phoneNumber: '01799999999' }), 409, 'SERIAL_ALREADY_REGISTERED');
  assert.equal(await CubexoWarrantyRegistration.countDocuments({ serialNumber: `${runId}-A01` }).exec(), 1);
  await expectCubexo(() => register({ ...rawA01, serialNumber: `${runId}-A04`, productName: 'Wrong Product Name' }), 400, 'PRODUCT_SERIAL_MISMATCH');
  assert.equal((await CubexoAuthorizedSerial.findById(serialA04.id).lean().exec())?.status, 'Available');
  await expectCubexo(() => register({ ...rawA01, serialNumber: `${runId}-A04`, productId: productB.id, productName: productAResult.productName }), 400, 'PRODUCT_SERIAL_MISMATCH');
  await expectCubexo(
    () =>
      register(
        { ...rawA01, serialNumber: `${runId}-A03` },
        { buffer: Buffer.from('this is not a receipt'), originalname: 'fake.pdf', mimetype: 'application/pdf', size: 21 },
      ),
    400,
    'UNSUPPORTED_INVOICE',
  );
  assert.equal((await CubexoAuthorizedSerial.findById(serialA03.id).lean().exec())?.status, 'Available');
  assert.equal(await CubexoWarrantyRegistration.countDocuments({ serialNumber: `${runId}-A03` }).exec(), 0);
  ok('duplicate serial, mismatched product and fake receipt are rejected without consuming the serial');

  await updateCubexoSerialStatus(serialA03.id, cubexoUpdateSerialStatusSchema.parse({ status: 'Suspended' }));
  await expectCubexo(() => register({ ...rawA01, serialNumber: `${runId}-A03` }), 400, 'SERIAL_NOT_ELIGIBLE');
  await updateCubexoSerialStatus(serialA03.id, cubexoUpdateSerialStatusSchema.parse({ status: 'Available' }));
  ok('suspended serial is not eligible and can be returned to Available');

  await updateCubexoProduct(productB.id, cubexoUpdateProductSchema.parse({ isActive: false }));
  await expectCubexo(
    () =>
      register({
        ...rawA01,
        serialNumber: `${runId}-B02`,
        productId: productB.id,
        productName: productB.productName,
        productModel: 'QA-B1',
      }),
    400,
    'PRODUCT_UNAVAILABLE',
  );
  assert.equal((await CubexoAuthorizedSerial.findById(serialB02.id).lean().exec())?.status, 'Available');
  await updateCubexoProduct(productB.id, cubexoUpdateProductSchema.parse({ isActive: true }));
  ok('inactive product cannot be registered and reactivation restores availability');

  const regB01 = await register({
    ...rawA01,
    serialNumber: `${runId}-B01`,
    productId: productB.id,
    productName: productB.productName,
    productModel: 'QA-B1',
    purchaseDate: dateDaysAgo(75),
    phoneNumber: '01987654321',
  });
  assert.equal(regB01.warrantyDurationMonths, 1);
  assert.equal(regB01.registrationStatus, 'Expired');
  ok('per-product 1 month duration computes an already expired warranty');

  /* ── Concurrency ──────────────────────────────────────────────────── */

  const raceRaw = { ...rawA01, serialNumber: `${runId}-A02`, phoneNumber: '01712345679' };
  const raceResults = await Promise.allSettled([
    register(raceRaw),
    register({ ...raceRaw, customerName: 'QA Race Two' }),
  ]);
  const fulfilled = raceResults.filter((result) => result.status === 'fulfilled');
  const rejected = raceResults.filter((result) => result.status === 'rejected');
  assert.equal(fulfilled.length, 1);
  assert.equal(rejected.length, 1);
  assert.ok(rejected[0].reason instanceof CubexoError && rejected[0].reason.code === 'SERIAL_ALREADY_REGISTERED');
  assert.equal(await CubexoWarrantyRegistration.countDocuments({ serialNumber: `${runId}-A02` }).exec(), 1);
  assert.equal((await CubexoAuthorizedSerial.findById(serialA02.id).lean().exec())?.status, 'Registered');
  const regA02 = await CubexoWarrantyRegistration.findOne({ serialNumber: `${runId}-A02` }).lean().exec();
  assert.ok(regA02);
  ok('concurrent registration of the same serial creates exactly one record');

  const regA03 = await register({ ...rawA01, serialNumber: `${runId}-A03`, customerName: 'QA Third Customer' });
  assert.equal(regA03.registrationStatus, 'Active');
  ok('released available serial registers normally');

  /* ── Privacy-safe verification ────────────────────────────────────── */

  const wrongPhone = await checkCubexoWarranty(
    cubexoCheckWarrantySchema.parse({ serialNumber: `${runId}-A01`, phoneNumber: '01700000000' }),
  );
  assert.deepEqual(wrongPhone, { found: false, warrantyStatus: 'Not Registered' });
  const bySerial = await checkCubexoWarranty(
    cubexoCheckWarrantySchema.parse({ serialNumber: `${runId}-A01`, phoneNumber: '+8801712345678' }),
  );
  assert.equal(bySerial.found, true);
  assert.equal(bySerial.warrantyStatus, 'Active');
  assert.equal(bySerial.productName, rawA01.productName);
  assert.equal(bySerial.productModel, 'QA-M1');
  assert.equal(bySerial.warrantyDurationMonths, 12);
  assert.equal(bySerial.warrantyStartDate, regA01.warrantyStartDate);
  assert.equal(bySerial.warrantyExpirationDate, regA01.warrantyExpirationDate);
  assert.ok(bySerial.maskedSerialNumber.includes('*'));
  assert.notEqual(bySerial.maskedSerialNumber, `${runId}-A01`);
  assert.deepEqual(
    Object.keys(bySerial).sort(),
    [
      'found',
      'maskedSerialNumber',
      'productModel',
      'productName',
      'purchaseDate',
      'warrantyDurationMonths',
      'warrantyExpirationDate',
      'warrantyStartDate',
      'warrantyStatus',
    ],
  );
  const serialized = JSON.stringify(bySerial);
  assert.ok(!serialized.includes('01712345678'));
  assert.ok(!serialized.includes('qa.customer@example.com'));
  assert.ok(!serialized.includes('QA Temp Customer'));
  assert.ok(!serialized.includes('QA Temp Shop'));
  const byReference = await checkCubexoWarranty(
    cubexoCheckWarrantySchema.parse({ registrationReference: regA01.registrationReference.toLowerCase(), phoneNumber: '01712345678' }),
  );
  assert.deepEqual(byReference, bySerial);
  const expiredCheck = await checkCubexoWarranty(
    cubexoCheckWarrantySchema.parse({ serialNumber: `${runId}-B01`, phoneNumber: '01987654321' }),
  );
  assert.equal(expiredCheck.found, true);
  assert.equal(expiredCheck.warrantyStatus, 'Expired');
  ok('verification requires matching phone, works by serial/reference, masks serial, hides private fields, reports Expired');

  /* ── Admin management ─────────────────────────────────────────────── */

  const adminList = await listCubexoRegistrations(cubexoRegistrationListQuerySchema.parse({ search: runId, limit: 100 }));
  assert.equal(adminList.total, 4);
  const activeAdminList = await listCubexoRegistrations(cubexoRegistrationListQuerySchema.parse({ search: runId, status: 'Active', limit: 100 }));
  assert.equal(activeAdminList.total, 3);
  const expiredAdminList = await listCubexoRegistrations(cubexoRegistrationListQuerySchema.parse({ search: runId, status: 'Expired', limit: 100 }));
  assert.equal(expiredAdminList.total, 1);
  assert.equal(expiredAdminList.items[0].serialNumber, `${runId}-B01`);
  const productFiltered = await listCubexoRegistrations(
    cubexoRegistrationListQuerySchema.parse({ search: runId, productId: productAResult.id, limit: 100 }),
  );
  assert.equal(productFiltered.total, 3);
  assert.equal(cubexoRegistrationListQuerySchema.safeParse({ productId: 'bad-id' }).success, false);
  ok('admin registration list supports search, effective status filters and product filter');

  const csv = await exportCubexoRegistrationsCsv({ search: runId });
  const csvLines = csv.split('\r\n');
  assert.ok(csvLines[0].startsWith('Registration Reference,Customer Name,Phone Number,Email,Product Name'));
  assert.equal(csvLines.length, 5);
  assert.ok(csv.includes(regA01.registrationReference));
  assert.ok(csv.includes(regB01.registrationReference));
  assert.ok(csvLines.some((line) => line.startsWith(regA01.registrationReference) && line.includes(',Yes,')));
  assert.equal(toCsv(['Header'], [['=SUM(A1:A2)'], ['+cmd']]), "Header\r\n'=SUM(A1:A2)\r\n'+cmd");
  ok('CSV export includes filtered records and neutralizes spreadsheet formula injection');

  const detailsUpdated = (await updateCubexoRegistration(
    adminA01.id,
    cubexoUpdateRegistrationSchema.parse({
      customerName: 'QA Corrected Name',
      phoneNumber: '+8801811111111',
      email: 'corrected@example.com',
      purchaseDate: dateDaysAgo(10),
      purchaseLocation: 'QA Corrected Shop',
      productModel: 'QA-M1 Special',
    }),
  )).registration;
  assert.equal(detailsUpdated.registrationStatus, 'Active');
  assert.equal(detailsUpdated.customerName, 'QA Corrected Name');
  assert.equal(detailsUpdated.phoneNumber, '01811111111');
  const correctedStart = new Date(`${dateDaysAgo(10)}T00:00:00.000Z`);
  assert.equal(detailsUpdated.warrantyStartDate, correctedStart.toISOString());
  assert.equal(detailsUpdated.warrantyExpirationDate, addWarrantyMonths(correctedStart, 12).toISOString());
  const oldPhoneCheck = await checkCubexoWarranty(
    cubexoCheckWarrantySchema.parse({ serialNumber: `${runId}-A01`, phoneNumber: '01712345678' }),
  );
  assert.equal(oldPhoneCheck.found, false);
  const newPhoneCheck = await checkCubexoWarranty(
    cubexoCheckWarrantySchema.parse({ serialNumber: `${runId}-A01`, phoneNumber: '01811111111' }),
  );
  assert.equal(newPhoneCheck.found, true);
  assert.equal(newPhoneCheck.productModel, 'QA-M1 Special');
  ok('admin can correct registration details and purchase date; warranty dates and verification phone update');

  const expiredByDate = (await updateCubexoRegistration(
    adminA01.id,
    cubexoUpdateRegistrationSchema.parse({ purchaseDate: dateDaysAgo(420) }),
  )).registration;
  assert.equal(expiredByDate.registrationStatus, 'Expired');
  assert.equal(expiredByDate.warrantyStatus, 'Expired');
  const restoredByDate = (await updateCubexoRegistration(
    adminA01.id,
    cubexoUpdateRegistrationSchema.parse({ purchaseDate: dateDaysAgo(10) }),
  )).registration;
  assert.equal(restoredByDate.registrationStatus, 'Active');
  ok('changing purchase date across expiry boundary updates stored and effective status');

  const underReview = (await updateCubexoRegistrationStatus(
    adminA01.id,
    cubexoUpdateRegistrationStatusSchema.parse({ registrationStatus: 'Under Review', reason: 'QA checking receipt' }),
  )).registration;
  assert.equal(underReview.warrantyStatus, 'Under Review');
  assert.equal(underReview.statusReason, 'QA checking receipt');
  assert.ok(underReview.statusUpdatedAt);
  assert.equal((await CubexoAuthorizedSerial.findById(serialA01.id).lean().exec())?.status, 'Registered');
  const pending = (await updateCubexoRegistrationStatus(
    adminA01.id,
    cubexoUpdateRegistrationStatusSchema.parse({ registrationStatus: 'Pending Verification', reason: 'QA awaiting document' }),
  )).registration;
  assert.equal(pending.warrantyStatus, 'Pending Verification');
  const pendingCheck = await checkCubexoWarranty(
    cubexoCheckWarrantySchema.parse({ serialNumber: `${runId}-A01`, phoneNumber: '01811111111' }),
  );
  assert.equal(pendingCheck.warrantyStatus, 'Pending Verification');
  const activeAgain = (await updateCubexoRegistrationStatus(
    adminA01.id,
    cubexoUpdateRegistrationStatusSchema.parse({ registrationStatus: 'Active', reason: 'QA verified' }),
  )).registration;
  assert.equal(activeAgain.warrantyStatus, 'Active');
  ok('pending verification and under review statuses update effective status and public result');

  const revoked = (await updateCubexoRegistrationStatus(
    adminA01.id,
    cubexoUpdateRegistrationStatusSchema.parse({ registrationStatus: 'Revoked', reason: 'QA revoke test' }),
  )).registration;
  assert.equal(revoked.warrantyStatus, 'Revoked');
  assert.equal(revoked.statusReason, 'QA revoke test');
  assert.equal((await CubexoAuthorizedSerial.findById(serialA01.id).lean().exec())?.status, 'Suspended');
  const revokedCheck = await checkCubexoWarranty(
    cubexoCheckWarrantySchema.parse({ serialNumber: `${runId}-A01`, phoneNumber: '01811111111' }),
  );
  assert.equal(revokedCheck.found, true);
  assert.equal(revokedCheck.warrantyStatus, 'Revoked');
  ok('revoke requires and records reason, suspends authorized serial and reflects in verification');

  await updateCubexoSerialStatus(serialA01.id, cubexoUpdateSerialStatusSchema.parse({ status: 'Invalid' }));
  await expectCubexo(
    () => updateCubexoRegistrationStatus(adminA01.id, cubexoUpdateRegistrationStatusSchema.parse({ registrationStatus: 'Active', reason: 'QA reactivate' })),
    409,
    'SERIAL_INVALID',
  );
  await updateCubexoSerialStatus(serialA01.id, cubexoUpdateSerialStatusSchema.parse({ status: 'Suspended' }));
  const reactivated = (await updateCubexoRegistrationStatus(
    adminA01.id,
    cubexoUpdateRegistrationStatusSchema.parse({ registrationStatus: 'Active', reason: 'QA reactivated' }),
  )).registration;
  assert.equal(reactivated.warrantyStatus, 'Active');
  assert.equal((await CubexoAuthorizedSerial.findById(serialA01.id).lean().exec())?.status, 'Registered');
  await expectCubexo(
    () => updateCubexoSerialStatus(serialA01.id, cubexoUpdateSerialStatusSchema.parse({ status: 'Invalid' })),
    409,
    'SERIAL_REGISTERED_LOCKED',
  );
  ok('invalid serial blocks reactivation; restoring suspended serial allows Active and locks registered serial');

  const productUpdated = (await updateCubexoProduct(
    productAResult.id,
    cubexoUpdateProductSchema.parse({
      productName: `${productAResult.productName} Revised`,
      productModel: 'QA-M2',
      warrantyDurationMonths: 18,
    }),
  )).product;
  assert.equal(productUpdated.warrantyDurationMonths, 18);
  const serialSnapshot = await CubexoAuthorizedSerial.findById(serialA01.id).lean().exec();
  assert.equal(serialSnapshot?.productName, productUpdated.productName);
  assert.equal(serialSnapshot?.productModel, 'QA-M2');
  const historicalRegistration = await getCubexoRegistration(adminA01.id);
  assert.equal(historicalRegistration.productName, rawA01.productName);
  assert.equal(historicalRegistration.warrantyDurationMonths, 12);
  ok('product updates sync serial snapshots while existing registration history keeps original duration/name');

  const productListResult = await listCubexoProducts(cubexoProductListQuerySchema.parse({ search: runId, status: 'active', page: 1, limit: 20 }));
  assert.equal(productListResult.total, 2);
  const inactiveList = await listCubexoProducts(cubexoProductListQuerySchema.parse({ search: runId, status: 'inactive', page: 1, limit: 20 }));
  assert.equal(inactiveList.total, 0);
  ok('admin product list searches and filters active/inactive');

  /* ── Serial import and listing ────────────────────────────────────── */

  const importCsv = [
    'serialNumber,notes',
    `${runId}-IMP01,first`,
    `${runId}-IMP01,duplicate in file`,
    'bad!,invalid characters too short?',
    'OTHER-IMP02,wrong prefix',
    `${runId}-A01,already registered`,
    `${runId}-IMP03,third`,
  ].join('\n');
  const importResult = await importCubexoSerials(
    cubexoImportSerialsSchema.parse({ productId: productAResult.id, csv: importCsv }),
  );
  assert.deepEqual(importResult, {
    totalRows: 6,
    inserted: 2,
    existingDuplicates: 1,
    duplicatesInFile: 1,
    invalidRows: 1,
    prefixMismatches: 1,
  });
  const imported = await CubexoAuthorizedSerial.find({ serialNumber: { $in: [`${runId}-IMP01`, `${runId}-IMP03`] } }).lean().exec();
  assert.equal(imported.length, 2);
  assert.ok(imported.every((serial) => serial.status === 'Available'));
  assert.equal(imported[0].productName, productUpdated.productName);
  const serialList = await listCubexoSerials(cubexoSerialListQuerySchema.parse({ search: `${runId}-IMP`, productId: productAResult.id, status: 'Available', page: 1, limit: 25 }));
  assert.equal(serialList.total, 2);
  const serialsAvailable = await listCubexoSerials(cubexoSerialListQuerySchema.parse({ search: runId, status: 'Available', page: 1, limit: 100 }));
  assert.equal(serialsAvailable.total, 4); // A04, B02, IMP01, IMP03
  ok('CSV import reports inserted/duplicate/invalid/prefix counts and serial list filters by product/status/search');

  /* ── Overview ─────────────────────────────────────────────────────── */

  const overview = await getCubexoWarrantyOverview();
  assert.ok(overview.totalRegistrations >= 4);
  assert.ok(overview.activeWarranties >= 3);
  assert.ok(overview.expiredWarranties >= 1);
  assert.ok(overview.activeProducts >= 2);
  assert.ok(overview.availableSerials >= 4);
  assert.ok(overview.totalRegisteredProducts >= 2);
  assert.ok(overview.recentRegistrations.length <= 5);
  ok('overview aggregates registrations, effective statuses, products and available serial inventory');

  /* ── Unique index enforcement at the database layer ───────────────── */

  const baseDoc = {
    customerName: 'QA Index Test',
    phoneNumber: '01700000001',
    productId: new mongoose.Types.ObjectId(productAResult.id),
    productName: productAResult.productName,
    purchaseDate: new Date(),
    purchaseLocation: 'QA',
    warrantyStartDate: new Date(),
    warrantyExpirationDate: new Date(Date.now() + 30 * DAY),
    warrantyDurationMonths: 12,
    registrationStatus: 'Active',
    registrationReference: `QA-${runId}-IDX1`,
  };
  await CubexoWarrantyRegistration.create({ ...baseDoc, serialNumber: `${runId}-UIDX1` });
  await assert.rejects(
    () => CubexoWarrantyRegistration.create({ ...baseDoc, serialNumber: `${runId}-UIDX1`, registrationReference: `QA-${runId}-IDX2` }),
    (error: unknown) => (error as { code?: number }).code === 11000,
  );
  await assert.rejects(
    () => CubexoWarrantyRegistration.create({ ...baseDoc, serialNumber: `${runId}-UIDX2` }),
    (error: unknown) => (error as { code?: number }).code === 11000,
  );
  await CubexoWarrantyRegistration.deleteMany({ serialNumber: { $regex: `^${runId}-UIDX` } }).exec();
  ok('database unique indexes independently block duplicate serials and references');
}

async function main() {
  let connected = false;
  try {
    await connectDB();
    connected = true;
    await run();
    console.log(`\nCUBEXO WARRANTY E2E PASSED — ${passed} checks`);
  } catch (error) {
    console.error('\nCUBEXO WARRANTY E2E FAILED');
    console.error(error);
    process.exitCode = 1;
  } finally {
    if (connected) {
      try {
        await cleanup();
        console.log(`Cleaned temporary records for ${runId}`);
      } catch (cleanupError) {
        console.error('CLEANUP FAILED', cleanupError);
        process.exitCode = 1;
      }
    }
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

void main();
