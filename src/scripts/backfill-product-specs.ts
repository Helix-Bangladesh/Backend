/** `npm run backfill:product-specs`: fills capacityMah and wattage on products saved before those fields existed. */
import '../env';
import { connectDB } from '../data-source';
import { Product } from '../product/product.model';
import { parseCapacityMah, parseWattage } from '../product/product-specs';

(async () => {
    await connectDB();
    let changed = 0;
    for (const product of await Product.find({}).select('title volume capacityMah wattage').lean()) {
        const capacityMah = parseCapacityMah(product.volume, product.title);
        const wattage = parseWattage(product.volume, product.title);
        if (capacityMah !== product.capacityMah || wattage !== product.wattage) {
            await Product.updateOne({ _id: product._id }, { $set: { capacityMah, wattage } });
            changed += 1;
        }
    }
    console.log(`Updated ${changed} product(s).`);
    process.exit(0);
})();
