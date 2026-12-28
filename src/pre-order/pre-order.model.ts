import mongoose, { Document, Schema } from 'mongoose';

export const PRE_ORDER_STATUSES = ['new', 'contacted', 'confirmed', 'cancelled'] as const;

export type PreOrderStatus = (typeof PRE_ORDER_STATUSES)[number];

export const PRE_ORDER_MAX_QUANTITY = 20;

export interface IPreOrder extends Document {
    name: string;
    mobile: string;
    email?: string;
    product: string;
    quantity: number;
    note?: string;
    status: PreOrderStatus;
    createdAt: Date;
    updatedAt: Date;
}

const PreOrderSchema = new Schema<IPreOrder>(
    {
        name: { type: String, required: true, trim: true, maxlength: 80 },
        mobile: { type: String, required: true, trim: true, maxlength: 20 },
        email: { type: String, trim: true, lowercase: true, maxlength: 160 },
        product: { type: String, required: true, trim: true, maxlength: 120 },
        quantity: { type: Number, required: true, min: 1, max: PRE_ORDER_MAX_QUANTITY, default: 1 },
        note: { type: String, trim: true, maxlength: 500 },
        status: { type: String, enum: PRE_ORDER_STATUSES, default: 'new' },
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

PreOrderSchema.index({ status: 1, createdAt: -1 });
PreOrderSchema.index({ mobile: 1 });

export const PreOrder = mongoose.model<IPreOrder>('PreOrder', PreOrderSchema);
