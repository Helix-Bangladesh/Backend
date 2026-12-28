import { Request, Response } from 'express';
import { isValidObjectId } from 'mongoose';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { sanitizeErrorMessage } from '../middleware/error.middleware';
import { recordActivity } from '../activity-log/activity-log.service';
import { buildPaginatedResult, getSkip } from '../utils/pagination';
import { PreOrder, PreOrderStatus } from './pre-order.model';
import type { CreatePreOrderInput } from './pre-order.schemas';

export const createPreOrder = async (req: Request, res: Response): Promise<void> => {
    try {
        const { consent: _consent, ...body } = req.body as CreatePreOrderInput;
        await PreOrder.create({
            ...body,
            email: body.email || undefined,
            note: body.note || undefined,
            quantity: body.quantity === '' || body.quantity === undefined ? 1 : body.quantity,
        });

        // Nothing stored is echoed back to an anonymous caller.
        res.status(201).json({ success: true, message: 'Pre-order request received' });
    } catch (error) {
        console.error('Error saving pre-order:', error);
        res.status(500).json({ success: false, message: 'Unable to send your pre-order request' });
    }
};

export const listPreOrders = async (req: Request, res: Response): Promise<void> => {
    try {
        const { status, page, limit } = req.query as unknown as {
            status?: PreOrderStatus;
            page: number;
            limit: number;
        };
        const filter = status ? { status } : {};
        const [items, total] = await Promise.all([
            PreOrder.find(filter).sort({ createdAt: -1 }).skip(getSkip({ page, limit })).limit(limit),
            PreOrder.countDocuments(filter),
        ]);

        res.status(200).json({ success: true, ...buildPaginatedResult(items, total, { page, limit }) });
    } catch (error) {
        console.error('Error listing pre-orders:', error);
        res.status(500).json({ success: false, message: 'Unable to load pre-orders' });
    }
};

export const updatePreOrderStatus = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
        const { status } = req.body as { status: PreOrderStatus };
        if (!isValidObjectId(req.params.id)) {
            res.status(400).json({ success: false, message: 'Invalid pre-order ID' });
            return;
        }

        const preOrder = await PreOrder.findById(req.params.id);

        if (!preOrder) {
            res.status(404).json({ success: false, message: 'Pre-order not found' });
            return;
        }

        const previous = preOrder.status;
        preOrder.status = status;
        await preOrder.save();

        await recordActivity(req, {
            action: 'STATUS_CHANGE',
            entityType: 'PRE_ORDER',
            entityId: String(preOrder.id),
            entityName: `${preOrder.product} · ${preOrder.name}`,
            description: `Changed pre-order status from ${previous} to ${status}`,
            before: { status: previous },
            after: { status },
        });

        res.status(200).json({ success: true, preOrder });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: sanitizeErrorMessage(error, 'Unable to update the pre-order'),
        });
    }
};
