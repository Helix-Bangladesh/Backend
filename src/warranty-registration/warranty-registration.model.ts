import mongoose, { Document, Schema } from 'mongoose';

/** Must match the product types offered by the storefront form. */
export const WARRANTY_PRODUCTS = [
    'Power Bank',
    'Wall Charger',
    'Charging Cable',
    'Wireless Charger',
    'Car Charger',
    'Accessory',
] as const;

export const WARRANTY_PLACES = [
    'Helix website',
    'Daraz',
    'Pickaboo',
    'Retail store',
    'Dealer',
    'Facebook / online seller',
    'Other',
] as const;

export const WARRANTY_STATUSES = ['new', 'verified', 'rejected'] as const;

export type WarrantyStatus = (typeof WARRANTY_STATUSES)[number];

export interface IWarrantyRegistration extends Document {
    name: string;
    mobile: string;
    email?: string;
    product: (typeof WARRANTY_PRODUCTS)[number];
    modelNumber?: string;
    purchaseDate: Date;
    place: (typeof WARRANTY_PLACES)[number];
    recommendScore?: number;
    marketingConsent: boolean;
    status: WarrantyStatus;
    createdAt: Date;
    updatedAt: Date;
}

const WarrantyRegistrationSchema = new Schema<IWarrantyRegistration>(
    {
        name: { type: String, required: true, trim: true, maxlength: 80 },
        mobile: { type: String, required: true, trim: true, maxlength: 20 },
        email: { type: String, trim: true, lowercase: true, maxlength: 160 },
        product: { type: String, required: true, enum: WARRANTY_PRODUCTS },
        modelNumber: { type: String, trim: true, maxlength: 80 },
        purchaseDate: { type: Date, required: true },
        place: { type: String, required: true, enum: WARRANTY_PLACES },
        recommendScore: { type: Number, min: 1, max: 10 },
        marketingConsent: { type: Boolean, default: false },
        status: { type: String, enum: WARRANTY_STATUSES, default: 'new' },
    },
    {
        timestamps: true,
        toJSON: {
            transform(_doc, ret) {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const r = ret as any;
                r.id = r._id.toString();
                delete r._id;
                delete r.__v;
                return r;
            },
        },
    }
);

WarrantyRegistrationSchema.index({ status: 1, createdAt: -1 });
WarrantyRegistrationSchema.index({ mobile: 1 });

export const WarrantyRegistration = mongoose.model<IWarrantyRegistration>(
    'WarrantyRegistration',
    WarrantyRegistrationSchema
);
