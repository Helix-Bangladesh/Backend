import {
    DEFAULT_JUST_DROPPED_SETTINGS,
    JustDroppedSettings,
    JustDroppedSettingsValue,
} from './just-dropped.model';
import type { JustDroppedSettingsInput } from './just-dropped.schemas';

/** What the admin and the storefront receive. */
export type JustDroppedSettingsDto = JustDroppedSettingsValue;

const serialize = (settings: Partial<JustDroppedSettingsValue> | null): JustDroppedSettingsDto => ({
    singletonKey: 'just_dropped',
    productIds: [...(settings?.productIds ?? [])],
});

/** Reads the singleton, creating it with the defaults on first access. */
export const getJustDroppedSettings = async (): Promise<JustDroppedSettingsDto> => {
    const settings = await JustDroppedSettings.findOneAndUpdate(
        { singletonKey: 'just_dropped' },
        { $setOnInsert: DEFAULT_JUST_DROPPED_SETTINGS },
        { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true }
    )
        .lean()
        .exec();

    return serialize(settings);
};

export const normalizeJustDroppedPayload = (payload: unknown): JustDroppedSettingsValue => {
    const body = (payload ?? {}) as JustDroppedSettingsInput;

    // Repeated ids are dropped; order is kept because it is the display order.
    const productIds = Array.from(new Set((body.productIds ?? []).map((id) => id.toLowerCase())));

    return { singletonKey: 'just_dropped', productIds };
};

export const upsertJustDroppedSettings = async (payload: unknown): Promise<JustDroppedSettingsDto> => {
    const normalized = normalizeJustDroppedPayload(payload);

    const settings = await JustDroppedSettings.findOneAndUpdate(
        { singletonKey: 'just_dropped' },
        {
            $set: { productIds: normalized.productIds },
            $setOnInsert: { singletonKey: 'just_dropped' },
        },
        { returnDocument: 'after', upsert: true, runValidators: true, setDefaultsOnInsert: true }
    )
        .lean()
        .exec();

    return serialize(settings);
};
