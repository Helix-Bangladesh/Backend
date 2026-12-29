import { z } from 'zod';
import { OBJECT_ID_PATTERN, numericField } from '../utils/validation';

/**
 * Per-item quantity ceiling. The real limit on how much a customer can buy is
 * stock or pre-order capacity, which the controller reports as a 409; this is a
 * sanity bound that only rejects absurd values.
 */
export const MAX_ORDER_ITEM_QUANTITY = 999;

/**
 * Item shape, including the `itemId` FORMAT — a malformed id previously reached
 * `Product.findById()`, threw a Mongoose CastError with no `statusCode`, and
 * surfaced as a 500. Rejecting it here turns that into a clean 400.
 */
const orderItemSchema = z
    .object({
        // `productId` is an accepted alias: the cart may send either.
        itemId: z.string().regex(OBJECT_ID_PATTERN, 'Invalid item id').optional(),
        productId: z.string().regex(OBJECT_ID_PATTERN, 'Invalid item id').optional(),
        itemType: z.enum(['product', 'combo']),
        variantLabel: z.string().trim().min(1).max(80).optional(),
        quantity: numericField(z.coerce.number().int().positive().max(MAX_ORDER_ITEM_QUANTITY)),
    })
    .refine((item) => item.itemId !== undefined || item.productId !== undefined, {
        message: 'itemId is required',
        path: ['itemId'],
    });

/**
 * Shape only — every field is an optional string.
 *
 * Required-field semantics stay with `validateAndNormalizeShippingAddress`, so
 * its specific message and `code: 'invalid_shipping_address'` survive. It also
 * computes `deliveryZone` itself, which is why the client's zone is not
 * accepted here.
 */
const orderShippingAddressSchema = z.object({
    name: z.string().optional(),
    phone: z.string().optional(),
    division: z.string().optional(),
    district: z.string().optional(),
    area: z.string().optional(),
    thana: z.string().optional(),
    address: z.string().optional(),
    detailedAddress: z.string().optional(),
    fullAddress: z.string().optional(),
    landmark: z.string().optional(),
    addressId: z.string().optional(),
});

/**
 * `items` is deliberately NOT `.min(1)`: an empty array is left to the
 * controller so its "Order items are required" message survives.
 *
 * `title`, `price` and `thumbnail` are intentionally absent (as is the shipping
 * address's `deliveryZone`) — the server derives all of them, so accepting them
 * would only let a client suggest a price or a delivery zone.
 *
 * `couponCode` and `quoteFingerprint` MUST stay: the controller reads both, and
 * `quoteFingerprint` feeds a mismatch check that rejects the order.
 *
 * `idempotencyKey` is the client's retry token (P1.3, R1). Optional so an older
 * client keeps working; honoured when present, and the clients send it from the
 * same release. Validated as a UUID because it is a generated token, not a
 * user-facing value — anything else is a bug on the caller's side.
 */
export const createOrderSchema = z.object({
    items: z.array(orderItemSchema),
    shippingAddress: orderShippingAddressSchema.optional(),
    addressId: z.string().min(1).optional(),
    paymentMethod: z.enum(['cash_on_delivery']).optional(),
    couponCode: z.string().optional(),
    quoteFingerprint: z.string().optional(),
    idempotencyKey: z.string().uuid().optional(),
});

/**
 * Guest checkout: the same order, but the address is required (it carries the
 * buyer's name and phone) and there is no saved-address id to point at.
 */
export const createGuestOrderSchema = createOrderSchema
    .omit({ addressId: true, shippingAddress: true })
    .extend({ shippingAddress: orderShippingAddressSchema });

/** Order number plus the phone it was placed with. */
export const trackOrderSchema = z.object({
    orderNumber: z.string().trim().min(6).max(40),
    phone: z.string().trim().min(6).max(20),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;


export const returnRequestSchema = z.object({
    reason: z.string().trim().min(3, 'Please describe the reason for the return').max(500),
    details: z.string().trim().max(1000).optional(),
    resolution: z.enum(['refund', 'replacement']).default('refund'),
});

export const guestReturnRequestSchema = returnRequestSchema.extend({
    orderNumber: z.string().trim().min(6).max(40),
    phone: z.string().trim().min(6).max(20),
});

export const adminReturnActionSchema = z.object({
    action: z.enum(['approve', 'reject', 'receive', 'refund', 'replace']),
    resolution: z.enum(['refund', 'replacement']).optional(),
    note: z.string().trim().max(1000).optional(),
    refundAmount: z.coerce.number().min(0).optional(),
    refundReference: z.string().trim().max(120).optional(),
    replacementTrackingNumber: z.string().trim().max(120).optional(),
});

export type ReturnRequestInput = z.infer<typeof returnRequestSchema>;
export type GuestReturnRequestInput = z.infer<typeof guestReturnRequestSchema>;
export type AdminReturnActionInput = z.infer<typeof adminReturnActionSchema>;
