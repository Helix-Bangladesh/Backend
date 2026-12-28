import mongoose, { Document, Schema } from 'mongoose';

export type FlashSaleSettingsValue = {
    singletonKey: 'flash_sale';
    enabled: boolean;
    title: string;
    /** Sale is hidden before this time. Null means "already started". */
    startsAt: Date | null;
    /** Sale is hidden after this time, and its countdown counts to it. Null means no timer. */
    endsAt: Date | null;
    /** Products shown in Exclusive Offers, in display order. Empty means "every product that has a sale price". */
    productIds: string[];
    /** The Deal of the Day. Null means "the biggest saving among the sale products". */
    dealProductId: string | null;
};

export interface IFlashSaleSettingsDocument extends FlashSaleSettingsValue, Document {
    createdAt: Date;
    updatedAt: Date;
}

export const MAX_FLASH_SALE_PRODUCTS = 6;
export const MAX_FLASH_SALE_TITLE_LENGTH = 40;

export const DEFAULT_FLASH_SALE_SETTINGS: FlashSaleSettingsValue = {
    singletonKey: 'flash_sale',
    enabled: true,
    title: 'Exclusive Offers',
    startsAt: null,
    endsAt: null,
    productIds: [],
    dealProductId: null,
};

const FlashSaleSettingsSchema = new Schema<IFlashSaleSettingsDocument>(
    {
        singletonKey: {
            type: String,
            enum: ['flash_sale'],
            default: 'flash_sale',
            unique: true,
            index: true,
            immutable: true,
        },
        enabled: { type: Boolean, default: true, required: true },
        title: {
            type: String,
            default: DEFAULT_FLASH_SALE_SETTINGS.title,
            required: true,
            trim: true,
            maxlength: MAX_FLASH_SALE_TITLE_LENGTH,
        },
        startsAt: { type: Date, default: null },
        endsAt: { type: Date, default: null },
        productIds: { type: [String], default: [] },
        dealProductId: { type: String, default: null },
    },
    { timestamps: true }
);

export const FlashSaleSettings =
    mongoose.models.FlashSaleSettings ||
    mongoose.model<IFlashSaleSettingsDocument>('FlashSaleSettings', FlashSaleSettingsSchema);
