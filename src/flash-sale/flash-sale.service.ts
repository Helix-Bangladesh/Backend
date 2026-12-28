import {
    DEFAULT_FLASH_SALE_SETTINGS,
    FlashSaleSettings,
    FlashSaleSettingsValue,
} from './flash-sale.model';
import type { FlashSaleSettingsInput } from './flash-sale.schemas';

type HttpError = Error & { statusCode?: number; code?: string };

const flashSaleError = (message: string, code: string): HttpError => {
    const error = new Error(message) as HttpError;
    error.statusCode = 400;
    error.code = code;
    return error;
};

/** What the admin and the storefront receive: dates as ISO strings. */
export type FlashSaleSettingsDto = Omit<FlashSaleSettingsValue, 'startsAt' | 'endsAt'> & {
    startsAt: string | null;
    endsAt: string | null;
};

const toIso = (value: Date | string | null | undefined): string | null =>
    value ? new Date(value).toISOString() : null;

const serialize = (settings: Partial<FlashSaleSettingsValue> | null): FlashSaleSettingsDto => ({
    singletonKey: 'flash_sale',
    enabled: settings?.enabled ?? DEFAULT_FLASH_SALE_SETTINGS.enabled,
    title: settings?.title ?? DEFAULT_FLASH_SALE_SETTINGS.title,
    startsAt: toIso(settings?.startsAt),
    endsAt: toIso(settings?.endsAt),
    productIds: [...(settings?.productIds ?? [])],
    dealProductId: settings?.dealProductId ?? null,
});

/** Reads the singleton, creating it with the defaults on first access. */
export const getFlashSaleSettings = async (): Promise<FlashSaleSettingsDto> => {
    const settings = await FlashSaleSettings.findOneAndUpdate(
        { singletonKey: 'flash_sale' },
        { $setOnInsert: DEFAULT_FLASH_SALE_SETTINGS },
        { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true }
    )
        .lean()
        .exec();

    return serialize(settings);
};

const parseDate = (value: string | null | undefined): Date | null => {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
};

export const normalizeFlashSalePayload = (payload: unknown): FlashSaleSettingsValue => {
    const body = (payload ?? {}) as FlashSaleSettingsInput;

    const startsAt = parseDate(body.startsAt);
    const endsAt = parseDate(body.endsAt);

    if (startsAt && endsAt && endsAt.getTime() <= startsAt.getTime()) {
        throw flashSaleError('The sale must end after it starts', 'invalid_flash_sale_dates');
    }

    // Repeated ids are dropped; order is kept because it is the display order.
    const productIds = Array.from(new Set((body.productIds ?? []).map((id) => id.toLowerCase())));
    const dealProductId = body.dealProductId ? body.dealProductId.toLowerCase() : null;

    return {
        singletonKey: 'flash_sale',
        enabled: typeof body.enabled === 'boolean' ? body.enabled : DEFAULT_FLASH_SALE_SETTINGS.enabled,
        title: body.title?.trim() || DEFAULT_FLASH_SALE_SETTINGS.title,
        startsAt,
        endsAt,
        productIds,
        dealProductId,
    };
};

export const upsertFlashSaleSettings = async (payload: unknown): Promise<FlashSaleSettingsDto> => {
    const normalized = normalizeFlashSalePayload(payload);

    const settings = await FlashSaleSettings.findOneAndUpdate(
        { singletonKey: 'flash_sale' },
        {
            $set: {
                enabled: normalized.enabled,
                title: normalized.title,
                startsAt: normalized.startsAt,
                endsAt: normalized.endsAt,
                productIds: normalized.productIds,
                dealProductId: normalized.dealProductId,
            },
            $setOnInsert: { singletonKey: 'flash_sale' },
        },
        { returnDocument: 'after', upsert: true, runValidators: true, setDefaultsOnInsert: true }
    )
        .lean()
        .exec();

    return serialize(settings);
};
