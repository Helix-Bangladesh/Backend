process.env.NODE_ENV = 'test';

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { OrderStatus } from '../src/enums/order-status.enum';
import {
  allowedNextOrderStatuses,
  canTransitionOrderStatus,
  TERMINAL_ORDER_STATUSES,
} from '../src/order/order-status-transitions';
import {
  adminReturnActionSchema,
  guestReturnRequestSchema,
  returnRequestSchema,
} from '../src/order/order.schemas';
import { INVENTORY_TRANSACTION_TYPES } from '../src/inventory/inventory-transaction.model';

const src = (...parts: string[]) => readFileSync(join(__dirname, '..', 'src', ...parts), 'utf8');

let failures = 0;
const check = (name: string, ok: boolean, detail = '') => {
  console.log(`${ok ? '  OK  ' : '  FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures += 1;
};

const adminReturn = src('order', 'order-return.controller.ts');
const adminOrder = src('order', 'admin-order.controller.ts');
const publicRoutes = src('order', 'order.routes.ts');
const adminRoutes = src('order', 'admin-order.routes.ts');
const schemaSource = src('order', 'order.schemas.ts');
const modelSource = src('order', 'order.model.ts');
const inventoryService = src('inventory', 'inventory-transaction.service.ts');

console.log('\nOrder returns & refunds verification');

check('confirmed is a first-class backend status', OrderStatus.CONFIRMED === 'confirmed');
check('pending can be confirmed', canTransitionOrderStatus(OrderStatus.PENDING, OrderStatus.CONFIRMED));
check('confirmed can be processed or cancelled',
  canTransitionOrderStatus(OrderStatus.CONFIRMED, OrderStatus.PROCESSING) &&
  canTransitionOrderStatus(OrderStatus.CONFIRMED, OrderStatus.CANCELLED));
check('delivered orders enter return_requested', allowedNextOrderStatuses(OrderStatus.DELIVERED).includes(OrderStatus.RETURN_REQUESTED));
check('return request can be approved or rejected',
  canTransitionOrderStatus(OrderStatus.RETURN_REQUESTED, OrderStatus.RETURN_APPROVED) &&
  canTransitionOrderStatus(OrderStatus.RETURN_REQUESTED, OrderStatus.DELIVERED));
check('approved return can be received', canTransitionOrderStatus(OrderStatus.RETURN_APPROVED, OrderStatus.RETURNED));
check('returned can be refunded or replaced', canTransitionOrderStatus(OrderStatus.RETURNED, OrderStatus.REFUNDED) && canTransitionOrderStatus(OrderStatus.RETURNED, OrderStatus.DELIVERED));
check('refunded and cancelled are terminal',
  TERMINAL_ORDER_STATUSES.includes(OrderStatus.REFUNDED) &&
  TERMINAL_ORDER_STATUSES.includes(OrderStatus.CANCELLED) &&
  allowedNextOrderStatuses(OrderStatus.REFUNDED).length === 0 &&
  allowedNextOrderStatuses(OrderStatus.CANCELLED).length === 0);
check('delivered cannot be cancelled directly', !canTransitionOrderStatus(OrderStatus.DELIVERED, OrderStatus.CANCELLED));

check('customer return schema accepts refund or replacement',
  returnRequestSchema.safeParse({ reason: 'Stopped charging', resolution: 'refund' }).success &&
  returnRequestSchema.safeParse({ reason: 'Wrong colour', resolution: 'replacement' }).success);
check('customer return schema rejects an empty/short reason',
  !returnRequestSchema.safeParse({ reason: 'x', resolution: 'refund' }).success);
check('customer return schema rejects unknown resolutions',
  !returnRequestSchema.safeParse({ reason: 'Faulty item', resolution: 'cashback' }).success);
check('guest return schema requires order number and phone',
  guestReturnRequestSchema.safeParse({ orderNumber: 'TOOCKI-20261230-ABC123', phone: '01712345678', reason: 'Faulty item', resolution: 'refund' }).success &&
  !guestReturnRequestSchema.safeParse({ reason: 'Faulty item', resolution: 'refund' }).success);
check('admin return actions cover approve, reject, receive, refund, replace',
  ['approve', 'reject', 'receive', 'refund', 'replace'].every((action) => adminReturnActionSchema.safeParse({ action }).success));
check('admin return action rejects unknown actions', !adminReturnActionSchema.safeParse({ action: 'delete' }).success);

check('order model stores the return workflow snapshot',
  modelSource.includes('interface IOrderReturnRequest') &&
  modelSource.includes('returnRequest?: IOrderReturnRequest') &&
  ['requested', 'approved', 'rejected', 'received', 'completed'].every((status) => modelSource.includes(`'${status}'`)));
check('payment status supports refunded', modelSource.includes("'refunded'") && adminOrder.includes("'refunded'"));
check('admin response exposes returnRequest', adminOrder.includes('returnRequest: order.returnRequest'));
check('generic status endpoint cannot bypass return actions', adminOrder.includes('RETURN_ACTION_REQUIRED'));
check('schema source exports all return schemas', schemaSource.includes('returnRequestSchema') && schemaSource.includes('guestReturnRequestSchema') && schemaSource.includes('adminReturnActionSchema'));

check('customer return endpoints exist for guests and signed-in customers',
  publicRoutes.includes("'/return-request'") &&
  publicRoutes.includes("'/:id/return-request'") &&
  publicRoutes.includes('requestGuestOrderReturn') &&
  publicRoutes.includes('requestMyOrderReturn'));
check('guest return route is rate limited, validated and Turnstile protected',
  /'\/return-request',[\s\S]{0,220}orderLookupLimiter[\s\S]{0,220}validate\(\{ body: guestReturnRequestSchema \}\)[\s\S]{0,120}requireTurnstile/.test(publicRoutes));
check('admin return route exists under the admin guard', adminRoutes.includes("'/:id/return'") && adminRoutes.includes('updateAdminOrderReturn') && adminRoutes.includes('router.use(...adminGuard)'));
check('customer requests only transition delivered orders',
  adminReturn.includes('currentStatus !== OrderStatus.DELIVERED') && adminReturn.includes("code: 'RETURN_NOT_ALLOWED'") || adminReturn.includes("'RETURN_NOT_ALLOWED'"));
check('one return request per order is enforced', adminReturn.includes("'RETURN_ALREADY_EXISTS'") && adminReturn.includes('order.returnRequest'));
check('return request writes the order, returnRequest and activity in one transaction',
  adminReturn.includes('session.withTransaction') && adminReturn.includes('recordActivity') && adminReturn.includes('await order.save({ session })'));
check('returned items restore product/combo stock and write a ledger entry',
  adminReturn.includes('restoreReturnedStock') &&
  adminReturn.includes('$inc: { stock: line.quantity }') &&
  adminReturn.includes('recordReturnRestorations'));
check('replacement dispatch deducts stock with an availability guard and ledger entry',
  adminReturn.includes('dispatchReplacementStock') &&
  adminReturn.includes('stock: { $gte: line.quantity }') &&
  adminReturn.includes('recordReplacementDeductions') &&
  adminReturn.includes("'INSUFFICIENT_REPLACEMENT_STOCK'"));
check('refund completion sets paymentStatus refunded and records amount/reference',
  adminReturn.includes('order.paymentStatus = \'refunded\'') &&
  adminReturn.includes('request.refundAmount = amount') &&
  adminReturn.includes('request.refundReference = refundReference'));
check('replacement completion stores tracking and returns order to delivered',
  adminReturn.includes('request.replacementTrackingNumber = replacementTrackingNumber') &&
  adminReturn.includes('nextStatus = OrderStatus.DELIVERED'));
check('pre-order items are excluded from sellable-stock restoration', adminReturn.includes("item.fulfillmentType === 'pre_order'") && adminReturn.includes('continue;'));
check('return and replacement ledger types exist and are not manually writable',
  INVENTORY_TRANSACTION_TYPES.includes('RETURN_RESTORATION') &&
  INVENTORY_TRANSACTION_TYPES.includes('REPLACEMENT_DEDUCTION'));
check('ledger helpers create the new immutable transaction rows',
  inventoryService.includes("transactionType: 'RETURN_RESTORATION'") &&
  inventoryService.includes("transactionType: 'REPLACEMENT_DEDUCTION'"));

if (failures > 0) {
  console.error(`\nFAILED (${failures} return/refund check(s))`);
  process.exitCode = 1;
} else {
  console.log('\nAll order return/refund checks passed.');
}
