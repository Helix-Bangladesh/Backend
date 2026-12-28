import mongoose from 'mongoose';
import { slugify } from '../utils/slugify';
import { Category, type ICategory, type ICategoryDocument } from './category.model';
import { CategoryImage } from '../category-image/category-image.model';
import { CategoryBanner } from '../category-banner/category-banner.model';
import { Product } from '../product/product.model';
import type { CreateCategoryInput, UpdateCategoryInput } from './category.schemas';

/** What a client receives. `_id`, `__v` and the raw document never leave here. */
export type CategoryView = {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string;
  imageAlt?: string;
  order: number;
  isActive: boolean;
  /** Admin list only: how many products currently sit in this category. */
  productCount?: number;
  createdAt: Date;
  updatedAt: Date;
};

type CategoryRecord = ICategory & { _id: mongoose.Types.ObjectId };

const CATEGORY_SORT: Record<string, 1> = { order: 1, name: 1 };

export const CATEGORY_SLUG_ERROR = 'Category slug must contain at least one letter or number';

export const createCategoryError = (
  statusCode: number,
  message: string,
  code: string
): Error & { statusCode: number; code: string } => {
  const error = new Error(message) as Error & { statusCode: number; code: string };
  error.statusCode = statusCode;
  error.code = code;
  return error;
};

export const serializeCategory = (category: CategoryRecord, productCount?: number): CategoryView => ({
  id: category._id.toString(),
  name: category.name,
  slug: category.slug,
  imageUrl: category.imageUrl,
  imageAlt: category.imageAlt,
  order: category.order,
  isActive: category.isActive !== false,
  ...(productCount === undefined ? {} : { productCount }),
  createdAt: category.createdAt,
  updatedAt: category.updatedAt,
});

export const categorySnapshot = (category: CategoryView): Record<string, unknown> => ({
  name: category.name,
  slug: category.slug,
  imageUrl: category.imageUrl,
  imageAlt: category.imageAlt,
  order: category.order,
  isActive: category.isActive,
});

const toRecord = (doc: ICategoryDocument): CategoryRecord => doc.toObject() as unknown as CategoryRecord;

/** `''` means "clear this" everywhere in this module, never "store a blank". */
const emptyToUndefined = (value: string | undefined): string | undefined => {
  if (value === undefined) return undefined;
  return value.trim() ? value : undefined;
};

const resolveSlug = (candidate: string | undefined, name: string): string => {
  const provided = candidate?.trim();
  const slug = slugify(provided ? provided : name);

  if (!slug) {
    throw createCategoryError(400, CATEGORY_SLUG_ERROR, 'invalid_category_slug');
  }

  return slug;
};

/* ─────────────────────────── public reads ─────────────────────────── */

/** Active categories, in display order, for the storefront. */
export const listActiveCategories = async (): Promise<CategoryView[]> => {
  const categories = await Category.find({ isActive: true }).sort(CATEGORY_SORT).lean().exec();

  return (categories as unknown as CategoryRecord[]).map((category) => serializeCategory(category));
};

/* ──────────────────────────── admin reads ─────────────────────────── */

/** Every category plus the product count per slug, so deletes can be explained. */
export const listAllCategories = async (): Promise<CategoryView[]> => {
  const [categories, counts] = await Promise.all([
    Category.find({}).sort(CATEGORY_SORT).lean().exec(),
    Product.aggregate<{ _id: string; count: number }>([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]).exec(),
  ]);

  const countBySlug = new Map(counts.map((row) => [String(row._id ?? ''), row.count]));

  return (categories as unknown as CategoryRecord[]).map((category) =>
    serializeCategory(category, countBySlug.get(category.slug) ?? 0)
  );
};

export const getCategoryById = async (id: string): Promise<CategoryView | null> => {
  const category = await Category.findById(id).exec();

  return category ? serializeCategory(toRecord(category)) : null;
};

/* ──────────────────────────── admin writes ─────────────────────────── */

export const createCategory = async (input: CreateCategoryInput): Promise<CategoryView> => {
  let order = input.order;
  if (order === undefined) {
    const last = await Category.findOne({}).sort({ order: -1 }).select({ order: 1 }).lean().exec();
    order = (last?.order ?? -1) + 1;
  }

  const category = await Category.create({
    name: input.name,
    slug: resolveSlug(input.slug, input.name),
    imageUrl: emptyToUndefined(input.imageUrl),
    imageAlt: emptyToUndefined(input.imageAlt),
    order,
    isActive: input.isActive ?? true,
  });

  return serializeCategory(toRecord(category), 0);
};

export const updateCategory = async (
  id: string,
  input: UpdateCategoryInput
): Promise<{ before: CategoryView; after: CategoryView } | null> => {
  const category = await Category.findById(id).exec();

  if (!category) return null;

  const before = serializeCategory(toRecord(category));

  if (input.name !== undefined) category.name = input.name;
  if (input.imageUrl !== undefined) category.imageUrl = emptyToUndefined(input.imageUrl);
  if (input.imageAlt !== undefined) category.imageAlt = emptyToUndefined(input.imageAlt);
  if (input.order !== undefined) category.order = input.order;
  if (input.isActive !== undefined) category.isActive = input.isActive;

  await category.save();

  return { before, after: serializeCategory(toRecord(category)) };
};

/**
 * Deletes an empty category and its leftover banner/image rows. A category that
 * still has products is refused: those products would become unreachable in the
 * shop, and moving them is an explicit decision the admin should make first.
 */
export const deleteCategory = async (id: string): Promise<CategoryView | null> => {
  const category = await Category.findById(id).exec();

  if (!category) return null;

  const view = serializeCategory(toRecord(category));
  const productCount = await Product.countDocuments({ category: category.slug }).exec();

  if (productCount > 0) {
    throw createCategoryError(
      409,
      `This category has ${productCount} product${productCount === 1 ? '' : 's'}. Move or delete those products first.`,
      'category_in_use'
    );
  }

  await Promise.all([
    Category.deleteOne({ _id: category._id }).exec(),
    CategoryImage.deleteMany({ categorySlug: category.slug }).exec(),
    CategoryBanner.deleteMany({ categorySlug: category.slug }).exec(),
  ]);

  return view;
};
