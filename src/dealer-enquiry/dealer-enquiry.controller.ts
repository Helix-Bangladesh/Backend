import { Request, Response } from 'express';
import { isValidObjectId } from 'mongoose';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { sanitizeErrorMessage } from '../middleware/error.middleware';
import { recordActivity } from '../activity-log/activity-log.service';
import { buildPaginatedResult, getSkip } from '../utils/pagination';
import { DealerEnquiry, DealerEnquiryStatus } from './dealer-enquiry.model';
import type { CreateDealerEnquiryInput } from './dealer-enquiry.schemas';

export const createDealerEnquiry = async (req: Request, res: Response): Promise<void> => {
    try {
        const body = req.body as CreateDealerEnquiryInput;
        await DealerEnquiry.create({ ...body, email: body.email || undefined });

        // Nothing stored is echoed back to an anonymous caller.
        res.status(201).json({ success: true, message: 'Enquiry received' });
    } catch (error) {
        console.error('Error saving dealer enquiry:', error);
        res.status(500).json({ success: false, message: 'Unable to send your enquiry' });
    }
};

export const listDealerEnquiries = async (req: Request, res: Response): Promise<void> => {
    try {
        const { status, page, limit } = req.query as unknown as {
            status?: DealerEnquiryStatus;
            page: number;
            limit: number;
        };
        const filter = status ? { status } : {};
        const [items, total] = await Promise.all([
            DealerEnquiry.find(filter).sort({ createdAt: -1 }).skip(getSkip({ page, limit })).limit(limit),
            DealerEnquiry.countDocuments(filter),
        ]);

        res.status(200).json({ success: true, ...buildPaginatedResult(items, total, { page, limit }) });
    } catch (error) {
        console.error('Error listing dealer enquiries:', error);
        res.status(500).json({ success: false, message: 'Unable to load dealer enquiries' });
    }
};

export const updateDealerEnquiryStatus = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
        const { status } = req.body as { status: DealerEnquiryStatus };
        if (!isValidObjectId(req.params.id)) {
            res.status(400).json({ success: false, message: 'Invalid enquiry ID' });
            return;
        }

        const enquiry = await DealerEnquiry.findById(req.params.id);

        if (!enquiry) {
            res.status(404).json({ success: false, message: 'Enquiry not found' });
            return;
        }

        const previous = enquiry.status;
        enquiry.status = status;
        await enquiry.save();

        await recordActivity(req, {
            action: 'STATUS_CHANGE',
            entityType: 'DEALER_ENQUIRY',
            entityId: String(enquiry.id),
            entityName: enquiry.businessName,
            description: `Changed dealer enquiry status from ${previous} to ${status}`,
            before: { status: previous },
            after: { status },
        });

        res.status(200).json({ success: true, enquiry });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: sanitizeErrorMessage(error, 'Unable to update the enquiry'),
        });
    }
};
