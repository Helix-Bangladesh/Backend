/**
 * SIO catalogue importer.
 *
 * Safe by default: validates the catalogue and local assets without connecting
 * to MongoDB. Add `--apply --stock <json>` to create the missing SIO products.
 *
 *   npm run import:sio
 *   npm run import:sio -- --apply --stock /path/to/sio-stock.json
 *
 * Stock JSON is either `{ "SD33E-WHITE": 10, ... }` or an array of
 * `{ "sku": "SD33E-WHITE", "stock": 10 }`. Every catalog SKU must be present
 * with a non-negative integer so an omitted SKU can never silently go live at
 * zero stock. Re-running skips existing titles and never overwrites admin edits.
 */

import '../env';
import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import { connectDB } from '../data-source';
import { Brand } from '../brand/brand.model';
import { Category } from '../category/category.model';
import { Product } from '../product/product.model';
import { SIO_PRODUCTS, type SioCatalogProduct } from './sio-catalog';

const BRAND_NAME = 'SIO';
const LOGO_URL = '/brands/sio.webp';
const LOGO_WIDTH = 640;
const LOGO_HEIGHT = 551;
const REQUIRED_CATEGORIES = [
  { name: 'Cables', slug: 'cables', order: 0 },
  { name: 'Chargers', slug: 'chargers', order: 2 },
] as const;

type Options = { apply: boolean; stockPath?: string };
type StockMap = Record<string, number>;

const HELP = `Usage:
  npm run import:sio -- [--dry-run]
  npm run import:sio -- --apply --stock <path-to-stock.json>

Options:
  --dry-run      Validate catalogue/assets only (default; no DB connection).
  --apply        Create missing brand, categories, and products in MongoDB.
  --stock <file> Per-SKU stock JSON; required with --apply.
  --help         Show this help.`;

function parseArgs(argv: string[]): Options {
  let apply = false;
  let stockPath: string | undefined;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      console.log(HELP);
      process.exit(0);
    } else if (arg === '--apply') {
      apply = true;
    } else if (arg === '--dry-run') {
      apply = false;
    } else if (arg === '--stock') {
      const value = argv[i + 1];
      if (!value || value.startsWith('--')) throw new Error('--stock requires a file path.');
      stockPath = value;
      i += 1;
    } else {
      throw new Error(`Unknown argument: ${arg}\n\n${HELP}`);
    }
  }

  if (apply && !stockPath) {
    throw new Error('--apply requires --stock <file>. Use --dry-run to validate without stock.');
  }
  return { apply, stockPath };
}

function validateCatalog(products: SioCatalogProduct[]): void {
  const repoRoot = path.resolve(__dirname, '../../..');
  const publicRoots = [
    path.join(repoRoot, 'frontend/public'),
    path.join(repoRoot, 'admin/public'),
  ];
  const skus = new Set<string>();
  const titles = new Set<string>();

  for (const product of products) {
    const label = product.sku;
    if (!label) throw new Error('A catalog product is missing its sku.');
    if (skus.has(label)) throw new Error(`Duplicate sku: ${label}`);
    if (titles.has(product.title)) throw new Error(`Duplicate title: ${product.title}`);
    skus.add(label);
    titles.add(product.title);

    if (product.category !== 'cables' && product.category !== 'chargers') {
      throw new Error(`${label}: unsupported category "${product.category}"`);
    }
    if (!Number.isInteger(product.price) || product.price <= 0) {
      throw new Error(`${label}: price must be a positive integer`);
    }
    if (product.compareAtPrice !== null) {
      throw new Error(`${label}: compareAtPrice is not configured for the initial SIO import`);
    }
    if (!product.title.trim() || product.title.length > 150) {
      throw new Error(`${label}: title must be 1–150 characters`);
    }
    if (!product.shortName.trim() || product.shortName.length > 60) {
      throw new Error(`${label}: shortName must be 1–60 characters`);
    }
    if (product.description.length > 500) throw new Error(`${label}: description exceeds 500 characters`);
    if (product.ingredients.length > 1000) throw new Error(`${label}: specifications exceed 1000 characters`);
    if (product.howToUse.length > 300) throw new Error(`${label}: howToUse exceeds 300 characters`);
    if (product.keyIngredients.length < 1 || product.keyIngredients.length > 5) {
      throw new Error(`${label}: expected 1–5 key highlights`);
    }
    if (!Array.isArray(product.images) || product.images.length === 0) {
      throw new Error(`${label}: at least one product image is required`);
    }
    if (product.stock !== null && (!Number.isInteger(product.stock) || product.stock < 0)) {
      throw new Error(`${label}: catalog stock must be null or a non-negative integer`);
    }

    for (const image of product.images) {
      if (!image.startsWith('/products/sio/') || !image.endsWith('.webp')) {
        throw new Error(`${label}: unexpected product image path "${image}"`);
      }
      for (const root of publicRoots) {
        const asset = path.join(root, image.replace(/^\//, ''));
        if (!fs.existsSync(asset)) throw new Error(`${label}: missing asset ${asset}`);
      }
    }
  }
}

function loadStock(stockPath: string, products: SioCatalogProduct[]): StockMap {
  const absolute = path.resolve(process.cwd(), stockPath);
  if (!fs.existsSync(absolute)) throw new Error(`Stock file not found: ${absolute}`);

  const raw: unknown = JSON.parse(fs.readFileSync(absolute, 'utf8'));
  const source: Record<string, unknown> = {};
  if (Array.isArray(raw)) {
    for (const [index, entry] of raw.entries()) {
      if (!entry || typeof entry !== 'object') throw new Error(`Stock entry ${index} must be an object.`);
      const row = entry as Record<string, unknown>;
      if (typeof row.sku !== 'string' || !row.sku.trim()) {
        throw new Error(`Stock entry ${index} is missing a sku.`);
      }
      source[row.sku.trim()] = row.stock;
    }
  } else if (raw && typeof raw === 'object') {
    for (const [sku, value] of Object.entries(raw as Record<string, unknown>)) source[sku.trim()] = value;
  } else {
    throw new Error('Stock JSON must be an object or an array.');
  }

  const known = new Set(products.map((product) => product.sku));
  const unknown = Object.keys(source).filter((sku) => !known.has(sku));
  if (unknown.length > 0) console.warn(`⚠️  Ignoring stock for SKUs outside this import: ${unknown.join(', ')}`);

  const stock: StockMap = {};
  const missing: string[] = [];
  const invalid: string[] = [];
  for (const product of products) {
    if (!(product.sku in source)) {
      missing.push(product.sku);
      continue;
    }
    const value = source[product.sku];
    if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
      invalid.push(`${product.sku}=${JSON.stringify(value)}`);
      continue;
    }
    stock[product.sku] = value;
  }
  if (missing.length > 0) throw new Error(`Stock file is missing SKUs:\n  ${missing.join('\n  ')}`);
  if (invalid.length > 0) {
    throw new Error(`Stock must be a non-negative integer for every SKU:\n  ${invalid.join('\n  ')}`);
  }
  return stock;
}

function printSummary(products: SioCatalogProduct[], stock?: StockMap): void {
  const cables = products.filter((product) => product.category === 'cables').length;
  const chargers = products.filter((product) => product.category === 'chargers').length;
  const prices = products.map((product) => product.price);
  console.log(`SIO catalogue: ${products.length} SKUs (${cables} cables, ${chargers} chargers)`);
  console.log(`Provisional price range: BDT ${Math.min(...prices)}–${Math.max(...prices)}`);
  if (stock) {
    const units = products.reduce((sum, product) => sum + stock[product.sku], 0);
    const zero = products.filter((product) => stock[product.sku] === 0).map((product) => product.sku);
    console.log(`Stock: ${units} total units across ${products.length} SKUs`);
    if (zero.length > 0) console.log(`Zero-stock SKUs (${zero.length}): ${zero.join(', ')}`);
    console.log('\nSKU → stock:');
    for (const product of products) console.log(`  ${product.sku} = ${stock[product.sku]}`);
  } else {
    console.log('Stock: not supplied — dry-run only.');
  }
  console.log('\nProducts:');
  for (const product of products) {
    console.log(`  ${product.sku} | BDT ${product.price} | ${product.title}`);
  }
}

async function applyImport(products: SioCatalogProduct[], stock: StockMap): Promise<void> {
  await connectDB();

  const existingBrand = await Brand.findOne({ name: BRAND_NAME });
  if (!existingBrand) {
    await Brand.create({
      name: BRAND_NAME,
      slug: 'sio',
      logoUrl: LOGO_URL,
      logoAlt: 'SIO World',
      logoWidth: LOGO_WIDTH,
      logoHeight: LOGO_HEIGHT,
      showInNavbar: true,
      showInMarquee: true,
      visible: true,
      order: 0,
    });
    console.log(`+ brand ${BRAND_NAME}`);
  } else {
    console.log(`~ brand ${BRAND_NAME} already exists — left unchanged`);
  }

  for (const category of REQUIRED_CATEGORIES) {
    const existing = await Category.findOne({ slug: category.slug }).lean();
    if (existing) {
      console.log(`~ category ${category.slug} already exists — left unchanged`);
    } else {
      await Category.create({ ...category, isActive: true });
      console.log(`+ category ${category.name}`);
    }
  }

  let created = 0;
  let skipped = 0;
  for (const product of products) {
    const existing = await Product.findOne({ title: product.title }).lean();
    if (existing) {
      skipped += 1;
      console.log(`~ skipped existing: ${product.sku}`);
      continue;
    }

    await Product.create({
      title: product.title,
      shortName: product.shortName,
      brand: BRAND_NAME,
      category: product.category,
      description: product.description,
      ingredients: product.ingredients,
      howToUse: product.howToUse,
      keyIngredients: product.keyIngredients,
      price: product.price,
      images: product.images,
      hoverImage: product.images[1] ?? product.images[0],
      volume: product.volume,
      stock: stock[product.sku],
      lowStockThreshold: 5,
      availabilityMode: 'in_stock',
      isBestSeller: false,
      isNewArrival: false,
      isPopularPick: false,
    });
    created += 1;
    console.log(`+ ${product.sku} — BDT ${product.price}, stock ${stock[product.sku]}`);
  }

  const sioCount = await Product.countDocuments({ brand: BRAND_NAME });
  console.log(`\nDone. Created ${created}, skipped ${skipped}. SIO products in DB: ${sioCount}.`);
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  validateCatalog(SIO_PRODUCTS);

  if (!options.apply) {
    printSummary(SIO_PRODUCTS);
    console.log('\n✅ Dry-run passed — catalogue and assets are valid. No database changes were made.');
    return;
  }

  const stock = loadStock(options.stockPath!, SIO_PRODUCTS);
  printSummary(SIO_PRODUCTS, stock);
  console.log('\nApplying import...');
  try {
    await applyImport(SIO_PRODUCTS, stock);
  } finally {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(`❌ SIO import failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});
