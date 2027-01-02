import mongoose, { Document, Schema } from 'mongoose';
import { CUBEXO_SERIAL_STATUSES, type CubexoSerialStatus } from './cubexo-warranty.constants';

export interface ICubexoAuthorizedSerial extends Document {
  serialNumber: string;
  productId: mongoose.Types.ObjectId;
  productName: string;
  productModel?: string;
  status: CubexoSerialStatus;
  createdAt: Date;
  updatedAt: Date;
}

const CubexoAuthorizedSerialSchema = new Schema<ICubexoAuthorizedSerial>(
  {
    serialNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      maxlength: 60,
      unique: true,
    },
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'CubexoProduct',
      required: true,
      index: true,
    },
    productName: { type: String, required: true, trim: true, maxlength: 160 },
    productModel: { type: String, trim: true, maxlength: 120 },
    status: {
      type: String,
      enum: CUBEXO_SERIAL_STATUSES,
      default: 'Available',
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const r = ret as any;
        r.id = r._id.toString();
        if (r.productId) r.productId = r.productId.toString();
        delete r._id;
        delete r.__v;
        return r;
      },
    },
  }
);

CubexoAuthorizedSerialSchema.index({ productId: 1, status: 1, createdAt: -1 });

export const CubexoAuthorizedSerial =
  mongoose.models.CubexoAuthorizedSerial ||
  mongoose.model<ICubexoAuthorizedSerial>(
    'CubexoAuthorizedSerial',
    CubexoAuthorizedSerialSchema
  );
