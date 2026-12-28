import mongoose, { Document, Schema } from 'mongoose';

/**
 * A category image uploaded from the admin panel: the picture shown on the
 * homepage Categories tiles, the shop category circles and the "By Product"
 * menu tiles. One image per category.
 */

export const CATEGORY_IMAGE_SLUGS = [
  'power-banks',
  'chargers',
  'cables',
  'wireless-chargers',
  'car-chargers',
  'accessories',
] as const;

/** Legacy fixed list kept for the old upload API; rows accept any category slug. */
export type CategoryImageSlug = string;

export const MAX_CATEGORY_IMAGE_URL_LENGTH = 2048;
export const MAX_CATEGORY_IMAGE_ALT_LENGTH = 200;

export interface ICategoryImage {
  /** Category slug this image belongs to, e.g. "cables". */
  categorySlug: CategoryImageSlug;
  /** Image URL. An absolute `https://` URL or a site-relative path. */
  imageUrl: string;
  /** Alternative text for screen readers and search engines. */
  altText?: string;
  /** `false` keeps the image out of the storefront without deleting it. */
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICategoryImageDocument extends ICategoryImage, Document {}

const CategoryImageSchema = new Schema<ICategoryImageDocument>(
  {
    categorySlug: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      lowercase: true,
      maxlength: [80, 'Category slug cannot exceed 80 characters'],
      unique: true,
    },
    imageUrl: {
      type: String,
      required: [true, 'Image URL is required'],
      trim: true,
      maxlength: [MAX_CATEGORY_IMAGE_URL_LENGTH, `Image URL cannot exceed ${MAX_CATEGORY_IMAGE_URL_LENGTH} characters`],
    },
    altText: {
      type: String,
      trim: true,
      default: undefined,
      maxlength: [MAX_CATEGORY_IMAGE_ALT_LENGTH, `Alt text cannot exceed ${MAX_CATEGORY_IMAGE_ALT_LENGTH} characters`],
    },
    isActive: {
      type: Boolean,
      default: true,
      required: true,
    },
  },
  { timestamps: true }
);

CategoryImageSchema.set('toJSON', {
  transform(_doc, ret) {
    const r = ret as unknown as Record<string, unknown> & {
      _id?: { toString: () => string };
      __v?: unknown;
    };
    r.id = r._id?.toString();
    delete r._id;
    delete r.__v;
    return r;
  },
});

export const CategoryImage: mongoose.Model<ICategoryImageDocument> =
  mongoose.models.CategoryImage ||
  mongoose.model<ICategoryImageDocument>('CategoryImage', CategoryImageSchema);

export default CategoryImage;
