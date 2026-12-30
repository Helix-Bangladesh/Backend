import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import {
  buildActivityChanges,
  recordActivity,
  resolveUpdateAction,
} from '../activity-log/activity-log.service';
import {
  getHomePromiseBarSettings,
  upsertHomePromiseBarSettings,
} from './home-promise-bar.service';
import type { HomePromiseBarSettingsInput } from './home-promise-bar.schemas';

export const getPublicHomePromiseBar = async (_req: Request, res: Response): Promise<void> => {
  const settings = await getHomePromiseBarSettings();

  res.json({
    success: true,
    promiseBar: {
      enabled: settings.enabled,
      imageUrl: settings.imageUrl,
      mobileImageUrl: settings.mobileImageUrl,
      altText: settings.altText,
    },
  });
};

export const getAdminHomePromiseBar = async (
  _req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  const settings = await getHomePromiseBarSettings();
  res.json({ success: true, settings });
};

export const updateAdminHomePromiseBar = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const previousSettings = await getHomePromiseBarSettings();
    const settings = await upsertHomePromiseBarSettings(
      req.body as HomePromiseBarSettingsInput
    );
    const changes = buildActivityChanges(
      previousSettings as unknown as Record<string, unknown>,
      settings as unknown as Record<string, unknown>
    );

    if (changes.changedFields.length > 0) {
      await recordActivity(req, {
        action: resolveUpdateAction(changes.changedFields),
        entityType: 'SETTINGS',
        entityId: 'home-promise-bar',
        entityName: 'Home promise bar',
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

    console.error('[updateAdminHomePromiseBar]', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};
