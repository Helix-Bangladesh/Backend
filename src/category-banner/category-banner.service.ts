import mongoose from 'mongoose';
import { CategoryBanner, type ICategoryBanner } from './category-banner.model';
import type {
  CreateCategoryBannerInput,
  UpdateCategoryBannerInput,
} from './category-banner.schemas';

export type CategoryBannerView = {
  id: string;
  categorySlug: string;
  imageUrl: string;
  targetUrl: string;
  altText?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

type CategoryBannerRecord = ICategoryBanner & { _id: mongoose.Types.ObjectId };

export const createCategoryBannerError = (
  statusCode: number,
  message: string,
  code: string
): Error & { statusCode: number; code: string } => {
  const error = new Error(message) as Error & { statusCode: number; code: string };
  error.statusCode = statusCode;
  error.code = code;
  return error;
};

export const serializeCategoryBanner = (banner: CategoryBannerRecord): CategoryBannerView => ({
  id: banner._id.toString(),
  categorySlug: banner.categorySlug,
  imageUrl: banner.imageUrl,
  targetUrl: banner.targetUrl ?? '',
  altText: banner.altText,
  isActive: banner.isActive !== false,
  createdAt: banner.createdAt,
  updatedAt: banner.updatedAt,
});

/* ─────────────────────────── public reads ─────────────────────────── */

/** Storefront: the active banners, one per category. */
export const listActiveCategoryBanners = async (): Promise<CategoryBannerView[]> => {
  const banners = await CategoryBanner.find({ isActive: true }).sort({ createdAt: 1 }).lean().exec();

  return (banners as unknown as CategoryBannerRecord[]).map(serializeCategoryBanner);
};

/* ──────────────────────────── admin reads ─────────────────────────── */

export const listAllCategoryBanners = async (): Promise<CategoryBannerView[]> => {
  const banners = await CategoryBanner.find({}).sort({ createdAt: 1 }).lean().exec();

  return (banners as unknown as CategoryBannerRecord[]).map(serializeCategoryBanner);
};

export const getCategoryBannerById = async (id: string): Promise<CategoryBannerView | null> => {
  const banner = await CategoryBanner.findById(id).lean().exec();

  return banner ? serializeCategoryBanner(banner as unknown as CategoryBannerRecord) : null;
};

/* ──────────────────────────── admin writes ────────────────────────── */

export const createCategoryBanner = async (
  input: CreateCategoryBannerInput
): Promise<CategoryBannerView> => {
  const existing = await CategoryBanner.findOne({ categorySlug: input.categorySlug }).lean().exec();
  if (existing) {
    throw createCategoryBannerError(
      409,
      'A banner already exists for this category. Edit that banner instead.',
      'category_banner_exists'
    );
  }

  const banner = await CategoryBanner.create({
    categorySlug: input.categorySlug,
    imageUrl: input.imageUrl,
    targetUrl: input.targetUrl ?? '',
    altText: input.altText,
    isActive: input.isActive ?? true,
  });

  return serializeCategoryBanner(banner.toObject() as unknown as CategoryBannerRecord);
};

export const updateCategoryBanner = async (
  id: string,
  input: UpdateCategoryBannerInput
): Promise<CategoryBannerView | null> => {
  if (input.categorySlug) {
    const conflict = await CategoryBanner.findOne({
      categorySlug: input.categorySlug,
      _id: { $ne: id },
    })
      .lean()
      .exec();

    if (conflict) {
      throw createCategoryBannerError(
        409,
        'A banner already exists for this category.',
        'category_banner_exists'
      );
    }
  }

  const updated = await CategoryBanner.findByIdAndUpdate(id, input, {
    new: true,
    runValidators: true,
  })
    .lean()
    .exec();

  return updated ? serializeCategoryBanner(updated as unknown as CategoryBannerRecord) : null;
};

export const deleteCategoryBanner = async (id: string): Promise<CategoryBannerView | null> => {
  const removed = await CategoryBanner.findByIdAndDelete(id).lean().exec();

  return removed ? serializeCategoryBanner(removed as unknown as CategoryBannerRecord) : null;
};
