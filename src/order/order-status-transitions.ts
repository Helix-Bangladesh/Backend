import { OrderStatus } from '../enums/order-status.enum';

/**
 * Allowed order-status transitions.
 *
 * Fulfilment:
 *   pending    -> confirmed | cancelled
 *   confirmed  -> processing | cancelled
 *   processing -> shipped | cancelled
 *   shipped    -> delivered
 *
 * Returns and refunds (driven by the return endpoints, not the generic status PATCH):
 *   delivered       -> return_requested
 *   return_requested -> return_approved | returned | delivered
 *   return_approved -> returned | delivered
 *   returned        -> refunded | delivered (replacement completed)
 *   refunded, cancelled -> terminal
 *
 * `return_requested` and `return_approved` cover customer requests and admin
 * approval. `returned` means the parcel is physically back and stock has been
 * restored. `refunded` is terminal; a replacement completes back at `delivered`.
 */
const ALLOWED_TRANSITIONS: Readonly<Record<OrderStatus, readonly OrderStatus[]>> = {
  [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
  [OrderStatus.CONFIRMED]: [OrderStatus.PROCESSING, OrderStatus.CANCELLED],
  [OrderStatus.PROCESSING]: [OrderStatus.SHIPPED, OrderStatus.CANCELLED],
  [OrderStatus.SHIPPED]: [OrderStatus.DELIVERED],
  [OrderStatus.DELIVERED]: [OrderStatus.RETURN_REQUESTED],
  [OrderStatus.RETURN_REQUESTED]: [OrderStatus.RETURN_APPROVED, OrderStatus.RETURNED, OrderStatus.DELIVERED],
  [OrderStatus.RETURN_APPROVED]: [OrderStatus.RETURNED, OrderStatus.DELIVERED],
  [OrderStatus.RETURNED]: [OrderStatus.REFUNDED, OrderStatus.DELIVERED],
  [OrderStatus.REFUNDED]: [],
  [OrderStatus.CANCELLED]: [],
};

/**
 * True when `from -> to` is a legal progression.
 *
 * `from === to` returns false: the caller treats a no-op write separately (it is
 * an idempotent re-send, not a transition), and folding the two together would
 * hide that distinction here.
 */
export const canTransitionOrderStatus = (from: OrderStatus, to: OrderStatus): boolean =>
  ALLOWED_TRANSITIONS[from].includes(to);

/** The legal next statuses from `from`, in declaration order. */
export const allowedNextOrderStatuses = (from: OrderStatus): readonly OrderStatus[] =>
  ALLOWED_TRANSITIONS[from];

/** Statuses with no outgoing transition. Kept explicit so a new enum member fails loudly. */
export const TERMINAL_ORDER_STATUSES: readonly OrderStatus[] = [
  OrderStatus.REFUNDED,
  OrderStatus.CANCELLED,
];

/** Statuses that are driven by the dedicated return/refund endpoints. */
export const RETURN_LIFECYCLE_ORDER_STATUSES: readonly OrderStatus[] = [
  OrderStatus.RETURN_REQUESTED,
  OrderStatus.RETURN_APPROVED,
  OrderStatus.RETURNED,
  OrderStatus.REFUNDED,
];

/** Every status that appears in the matrix, for exhaustiveness checks in tests. */
export const ORDER_STATUS_MATRIX_KEYS: readonly OrderStatus[] = Object.values(OrderStatus);
