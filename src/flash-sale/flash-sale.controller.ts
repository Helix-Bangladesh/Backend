import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import {
    buildActivityChanges,
    recordActivity,
    resolveUpdateAction,
} from '../activity-log/activity-log.service';
import { getFlashSaleSettings, upsertFlashSaleSettings } from './flash-sale.service';
import type { FlashSaleSettingsInput } from './flash-sale.schemas';

/** Storefront: the sale's schedule and chosen products. */
export const getPublicFlashSale = async (_req: Request, res: Response): Promise<void> => {
    const settings = await getFlashSaleSettings();

    res.json({
        success: true,
        flashSale: {
            enabled: settings.enabled,
            title: settings.title,
            startsAt: settings.startsAt,
            endsAt: settings.endsAt,
            productIds: settings.productIds,
            dealProductId: settings.dealProductId,
        },
    });
};

export const getAdminFlashSale = async (
    _req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    const settings = await getFlashSaleSettings();
    res.json({ success: true, settings });
};

export const updateAdminFlashSale = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    try {
        const previous = await getFlashSaleSettings();
        const settings = await upsertFlashSaleSettings(req.body as FlashSaleSettingsInput);

        const changes = buildActivityChanges(
            previous as unknown as Record<string, unknown>,
            settings as unknown as Record<string, unknown>
        );

        if (changes.changedFields.length > 0) {
            await recordActivity(req, {
                action: resolveUpdateAction(changes.changedFields),
                entityType: 'SETTINGS',
                entityId: 'flash-sale',
                entityName: 'Flash sale',
                before: changes.before,
                after: changes.after,
                metadata: { changedFields: changes.changedFields },
            });
        }

        res.json({ success: true, settings });
    } catch (error) {
        const err = error as { statusCode?: number; message?: string; code?: string };

        if (err.statusCode === 400) {
            res.status(400).json({ success: false, message: err.message, code: err.code });
            return;
        }

        console.error('[updateAdminFlashSale]', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
};
