import { z } from 'zod';
import { numericField, optionalNumericField, OBJECT_ID_PATTERN } from '../utils/validation';
import {
  CUBEXO_DEFAULT_WARRANTY_MONTHS,
  CUBEXO_MAX_SERIAL_IMPORT_ROWS,
  CUBEXO_MAX_WARRANTY_MONTHS,
  CUBEXO_MIN_WARRANTY_MONTHS,
  CUBEXO_REGISTRATION_STATUSES,
  CUBEXO_SERIAL_STATUSES,
  type CubexoRegistrationStatus,
} from './cubexo-warranty.constants';
import {
  isValidSerialNumber,
  normalizeCubexoPhone,
  normalizeRegistrationReference,
  normalizeSerialNumber,
  isPurchaseDateAllowed,
  purchaseDateFromInput,
} from './cubexo-warranty.utils';

const requiredText = (label: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} cannot exceed ${max} characters`);

const optionalText = (label: string, max: number) =>
  z
    .union([z.literal(''), z.string().trim().max(max, `${label} cannot exceed ${max} characters`)])
    .optional()
    .transform((value) => (value ? value : undefined));

const objectIdString = (label: string) =>
  z.string().trim().regex(OBJECT_ID_PATTERN, `Invalid ${label}`);

const optionalObjectId = z
  .union([z.literal(''), objectIdString('product')])
  .optional()
  .transform((value) => (value ? value : undefined));

const bdPhone = z
  .string()
  .trim()
  .refine((value) => normalizeCubexoPhone(value) !== null, 'Enter a valid Bangladeshi mobile number')
  .transform((value) => normalizeCubexoPhone(value) as string);

const serialField = z
  .string()
  .trim()
  .transform(normalizeSerialNumber)
  .refine(isValidSerialNumber, 'Enter a valid serial number (letters, numbers, . _ / - only)');

const purchaseDateField = z
  .string()
  .trim()
  .transform((value) => purchaseDateFromInput(value))
  .refine((date): date is Date => date !== null, 'Enter a valid purchase date')
  .refine((date) => date !== null && isPurchaseDateAllowed(date), 'The purchase date is not valid');

const emailField = z
  .union([z.literal(''), z.string().trim().max(200).email('Enter a valid email address')])
  .optional()
  .transform((value) => (value ? value : undefined));

export const cubexoPublicRegistrationSchema = z.object({
  customerName: requiredText('Full name', 120),
  phoneNumber: bdPhone,
  email: emailField,
  productId: optionalObjectId,
  productName: requiredText('Product name', 160),
  productModel: optionalText('Product model', 120),
  serialNumber: serialField,
  purchaseDate: purchaseDateField,
  purchaseLocation: requiredText('Purchase location', 160),
});
export type CubexoPublicRegistrationInput = z.infer<typeof cubexoPublicRegistrationSchema>;

export const cubexoCheckWarrantySchema = z
  .object({
    serialNumber: z
      .union([z.literal(''), serialField])
      .optional()
      .transform((value) => (value ? value : undefined)),
    registrationReference: z
      .union([
        z.literal(''),
        z
          .string()
          .trim()
          .transform(normalizeRegistrationReference)
          .pipe(z.string().min(4, 'Enter a valid registration reference').max(40)),
      ])
      .optional()
      .transform((value) => (value ? value : undefined)),
    phoneNumber: bdPhone,
  })
  .superRefine((value, ctx) => {
    const hasSerial = Boolean(value.serialNumber);
    const hasReference = Boolean(value.registrationReference);
    if (hasSerial === hasReference) {
      ctx.addIssue({
        code: 'custom',
        path: ['serialNumber'],
        message: 'Provide either a serial number or a registration reference',
      });
    }
  });
export type CubexoCheckWarrantyInput = z.infer<typeof cubexoCheckWarrantySchema>;

const warrantyMonths = numericField(
  z
    .number()
    .int('Warranty duration must be a whole number')
    .min(CUBEXO_MIN_WARRANTY_MONTHS)
    .max(CUBEXO_MAX_WARRANTY_MONTHS)
);

const productFields = {
  productName: requiredText('Product name', 160),
  productModel: optionalText('Product model', 120),
  productCategory: requiredText('Product category', 100),
  warrantyDurationMonths: warrantyMonths,
  serialNumberPrefix: z
    .union([z.literal(''), z.string().trim().max(40).transform((v) => v.toUpperCase())])
    .optional()
    .transform((value) => (value ? value : undefined)),
  isActive: z.boolean().optional(),
};

export const cubexoCreateProductSchema = z.object({
  ...productFields,
  warrantyDurationMonths: warrantyMonths.default(CUBEXO_DEFAULT_WARRANTY_MONTHS),
  isActive: z.boolean().default(true),
});

export const cubexoUpdateProductSchema = z
  .object({
    productName: productFields.productName.optional(),
    productModel: z
      .union([z.literal(''), z.string().trim().max(120, 'Product model cannot exceed 120 characters')])
      .optional(),
    productCategory: productFields.productCategory.optional(),
    warrantyDurationMonths: optionalNumericField(
      z
        .number()
        .int('Warranty duration must be a whole number')
        .min(CUBEXO_MIN_WARRANTY_MONTHS)
        .max(CUBEXO_MAX_WARRANTY_MONTHS)
    ),
    serialNumberPrefix: z
      .union([z.literal(''), z.string().trim().max(40).transform((v) => v.toUpperCase())])
      .optional(),
    isActive: z.boolean().optional(),
  })
  .refine((value) => Object.values(value).some((entry) => entry !== undefined), {
    message: 'Provide at least one field to update',
  });

export const cubexoProductListQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  status: z.enum(['all', 'active', 'inactive']).optional().default('all'),
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const cubexoCreateSerialSchema = z.object({
  productId: objectIdString('product'),
  serialNumber: serialField,
});

export const cubexoUpdateSerialStatusSchema = z.object({
  status: z.enum(['Available', 'Suspended', 'Invalid']),
});

export const cubexoImportSerialsSchema = z.object({
  productId: objectIdString('product'),
  csv: z
    .string()
    .min(1, 'Upload a CSV file with at least one serial number')
    .max(500_000, 'CSV is too large'),
  maxRows: z.coerce.number().int().min(1).max(CUBEXO_MAX_SERIAL_IMPORT_ROWS).optional(),
});

export const cubexoSerialListQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  productId: optionalObjectId,
  status: z.enum(['all', ...CUBEXO_SERIAL_STATUSES]).optional().default('all'),
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
});

const dateQuery = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD')
  .optional();

export const cubexoRegistrationListQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  productId: optionalObjectId,
  status: z.enum(['all', ...CUBEXO_REGISTRATION_STATUSES]).optional().default('all'),
  dateFrom: dateQuery,
  dateTo: dateQuery,
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
export type CubexoRegistrationListQuery = z.infer<typeof cubexoRegistrationListQuerySchema>;

export const cubexoUpdateRegistrationSchema = z
  .object({
    customerName: requiredText('Full name', 120).optional(),
    phoneNumber: bdPhone.optional(),
    email: z
      .union([z.literal(''), z.string().trim().max(200).email('Enter a valid email address')])
      .optional(),
    purchaseDate: purchaseDateField.optional(),
    purchaseLocation: requiredText('Purchase location', 160).optional(),
    productModel: z
      .union([z.literal(''), z.string().trim().max(120, 'Product model cannot exceed 120 characters')])
      .optional(),
  })
  .refine((value) => Object.keys(value).some((key) => value[key as keyof typeof value] !== undefined), {
    message: 'Provide at least one field to update',
  });

export const cubexoUpdateRegistrationStatusSchema = z
  .object({
    registrationStatus: z.enum(CUBEXO_REGISTRATION_STATUSES),
    reason: z
      .union([z.literal(''), z.string().trim().max(500, 'Reason cannot exceed 500 characters')])
      .optional()
      .transform((value) => (value ? value : undefined)),
  })
  .superRefine((value, ctx) => {
    if (value.registrationStatus === 'Revoked' && !value.reason) {
      ctx.addIssue({
        code: 'custom',
        path: ['reason'],
        message: 'A reason is required when revoking a registration',
      });
    }
  });
export type CubexoRegistrationStatusUpdate = z.infer<typeof cubexoUpdateRegistrationStatusSchema>;
export type CubexoRegistrationStatusValue = CubexoRegistrationStatus;
