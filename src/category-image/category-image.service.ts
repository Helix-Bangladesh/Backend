import mongoose from 'mongoose';
import { CategoryImage, type CategoryImageSlug, type ICategoryImage } from './category-image.model';
import type { UpsertCategoryImageInput } from './category-image.schemas';

export type CategoryImageView = {
  id: string;
  categorySlug: string;
  imageUrl: string;
  altText?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

type CategoryImageRecord = ICategoryImage & { _id: mongoose.Types.ObjectId };

export const serializeCategoryImage = (image: CategoryImageRecord): CategoryImageView => ({
  id: image._id.toString(),
  categorySlug: image.categorySlug,
  imageUrl: image.imageUrl,
  altText: image.altText,
  isActive: image.isActive !== false,
  createdAt: image.createdAt,
  updatedAt: image.updatedAt,
});

/* ─────────────────────────── public reads ─────────────────────────── */

/** Storefront: the active category images, one per uploaded category. */
export const listActiveCategoryImages = async (): Promise<CategoryImageView[]> => {
  const images = await CategoryImage.find({ isActive: true })
    .sort({ createdAt: 1 })
    .lean()
    .exec();

  return (images as unknown as CategoryImageRecord[]).map(serializeCategoryImage);
};

/* ──────────────────────────── admin reads ─────────────────────────── */

export const listAllCategoryImages = async (): Promise<CategoryImageView[]> => {
  const images = await CategoryImage.find({}).sort({ createdAt: 1 }).lean().exec();

  return (images as unknown as CategoryImageRecord[]).map(serializeCategoryImage);
};

export const getCategoryImageBySlug = async (
  categorySlug: CategoryImageSlug
): Promise<CategoryImageView | null> => {
  const image = await CategoryImage.findOne({ categorySlug }).lean().exec();

  return image ? serializeCategoryImage(image as unknown as CategoryImageRecord) : null;
};

/* ──────────────────────────── admin writes ────────────────────────── */

/** Creates or replaces the category image for one category slug. */
export const upsertCategoryImage = async (
  input: UpsertCategoryImageInput
): Promise<CategoryImageView> => {
  const updated = await CategoryImage.findOneAndUpdate(
    { categorySlug: input.categorySlug },
    {
      $set: {
        imageUrl: input.imageUrl,
        altText: input.altText,
        isActive: input.isActive ?? true,
      },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  )
    .lean()
    .exec();

  return serializeCategoryImage(updated as unknown as CategoryImageRecord);
};
