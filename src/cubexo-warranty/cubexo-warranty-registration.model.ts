import mongoose, { Document, Schema } from 'mongoose';
import {
  CUBEXO_DEFAULT_WARRANTY_MONTHS,
  CUBEXO_REGISTRATION_STATUSES,
  type CubexoInvoiceMimeType,
  type CubexoRegistrationStatus,
} from './cubexo-warranty.constants';

export interface CubexoInvoiceFileMeta {
  originalName: string;
  mimeType: CubexoInvoiceMimeType;
  size: number;
}

export interface ICubexoWarrantyRegistration extends Document {
  registrationReference: string;
  customerName: string;
  phoneNumber: string;
  email?: string;
  productId: mongoose.Types.ObjectId;
  productName: string;
  productModel?: string;
  serialNumber: string;
  purchaseDate: Date;
  purchaseLocation: string;
  invoiceFileUrl?: string;
  invoiceFileId?: mongoose.Types.ObjectId;
  invoiceFileMeta?: CubexoInvoiceFileMeta;
  warrantyStartDate: Date;
  warrantyExpirationDate: Date;
  warrantyDurationMonths: number;
  registrationStatus: CubexoRegistrationStatus;
  statusReason?: string;
  statusUpdatedAt?: Date;
  statusUpdatedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const CubexoInvoiceFileMetaSchema = new Schema<CubexoInvoiceFileMeta>(
  {
    originalName: { type: String, required: true, maxlength: 255 },
    mimeType: { type: String, required: true, enum: ['application/pdf', 'image/jpeg', 'image/png'] },
    size: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const CubexoWarrantyRegistrationSchema = new Schema<ICubexoWarrantyRegistration>(
  {
    registrationReference: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      maxlength: 40,
      unique: true,
    },
    customerName: { type: String, required: true, trim: true, maxlength: 120 },
    phoneNumber: { type: String, required: true, trim: true, maxlength: 20 },
    email: { type: String, trim: true, lowercase: true, maxlength: 200 },
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'CubexoProduct',
      required: true,
      index: true,
    },
    productName: { type: String, required: true, trim: true, maxlength: 160 },
    productModel: { type: String, trim: true, maxlength: 120 },
    serialNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      maxlength: 60,
      unique: true,
    },
    purchaseDate: { type: Date, required: true },
    purchaseLocation: { type: String, required: true, trim: true, maxlength: 160 },
    invoiceFileUrl: { type: String, trim: true, maxlength: 500 },
    invoiceFileId: { type: Schema.Types.ObjectId },
    invoiceFileMeta: { type: CubexoInvoiceFileMetaSchema },
    warrantyStartDate: { type: Date, required: true },
    warrantyExpirationDate: { type: Date, required: true, index: true },
    warrantyDurationMonths: {
      type: Number,
      required: true,
      default: CUBEXO_DEFAULT_WARRANTY_MONTHS,
      min: 1,
      max: 120,
    },
    registrationStatus: {
      type: String,
      enum: CUBEXO_REGISTRATION_STATUSES,
      default: 'Active',
      index: true,
    },
    statusReason: { type: String, trim: true, maxlength: 500 },
    statusUpdatedAt: { type: Date },
    statusUpdatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const r = ret as any;
        r.id = r._id.toString();
        if (r.productId) r.productId = r.productId.toString();
        if (r.invoiceFileId) r.invoiceFileId = r.invoiceFileId.toString();
        delete r._id;
        delete r.__v;
        return r;
      },
    },
  }
);

CubexoWarrantyRegistrationSchema.index({ createdAt: -1 });
CubexoWarrantyRegistrationSchema.index({ registrationStatus: 1, warrantyExpirationDate: 1 });
CubexoWarrantyRegistrationSchema.index({ phoneNumber: 1 });

export const CubexoWarrantyRegistration =
  mongoose.models.CubexoWarrantyRegistration ||
  mongoose.model<ICubexoWarrantyRegistration>(
    'CubexoWarrantyRegistration',
    CubexoWarrantyRegistrationSchema
  );
