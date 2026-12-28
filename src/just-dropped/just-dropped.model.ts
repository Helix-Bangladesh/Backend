import mongoose, { Document, Schema } from 'mongoose';

export type JustDroppedSettingsValue = {
    singletonKey: 'just_dropped';
    /** Products shown in the homepage "Just dropped" section, in display order. Empty means "the newest products". */
    productIds: string[];
};

export interface IJustDroppedSettingsDocument extends JustDroppedSettingsValue, Document {
    createdAt: Date;
    updatedAt: Date;
}

export const MAX_JUST_DROPPED_PRODUCTS = 6;

export const DEFAULT_JUST_DROPPED_SETTINGS: JustDroppedSettingsValue = {
    singletonKey: 'just_dropped',
    productIds: [],
};

const JustDroppedSettingsSchema = new Schema<IJustDroppedSettingsDocument>(
    {
        singletonKey: {
            type: String,
            enum: ['just_dropped'],
            default: 'just_dropped',
            unique: true,
            index: true,
            immutable: true,
        },
        productIds: { type: [String], default: [] },
    },
    { timestamps: true }
);

export const JustDroppedSettings =
    mongoose.models.JustDroppedSettings ||
    mongoose.model<IJustDroppedSettingsDocument>('JustDroppedSettings', JustDroppedSettingsSchema);
