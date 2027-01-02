import mongoose, { Document, Schema } from 'mongoose';
import {
  CUBEXO_DEFAULT_WARRANTY_MONTHS,
  CUBEXO_MAX_WARRANTY_MONTHS,
  CUBEXO_MIN_WARRANTY_MONTHS,
} from './cubexo-warranty.constants';

export interface ICubexoProduct extends Document {
  productName: string;
  productModel?: string;
  productCategory: string;
  warrantyDurationMonths: number;
  serialNumberPrefix?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CubexoProductSchema = new Schema<ICubexoProduct>(
  {
    productName: { type: String, required: true, trim: true, maxlength: 160 },
    productModel: { type: String, trim: true, maxlength: 120 },
    productCategory: { type: String, required: true, trim: true, maxlength: 100 },
    warrantyDurationMonths: {
      type: Number,
      required: true,
      default: CUBEXO_DEFAULT_WARRANTY_MONTHS,
      min: CUBEXO_MIN_WARRANTY_MONTHS,
      max: CUBEXO_MAX_WARRANTY_MONTHS,
      validate: {
        validator: Number.isInteger,
        message: 'Warranty duration must be a whole number of months',
      },
    },
    serialNumberPrefix: { type: String, trim: true, uppercase: true, maxlength: 40 },
    isActive: { type: Boolean, default: true, index: true },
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

CubexoProductSchema.index({ isActive: 1, productName: 1 });
CubexoProductSchema.index({ productName: 1, productModel: 1 });

export const CubexoProduct =
  mongoose.models.CubexoProduct ||
  mongoose.model<ICubexoProduct>('CubexoProduct', CubexoProductSchema);
