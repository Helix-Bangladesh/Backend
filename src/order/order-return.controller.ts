import mongoose from 'mongoose';
import { Response } from 'express';
import { Order, IOrderDocument } from './order.model';
import { OrderStatus } from '../enums/order-status.enum';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { normalizeBdMobile } from '../auth/guest.service';
import { recordActivity } from '../activity-log/activity-log.service';
import { Product } from '../product/product.model';
import { Combo } from '../combo/combo.model';
import {
  OrderItemStockLine,
  recordReplacementDeductions,
  recordReturnRestorations,
} from '../inventory/inventory-transaction.service';
import {
  adminReturnActionSchema,
  guestReturnRequestSchema,
  returnRequestSchema,
} from './order.schemas';
import { canTransitionOrderStatus } from './order-status-transitions';

type HttpError = Error & { statusCode?: number; code?: string };

const createHttpError = (statusCode: number, message: string, code?: string): HttpError => {
  const error = new Error(message) as HttpError;
  error.statusCode = statusCode;
  error.code = code;
  return error;
};

const readErrorMessage = (issues: Array<{ message?: string }> | undefined): string =>
  issues?.[0]?.message ?? 'Invalid return request';

const requireTransition = (from: OrderStatus, to: OrderStatus): void => {
  if (!canTransitionOrderStatus(from, to)) {
    throw createHttpError(
      409,
      `Order status cannot change from ${from} to ${to}`,
      'INVALID_STATUS_TRANSITION'
    );
  }
};

const regularReturnItems = (order: IOrderDocument): OrderItemStockLine[] => {
  const lines: OrderItemStockLine[] = [];

  for (const item of order.items) {
    // Pre-orders never deducted sellable stock, so returning one must not add stock.
    if (item.fulfillmentType === 'pre_order') continue;
    if (!mongoose.Types.ObjectId.isValid(item.sourceId)) {
      throw createHttpError(400, `Order item ${item.title} is missing a valid catalog reference`);
    }
    if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
      throw createHttpError(400, `Order item ${item.title} has an invalid quantity`);
    }
    lines.push({
      itemType: item.itemType,
      itemId: item.sourceId,
      quantity: item.quantity,
      variantLabel: item.variantLabel,
    });
  }

  return lines;
};

const restoreReturnedStock = async (
  order: IOrderDocument,
  actorId: string,
  session: mongoose.ClientSession
): Promise<OrderItemStockLine[]> => {
  const restored: OrderItemStockLine[] = [];

  for (const line of regularReturnItems(order)) {
    const updated =
      line.itemType === 'combo'
        ? await Combo.findByIdAndUpdate(
          line.itemId,
          { $inc: { stock: line.quantity } },
          { returnDocument: 'after', session }
        ).exec()
        : line.variantLabel
          ? await Product.findOneAndUpdate(
            { _id: line.itemId, 'sizeOptions.label': line.variantLabel },
            {
              $inc: {
                stock: line.quantity,
                'sizeOptions.$[variant].stock': line.quantity,
              },
            },
            {
              returnDocument: 'after',
              session,
              arrayFilters: [{ 'variant.label': line.variantLabel }],
            }
          ).exec()
          : await Product.findByIdAndUpdate(
            line.itemId,
            { $inc: { stock: line.quantity } },
            { returnDocument: 'after', session }
          ).exec();

    // A deleted catalog item has no inventory row to adjust; the refund/replacement
    // decision can still proceed without resurrecting it.
    if (updated) restored.push(line);
  }

  if (restored.length > 0) {
    await recordReturnRestorations(order._id.toString(), actorId, 'admin', restored, session);
  }

  return restored;
};

const dispatchReplacementStock = async (
  order: IOrderDocument,
  actorId: string,
  session: mongoose.ClientSession
): Promise<OrderItemStockLine[]> => {
  const deducted: OrderItemStockLine[] = [];

  for (const line of regularReturnItems(order)) {
    const updated =
      line.itemType === 'combo'
        ? await Combo.findOneAndUpdate(
          { _id: line.itemId, stock: { $gte: line.quantity } },
          { $inc: { stock: -line.quantity } },
          { returnDocument: 'after', session }
        ).exec()
        : line.variantLabel
          ? await Product.findOneAndUpdate(
            {
              _id: line.itemId,
              stock: { $gte: line.quantity },
              sizeOptions: { $elemMatch: { label: line.variantLabel, stock: { $gte: line.quantity } } },
            },
            {
              $inc: {
                stock: -line.quantity,
                'sizeOptions.$[variant].stock': -line.quantity,
              },
            },
            {
              returnDocument: 'after',
              session,
              arrayFilters: [{ 'variant.label': line.variantLabel }],
            }
          ).exec()
          : await Product.findOneAndUpdate(
            { _id: line.itemId, stock: { $gte: line.quantity } },
            { $inc: { stock: -line.quantity } },
            { returnDocument: 'after', session }
          ).exec();

    if (!updated) {
      const exists =
        line.itemType === 'combo'
          ? await Combo.exists({ _id: line.itemId }).session(session)
          : await Product.exists({ _id: line.itemId }).session(session);

      if (!exists) {
        throw createHttpError(404, 'The catalog item for this replacement no longer exists', 'REPLACEMENT_ITEM_MISSING');
      }

      throw createHttpError(409, 'Insufficient stock to dispatch this replacement', 'INSUFFICIENT_REPLACEMENT_STOCK');
    }

    deducted.push(line);
  }

  if (deducted.length > 0) {
    await recordReplacementDeductions(order._id.toString(), actorId, 'admin', deducted, session);
  }

  return deducted;
};

const submitReturnRequest = async (
  order: IOrderDocument,
  input: { reason: string; details?: string; resolution: 'refund' | 'replacement' },
  source: 'customer' | 'guest',
  req: AuthenticatedRequest,
  session: mongoose.ClientSession
): Promise<IOrderDocument> => {
  const currentStatus = order.orderStatus ?? OrderStatus.PENDING;

  if (currentStatus !== OrderStatus.DELIVERED) {
    throw createHttpError(409, 'A return can only be requested after the order is delivered', 'RETURN_NOT_ALLOWED');
  }
  if (order.returnRequest) {
    throw createHttpError(409, 'A return request already exists for this order', 'RETURN_ALREADY_EXISTS');
  }

  const requestedBy = order.user;
  order.returnRequest = {
    reason: input.reason,
    details: input.details || undefined,
    resolution: input.resolution,
    status: 'requested',
    source,
    requestedAt: new Date(),
    requestedBy,
  };
  order.orderStatus = OrderStatus.RETURN_REQUESTED;
  await order.save({ session });

  await recordActivity(req, {
    actor: { id: requestedBy.toString(), role: 'user' },
    action: 'STATUS_CHANGE',
    entityType: 'ORDER',
    entityId: order._id.toString(),
    entityName: order.orderNumber,
    description: `Return requested for order ${order.orderNumber}`,
    before: { orderStatus: currentStatus },
    after: {
      orderStatus: order.orderStatus,
      returnStatus: order.returnRequest.status,
      resolution: order.returnRequest.resolution,
    },
    metadata: { source },
    session,
  });

  return order;
};

export const requestMyOrderReturn = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const userId = req.user?.id;
  const rawId = req.params.id;
  const orderId = Array.isArray(rawId) ? rawId[0] : rawId;

  if (!userId) {
    res.status(401).json({ success: false, message: 'Not authorized' });
    return;
  }
  if (!orderId || !mongoose.Types.ObjectId.isValid(orderId)) {
    res.status(400).json({ success: false, message: 'Invalid order ID' });
    return;
  }

  const parsed = returnRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: readErrorMessage(parsed.error.issues) });
    return;
  }

  const session = await mongoose.startSession();
  try {
    const updatedOrder = await session.withTransaction(async () => {
      const order = await Order.findOne({ _id: orderId, user: userId }).session(session).exec();
      if (!order) throw createHttpError(404, 'Order not found');
      return submitReturnRequest(order, parsed.data, 'customer', req, session);
    });

    res.status(200).json({ success: true, message: 'Return request submitted', order: updatedOrder });
  } catch (error) {
    respondWithError(res, error, '[requestMyOrderReturn]');
  } finally {
    await session.endSession();
  }
};

export const requestGuestOrderReturn = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const parsed = guestReturnRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: readErrorMessage(parsed.error.issues) });
    return;
  }

  const mobile = normalizeBdMobile(parsed.data.phone);
  if (!mobile) {
    res.status(400).json({
      success: false,
      message: 'Enter a valid Bangladeshi mobile number, for example 01712345678',
      code: 'invalid_phone',
    });
    return;
  }

  const orderNumber = parsed.data.orderNumber.toUpperCase();
  const session = await mongoose.startSession();
  try {
    const updatedOrder = await session.withTransaction(async () => {
      const order = await Order.findOne({ orderNumber, 'shippingAddress.phone': mobile }).session(session).exec();
      if (!order) throw createHttpError(404, 'No order found with these details');
      return submitReturnRequest(order, parsed.data, 'guest', req, session);
    });

    res.status(200).json({ success: true, message: 'Return request submitted', order: updatedOrder });
  } catch (error) {
    respondWithError(res, error, '[requestGuestOrderReturn]');
  } finally {
    await session.endSession();
  }
};

export const updateAdminOrderReturn = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const rawId = req.params.id;
  const orderId = Array.isArray(rawId) ? rawId[0] : rawId;
  const actorId = req.user?.id;

  if (!orderId || !mongoose.Types.ObjectId.isValid(orderId)) {
    res.status(400).json({ success: false, message: 'Invalid order ID' });
    return;
  }
  if (!actorId) {
    res.status(401).json({ success: false, message: 'Not authorized' });
    return;
  }

  const parsed = adminReturnActionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: readErrorMessage(parsed.error.issues) });
    return;
  }

  const { action, note, refundAmount, refundReference, replacementTrackingNumber } = parsed.data;
  const session = await mongoose.startSession();

  try {
    const updatedOrder = await session.withTransaction(async () => {
      const order = await Order.findById(orderId).session(session).exec();
      if (!order) throw createHttpError(404, 'Order not found');

      const request = order.returnRequest;
      const currentStatus = order.orderStatus ?? OrderStatus.PENDING;
      const actorObjectId = new mongoose.Types.ObjectId(actorId);
      const now = new Date();
      let nextStatus: OrderStatus;
      let description: string;
      const previousReturnStatus = request.status;
      let metadata: Record<string, unknown> = {};

      if (!request) {
        throw createHttpError(409, 'This order has no return request', 'RETURN_REQUEST_MISSING');
      }

      switch (action) {
        case 'approve': {
          if (request.status !== 'requested') {
            throw createHttpError(409, 'Only a pending return request can be approved', 'INVALID_RETURN_STATE');
          }
          nextStatus = OrderStatus.RETURN_APPROVED;
          requireTransition(currentStatus, nextStatus);
          if (parsed.data.resolution) request.resolution = parsed.data.resolution;
          request.status = 'approved';
          request.reviewedAt = now;
          request.reviewedBy = actorObjectId;
          request.reviewNote = note || undefined;
          description = `Approved return for order ${order.orderNumber}`;
          metadata = { resolution: request.resolution };
          break;
        }
        case 'reject': {
          if (request.status !== 'requested' && request.status !== 'approved') {
            throw createHttpError(409, 'This return request can no longer be rejected', 'INVALID_RETURN_STATE');
          }
          nextStatus = OrderStatus.DELIVERED;
          requireTransition(currentStatus, nextStatus);
          request.status = 'rejected';
          request.reviewedAt = now;
          request.reviewedBy = actorObjectId;
          request.reviewNote = note || undefined;
          description = `Rejected return for order ${order.orderNumber}`;
          break;
        }
        case 'receive': {
          if (request.status !== 'approved' || currentStatus !== OrderStatus.RETURN_APPROVED) {
            throw createHttpError(409, 'Approve the return request before marking the item as returned', 'INVALID_RETURN_STATE');
          }
          nextStatus = OrderStatus.RETURNED;
          requireTransition(currentStatus, nextStatus);
          const restoredLines = await restoreReturnedStock(order, actorId, session);
          request.status = 'received';
          request.receivedAt = now;
          request.restockedAt = now;
          request.stockRestoredLines = restoredLines.length;
          description = `Marked return received for order ${order.orderNumber}`;
          metadata = { restoredStockLineCount: restoredLines.length };
          break;
        }
        case 'refund': {
          if (request.status !== 'received' || currentStatus !== OrderStatus.RETURNED) {
            throw createHttpError(409, 'The returned item must be received before a refund can be completed', 'INVALID_RETURN_STATE');
          }
          nextStatus = OrderStatus.REFUNDED;
          requireTransition(currentStatus, nextStatus);
          const amount = refundAmount ?? order.totalAmount;
          if (amount > order.totalAmount) {
            throw createHttpError(400, 'Refund amount cannot exceed the order total', 'REFUND_AMOUNT_EXCEEDS_TOTAL');
          }
          request.resolution = 'refund';
          request.status = 'completed';
          request.completedAt = now;
          request.refundAmount = amount;
          request.refundReference = refundReference || undefined;
          if (note) request.reviewNote = note;
          order.paymentStatus = 'refunded';
          description = `Completed refund for order ${order.orderNumber}`;
          metadata = { refundAmount: amount };
          break;
        }
        case 'replace': {
          if (request.status !== 'received' || currentStatus !== OrderStatus.RETURNED) {
            throw createHttpError(409, 'The returned item must be received before a replacement can be dispatched', 'INVALID_RETURN_STATE');
          }
          nextStatus = OrderStatus.DELIVERED;
          requireTransition(currentStatus, nextStatus);
          const deductedLines = await dispatchReplacementStock(order, actorId, session);
          request.resolution = 'replacement';
          request.status = 'completed';
          request.completedAt = now;
          request.replacementTrackingNumber = replacementTrackingNumber || undefined;
          if (note) request.reviewNote = note;
          description = `Completed replacement for order ${order.orderNumber}`;
          metadata = { replacementStockLineCount: deductedLines.length };
          break;
        }
        default:
          throw createHttpError(400, 'Unsupported return action');
      }

      order.orderStatus = nextStatus;
      await order.save({ session });

      await recordActivity(req, {
        action: 'STATUS_CHANGE',
        entityType: 'ORDER',
        entityId: order._id.toString(),
        entityName: order.orderNumber,
        description,
        before: { orderStatus: currentStatus, returnStatus: previousReturnStatus },
        after: { orderStatus: nextStatus, returnStatus: request.status, resolution: request.resolution },
        metadata,
        session,
      });

      return order;
    });

    res.status(200).json({
      success: true,
      message: 'Return request updated successfully',
      order: updatedOrder,
    });
  } catch (error) {
    respondWithError(res, error, '[updateAdminOrderReturn]');
  } finally {
    await session.endSession();
  }
};

function respondWithError(res: Response, error: unknown, scope: string): void {
  const httpError = error as HttpError;
  const transactionUnsupported =
    error instanceof Error &&
    /transaction numbers are only allowed|replica set|mongos|Transaction numbers/i.test(error.message);

  if (transactionUnsupported) {
    res.status(503).json({
      success: false,
      message: 'The current database topology cannot process returns safely. A replica set is required.',
    });
    return;
  }
  if (httpError.statusCode) {
    res.status(httpError.statusCode).json({
      success: false,
      message: httpError.message,
      code: httpError.code,
    });
    return;
  }

  console.error(scope, error);
  res.status(500).json({ success: false, message: 'Internal server error' });
}
