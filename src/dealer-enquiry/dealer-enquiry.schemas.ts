import { z } from 'zod';
import { DEALER_BUSINESS_TYPES, DEALER_ENQUIRY_STATUSES } from './dealer-enquiry.model';

/** A Bangladeshi mobile number, with or without the +88 prefix. */
const BD_MOBILE = /^(\+?88)?01[3-9]\d{8}$/;

const text = (label: string, max: number) =>
    z
        .string()
        .trim()
        .min(1, `${label} is required`)
        .max(max, `${label} cannot exceed ${max} characters`);

/**
 * `POST /api/dealer-enquiries`. Public, so every field is bounded. Unknown keys
 * (including `status`) are stripped by Zod and never reach the model.
 */
export const createDealerEnquirySchema = z.object({
    name: text('Name', 80),
    businessName: text('Business name', 120),
    phone: z.string().trim().regex(BD_MOBILE, 'Enter a valid mobile number'),
    email: z
        .union([z.literal(''), z.string().trim().max(160).email('Enter a valid email')])
        .optional(),
    district: text('District', 60),
    businessType: z.enum(DEALER_BUSINESS_TYPES),
    message: z.string().trim().max(1000, 'Message cannot exceed 1000 characters').optional(),
});

export const updateDealerEnquiryStatusSchema = z.object({
    status: z.enum(DEALER_ENQUIRY_STATUSES),
});

export const listDealerEnquiriesQuerySchema = z.object({
    status: z.enum(DEALER_ENQUIRY_STATUSES).optional(),
    page: z.coerce.number().int().min(1).max(10000).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateDealerEnquiryInput = z.infer<typeof createDealerEnquirySchema>;
