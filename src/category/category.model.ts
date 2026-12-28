import mongoose, { Document, Schema } from 'mongoose';

/**
 * A storefront category — the source of truth for the homepage Categories
 * bento, the shop's category circles and filters, the mobile menu and the
 * search overlay. Categories are added, reordered and removed from the admin's
 * Categories page, so the storefront never needs a deploy to change its list.
 *
 * `slug` is the stable key products reference in their `category` field
 * (e.g. `cables`). It is derived once from the name at creation and is not
 * rewritten on rename, so renaming a category can never orphan its products.
 */

export const MAX_CATEGORY_NAME_LENGTH = 60;
export const MAX_CATEGORY_SLUG_LENGTH = 80;
export const MAX_CATEGORY_IMAGE_ALT_LENGTH = 160;
export const MAX_CATEGORY_IMAGE_URL_LENGTH = 2048;

export interface ICategory {
  /** Display name, e.g. "Cables". */
  name: string;
  /** Unique, lower-case handle; matched against products' `category` field. */
  slug: string;
  /** Optional square artwork shown in category tiles and circles. */
  imageUrl?: string;
  /** Alt text for the category artwork. */
  imageAlt?: string;
  /** Manual ordering, ascending. Drives the bento slots and nav order. */
  order: number;
  /** `false` keeps a category out of the storefront without deleting it. */
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type ICategoryDocument = ICategory & Document;

const CategorySchema = new Schema<ICategoryDocument>(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      trim: true,
      maxlength: [MAX_CATEGORY_NAME_LENGTH, `Category name cannot exceed ${MAX_CATEGORY_NAME_LENGTH} characters`],
    },
    slug: {
      type: String,
      required: [true, 'Category slug is required'],
      trim: true,
      lowercase: true,
      maxlength: [MAX_CATEGORY_SLUG_LENGTH, `Category slug cannot exceed ${MAX_CATEGORY_SLUG_LENGTH} characters`],
    },
    imageUrl: {
      type: String,
      trim: true,
      maxlength: [MAX_CATEGORY_IMAGE_URL_LENGTH, `Image URL cannot exceed ${MAX_CATEGORY_IMAGE_URL_LENGTH} characters`],
    },
    imageAlt: {
      type: String,
      trim: true,
      maxlength: [MAX_CATEGORY_IMAGE_ALT_LENGTH, `Alt text cannot exceed ${MAX_CATEGORY_IMAGE_ALT_LENGTH} characters`],
    },
    order: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

/** One category per slug, enforced by the database so two creates cannot race. */
CategorySchema.index({ slug: 1 }, { unique: true });
CategorySchema.index({ order: 1 });

CategorySchema.set('toJSON', {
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

export const Category: mongoose.Model<ICategoryDocument> =
  mongoose.models.Category || mongoose.model<ICategoryDocument>('Category', CategorySchema);

export default Category;
