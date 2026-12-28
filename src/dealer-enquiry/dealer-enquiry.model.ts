import mongoose, { Document, Schema } from 'mongoose';

export const DEALER_BUSINESS_TYPES = [
    'Retail shop',
    'Wholesaler',
    'Online seller',
    'Corporate / bulk order',
    'Other',
] as const;

export const DEALER_ENQUIRY_STATUSES = ['new', 'contacted', 'closed'] as const;

export type DealerEnquiryStatus = (typeof DEALER_ENQUIRY_STATUSES)[number];

export interface IDealerEnquiry extends Document {
    name: string;
    businessName: string;
    phone: string;
    email?: string;
    district: string;
    businessType: (typeof DEALER_BUSINESS_TYPES)[number];
    message?: string;
    status: DealerEnquiryStatus;
    createdAt: Date;
    updatedAt: Date;
}

const DealerEnquirySchema = new Schema<IDealerEnquiry>(
    {
        name: { type: String, required: true, trim: true, maxlength: 80 },
        businessName: { type: String, required: true, trim: true, maxlength: 120 },
        phone: { type: String, required: true, trim: true, maxlength: 20 },
        email: { type: String, trim: true, lowercase: true, maxlength: 160 },
        district: { type: String, required: true, trim: true, maxlength: 60 },
        businessType: { type: String, required: true, enum: DEALER_BUSINESS_TYPES },
        message: { type: String, trim: true, maxlength: 1000 },
        status: { type: String, enum: DEALER_ENQUIRY_STATUSES, default: 'new' },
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

DealerEnquirySchema.index({ status: 1, createdAt: -1 });

export const DealerEnquiry = mongoose.model<IDealerEnquiry>('DealerEnquiry', DealerEnquirySchema);
