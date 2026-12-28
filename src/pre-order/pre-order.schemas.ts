import { z } from 'zod';
import { PRE_ORDER_MAX_QUANTITY, PRE_ORDER_STATUSES } from './pre-order.model';

/** A Bangladeshi mobile number, with or without the +88 prefix. */
const BD_MOBILE = /^(\+?88)?01[3-9]\d{8}$/;

const text = (label: string, max: number) =>
    z
        .string()
        .trim()
        .min(1, `${label} is required`)
        .max(max, `${label} cannot exceed ${max} characters`);

/**
 * `POST /api/pre-orders`. Public, so every field is bounded. Unknown keys
 * (including `status`) are stripped by Zod and never reach the model.
 */
export const createPreOrderSchema = z.object({
    name: text('Name', 80),
    mobile: z.string().trim().regex(BD_MOBILE, 'Enter a valid mobile number'),
    email: z
        .union([z.literal(''), z.string().trim().max(160).email('Enter a valid email')])
        .optional(),
    product: text('Product', 120),
    // A select sends a string; empty means one piece.
    quantity: z.union([z.literal(''), z.coerce.number().int().min(1).max(PRE_ORDER_MAX_QUANTITY)]).optional(),
    note: z.string().trim().max(500, 'Note cannot exceed 500 characters').optional(),
    // Sent only by a ticked checkbox, so it must be present.
    consent: z.literal('on', { message: 'Please allow us to contact you about this pre-order' }),
});

export const updatePreOrderStatusSchema = z.object({
    status: z.enum(PRE_ORDER_STATUSES),
});

export const listPreOrdersQuerySchema = z.object({
    status: z.enum(PRE_ORDER_STATUSES).optional(),
    page: z.coerce.number().int().min(1).max(10000).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreatePreOrderInput = z.infer<typeof createPreOrderSchema>;
