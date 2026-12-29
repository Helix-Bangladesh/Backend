/**
 * One-off migration from 43 single-colour SIO products to 19 products with
 * colour variants. Refuses to run if any existing order references an SIO
 * product, because those orders need the original product ids preserved.
 *
 *   npm run migrate:sio-variants            # report only
 *   npm run migrate:sio-variants -- --apply # delete old SIO rows
 *
 * Follow with: npm run import:sio -- --apply --stock /tmp/sio-stock.json
 */

import '../env';
import mongoose from 'mongoose';
import { connectDB } from '../data-source';
import { Order } from '../order/order.model';
import { Product } from '../product/product.model';
import { SIO_PRODUCTS } from './sio-catalog';

async function main(): Promise<void> {
  const apply = process.argv.includes('--apply');
  await connectDB();

  const existing = await Product.find({ brand: 'SIO' }).select('_id title').lean();
  const ids = existing.map((row) => row._id);
  const referencedOrders = ids.length
    ? await Order.countDocuments({ 'items.product': { $in: ids } })
    : 0;

  const variantCount = SIO_PRODUCTS.reduce((sum, product) => sum + product.variants.length, 0);
  console.log(`Existing SIO products: ${existing.length}`);
  console.log(`Target: ${SIO_PRODUCTS.length} products, ${variantCount} colour variants`);
  console.log(`Orders referencing existing SIO products: ${referencedOrders}`);

  if (referencedOrders > 0) {
    throw new Error('SIO orders already exist. Preserve product ids instead of using this clean migration.');
  }

  if (!apply) {
    console.log('\nDry-run only. Re-run with --apply to remove the old single-colour SIO rows.');
    return;
  }

  const result = await Product.deleteMany({ brand: 'SIO' });
  console.log(`\nRemoved ${result.deletedCount} old SIO product row(s). Run import:sio next.`);
}

main()
  .catch((error: unknown) => {
    console.error(`❌ SIO variant migration failed: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
