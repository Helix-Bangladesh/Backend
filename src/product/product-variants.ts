/**
 * Colour/variant options stored on a product.
 *
 * Each option is independently priced and stocked. `price` is the amount the
 * customer pays and `compareAtPrice` is the higher struck-through price. The
 * product's own top-level price/salePrice/stock mirror its first option so
 * existing listing, search and sorting code keeps working.
 */
export const MAX_PRODUCT_VARIANTS = 20;
export const MAX_VARIANT_LABEL_LENGTH = 80;

export type ProductVariantOption = {
  label: string;
  volume?: string;
  sku?: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  image?: string;
  images?: string[];
};

type VariantError = Error & { statusCode?: number; code?: string };

const invalidVariants = (message: string): VariantError => {
  const error = new Error(message) as VariantError;
  error.statusCode = 400;
  error.code = 'invalid_product_variants';
  return error;
};

const readOptionalText = (value: unknown, field: string, max: number): string | undefined => {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'string') throw invalidVariants(`${field} must be text`);
  const trimmed = value.trim();
  if (trimmed.length > max) throw invalidVariants(`${field} cannot exceed ${max} characters`);
  return trimmed || undefined;
};

/** Validates and normalizes the options array. `undefined` means "leave untouched". */
export function normalizeProductVariants(input: unknown): ProductVariantOption[] | undefined {
  if (input === undefined) return undefined;
  if (!Array.isArray(input)) throw invalidVariants('Colour variants must be a list');
  if (input.length > MAX_PRODUCT_VARIANTS) {
    throw invalidVariants(`A product can have at most ${MAX_PRODUCT_VARIANTS} colour variants`);
  }

  const seen = new Set<string>();
  const variants: ProductVariantOption[] = [];

  for (const [index, raw] of input.entries()) {
    if (!raw || typeof raw !== 'object') throw invalidVariants(`Variant ${index + 1} is invalid`);
    const row = raw as Record<string, unknown>;
    const label = readOptionalText(row.label, `Variant ${index + 1} colour name`, MAX_VARIANT_LABEL_LENGTH);
    if (!label) throw invalidVariants(`Variant ${index + 1} requires a colour name`);
    const key = label.toLowerCase();
    if (seen.has(key)) throw invalidVariants(`Colour variant "${label}" appears more than once`);
    seen.add(key);

    if (typeof row.price !== 'number' || !Number.isFinite(row.price) || row.price < 0) {
      throw invalidVariants(`Variant "${label}" requires a valid selling price`);
    }
    if (typeof row.stock !== 'number' || !Number.isInteger(row.stock) || row.stock < 0) {
      throw invalidVariants(`Variant "${label}" stock must be a non-negative whole number`);
    }

    let compareAtPrice: number | undefined;
    if (row.compareAtPrice !== undefined && row.compareAtPrice !== null && row.compareAtPrice !== '') {
      if (
        typeof row.compareAtPrice !== 'number' ||
        !Number.isFinite(row.compareAtPrice) ||
        row.compareAtPrice < 0
      ) {
        throw invalidVariants(`Variant "${label}" original price must be a valid number`);
      }
      if (row.compareAtPrice <= row.price) {
        throw invalidVariants(`Variant "${label}" original price must be higher than its selling price`);
      }
      compareAtPrice = row.compareAtPrice;
    }

    const volume = readOptionalText(row.volume, `Variant "${label}" label`, 100) ?? '';
    const sku = readOptionalText(row.sku, `Variant "${label}" SKU`, 80);
    const image = readOptionalText(row.image, `Variant "${label}" image`, 2048);

    let images: string[] | undefined;
    if (row.images !== undefined) {
      if (!Array.isArray(row.images)) throw invalidVariants(`Variant "${label}" images must be a list`);
      images = row.images
        .filter((value): value is string => typeof value === 'string')
        .map((value) => value.trim())
        .filter(Boolean);
    }
    if (!image && images?.length) {
      // Keep `image` as the primary for existing storefront readers.
      variants.push({
        label,
        volume,
        ...(sku ? { sku } : {}),
        price: row.price,
        ...(compareAtPrice !== undefined ? { compareAtPrice } : {}),
        stock: row.stock,
        image: images[0],
        images,
      });
      continue;
    }
    if (image && !images?.length) images = [image];

    variants.push({
      label,
      volume,
      ...(sku ? { sku } : {}),
      price: row.price,
      ...(compareAtPrice !== undefined ? { compareAtPrice } : {}),
      stock: row.stock,
      ...(image ? { image } : {}),
      ...(images?.length ? { images } : {}),
    });
  }

  return variants;
}

/** Top-level fields mirror the first option so cards/filters keep a single default. */
export function variantBasePricing(variants: ProductVariantOption[]): {
  price: number;
  salePrice?: number;
  stock: number;
} {
  const first = variants[0];
  if (!first) throw invalidVariants('At least one colour variant is required');
  const hasDiscount = typeof first.compareAtPrice === 'number' && first.compareAtPrice > first.price;
  return {
    price: hasDiscount ? (first.compareAtPrice as number) : first.price,
    ...(hasDiscount ? { salePrice: first.price } : {}),
    stock: variants.reduce((sum, variant) => sum + variant.stock, 0),
  };
}

/** Finds the requested label (case-insensitive), or the first option when omitted. */
export function selectProductVariant<T extends { sizeOptions?: ProductVariantOption[] }>(
  source: T,
  requestedLabel?: string
): { variant?: ProductVariantOption; notFound: boolean } {
  const variants = Array.isArray(source.sizeOptions) ? source.sizeOptions : [];
  if (variants.length === 0) return { variant: undefined, notFound: false };

  const label = typeof requestedLabel === 'string' ? requestedLabel.trim().toLowerCase() : '';
  if (!label) return { variant: variants[0], notFound: false };

  const match = variants.find((variant) => variant.label.trim().toLowerCase() === label);
  return match ? { variant: match, notFound: false } : { variant: undefined, notFound: true };
}
