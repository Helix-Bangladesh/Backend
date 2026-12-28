import { Request, Response } from 'express';
import { isValidObjectId } from 'mongoose';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { sanitizeErrorMessage } from '../middleware/error.middleware';
import { recordActivity } from '../activity-log/activity-log.service';
import { buildPaginatedResult, getSkip } from '../utils/pagination';
import { WarrantyRegistration, WarrantyStatus } from './warranty-registration.model';
import type { CreateWarrantyRegistrationInput } from './warranty-registration.schemas';

export const createWarrantyRegistration = async (req: Request, res: Response): Promise<void> => {
    try {
        const { consent: _consent, ...body } = req.body as CreateWarrantyRegistrationInput;
        await WarrantyRegistration.create({
            ...body,
            email: body.email || undefined,
            modelNumber: body.modelNumber || undefined,
            recommendScore: body.recommendScore === '' ? undefined : body.recommendScore,
            marketingConsent: body.marketingConsent === 'on',
        });

        // Nothing stored is echoed back to an anonymous caller.
        res.status(201).json({ success: true, message: 'Registration received' });
    } catch (error) {
        console.error('Error saving warranty registration:', error);
        res.status(500).json({ success: false, message: 'Unable to save your registration' });
    }
};

export const listWarrantyRegistrations = async (req: Request, res: Response): Promise<void> => {
    try {
        const { status, page, limit } = req.query as unknown as {
            status?: WarrantyStatus;
            page: number;
            limit: number;
        };
        const filter = status ? { status } : {};
        const [items, total] = await Promise.all([
            WarrantyRegistration.find(filter).sort({ createdAt: -1 }).skip(getSkip({ page, limit })).limit(limit),
            WarrantyRegistration.countDocuments(filter),
        ]);

        res.status(200).json({ success: true, ...buildPaginatedResult(items, total, { page, limit }) });
    } catch (error) {
        console.error('Error listing warranty registrations:', error);
        res.status(500).json({ success: false, message: 'Unable to load warranty registrations' });
    }
};

export const updateWarrantyRegistrationStatus = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
        const { status } = req.body as { status: WarrantyStatus };
        if (!isValidObjectId(req.params.id)) {
            res.status(400).json({ success: false, message: 'Invalid registration ID' });
            return;
        }

        const registration = await WarrantyRegistration.findById(req.params.id);

        if (!registration) {
            res.status(404).json({ success: false, message: 'Registration not found' });
            return;
        }

        const previous = registration.status;
        registration.status = status;
        await registration.save();

        await recordActivity(req, {
            action: 'STATUS_CHANGE',
            entityType: 'WARRANTY_REGISTRATION',
            entityId: String(registration.id),
            entityName: `${registration.product} · ${registration.name}`,
            description: `Changed warranty registration status from ${previous} to ${status}`,
            before: { status: previous },
            after: { status },
        });

        res.status(200).json({ success: true, registration });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: sanitizeErrorMessage(error, 'Unable to update the registration'),
        });
    }
};
