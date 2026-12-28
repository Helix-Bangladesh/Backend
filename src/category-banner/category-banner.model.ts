import mongoose, { Document, Schema } from 'mongoose';

/**
 * A homepage category banner: the wide image shown above a category's product
 * grid. One banner per category; uploaded from the admin panel.
 */

export const CATEGORY_BANNER_SLUGS = [
  'power-banks',
  'chargers',
  'cables',
  'wireless-chargers',
  'car-chargers',
  'accessories',
] as const;

/** Kept for the seed script; banners accept any existing category slug. */
export type CategoryBannerSlug = string;

export const MAX_CATEGORY_BANNER_URL_LENGTH = 2048;
export const MAX_CATEGORY_BANNER_ALT_LENGTH = 200;

export interface ICategoryBanner {
  /** Category slug this banner belongs to, e.g. "cables". */
  categorySlug: CategoryBannerSlug;
  /** Banner image. An absolute `https://` URL or a site-relative path. */
  imageUrl: string;
  /** Where clicking the banner goes. Empty means the category page. */
  targetUrl: string;
  /** Alternative text for screen readers and search engines. */
  altText?: string;
  /** `false` keeps the banner out of the storefront without deleting it. */
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICategoryBannerDocument extends ICategoryBanner, Document {}

const CategoryBannerSchema = new Schema<ICategoryBannerDocument>(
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
      maxlength: [MAX_CATEGORY_BANNER_URL_LENGTH, `Image URL cannot exceed ${MAX_CATEGORY_BANNER_URL_LENGTH} characters`],
    },
    targetUrl: {
      type: String,
      trim: true,
      default: '',
      maxlength: [MAX_CATEGORY_BANNER_URL_LENGTH, `Target URL cannot exceed ${MAX_CATEGORY_BANNER_URL_LENGTH} characters`],
    },
    altText: {
      type: String,
      trim: true,
      default: undefined,
      maxlength: [MAX_CATEGORY_BANNER_ALT_LENGTH, `Alt text cannot exceed ${MAX_CATEGORY_BANNER_ALT_LENGTH} characters`],
    },
    isActive: {
      type: Boolean,
      default: true,
      required: true,
    },
  },
  { timestamps: true }
);

CategoryBannerSchema.set('toJSON', {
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

export const CategoryBanner: mongoose.Model<ICategoryBannerDocument> =
  mongoose.models.CategoryBanner ||
  mongoose.model<ICategoryBannerDocument>('CategoryBanner', CategoryBannerSchema);

export default CategoryBanner;
