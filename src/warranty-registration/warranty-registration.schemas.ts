import { z } from 'zod';
import {
    WARRANTY_PLACES,
    WARRANTY_PRODUCTS,
    WARRANTY_STATUSES,
} from './warranty-registration.model';

/** A Bangladeshi mobile number, with or without the +88 prefix. */
const BD_MOBILE = /^(\+?88)?01[3-9]\d{8}$/;
const DAY = 24 * 60 * 60 * 1000;

const text = (label: string, max: number) =>
    z
        .string()
        .trim()
        .min(1, `${label} is required`)
        .max(max, `${label} cannot exceed ${max} characters`);

/** `YYYY-MM-DD` (what a date input sends), a real date, not in the future, not over 10 years old. */
const purchaseDate = z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Enter the purchase date')
    .transform((value) => new Date(`${value}T00:00:00.000Z`))
    .refine((date) => !Number.isNaN(date.getTime()), 'Enter a valid purchase date')
    .refine((date) => date.getTime() <= Date.now() + DAY, 'The purchase date cannot be in the future')
    .refine((date) => date.getTime() >= Date.now() - 3650 * DAY, 'The purchase date is too old');

/**
 * `POST /api/warranty-registrations`. Public, so every field is bounded. Unknown
 * keys (including `status`) are stripped by Zod and never reach the model.
 */
export const createWarrantyRegistrationSchema = z.object({
    name: text('Name', 80),
    mobile: z.string().trim().regex(BD_MOBILE, 'Enter a valid mobile number'),
    email: z
        .union([z.literal(''), z.string().trim().max(160).email('Enter a valid email')])
        .optional(),
    product: z.enum(WARRANTY_PRODUCTS),
    modelNumber: z.string().trim().max(80, 'Model cannot exceed 80 characters').optional(),
    purchaseDate,
    place: z.enum(WARRANTY_PLACES),
    // 1 to 10, or empty when the customer skips it (a select sends a string).
    recommendScore: z
        .union([z.literal(''), z.coerce.number().int().min(1).max(10)])
        .optional(),
    // A ticked checkbox sends 'on'; unticked sends nothing.
    marketingConsent: z.literal('on').optional(),
    // Sent only by a ticked checkbox, so it must be present.
    consent: z.literal('on', { message: 'Please allow us to contact you about this registration' }),
});

export const updateWarrantyStatusSchema = z.object({
    status: z.enum(WARRANTY_STATUSES),
});

export const listWarrantyRegistrationsQuerySchema = z.object({
    status: z.enum(WARRANTY_STATUSES).optional(),
    page: z.coerce.number().int().min(1).max(10000).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateWarrantyRegistrationInput = z.infer<typeof createWarrantyRegistrationSchema>;
