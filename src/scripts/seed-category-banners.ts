/**
 * Seed sample homepage category banners (`npm run seed:category-banners`).
 *
 * Inserts one sample banner per category using the bundled site-relative artwork
 * in `frontend/public/banners/`. Idempotent: existing banners are never
 * overwritten, so re-running after real uploads is safe.
 */
import '../env';
import { connectDB } from '../data-source';
import CategoryBanner, { CATEGORY_BANNER_SLUGS } from '../category-banner/category-banner.model';

const LABELS: Record<(typeof CATEGORY_BANNER_SLUGS)[number], string> = {
  'power-banks': 'Power Banks',
  chargers: 'Chargers',
  cables: 'Cables',
  'wireless-chargers': 'Wireless Chargers',
  'car-chargers': 'Car Chargers',
  accessories: 'Accessories',
};

(async () => {
  await connectDB();
  let created = 0;

  for (const slug of CATEGORY_BANNER_SLUGS) {
    const existing = await CategoryBanner.findOne({ categorySlug: slug }).lean().exec();
    if (existing) {
      console.log(`= ${slug}: banner already exists, skipped`);
      continue;
    }

    await CategoryBanner.create({
      categorySlug: slug,
      imageUrl: `/banners/${slug}-sample.svg`,
      targetUrl: `/shop?category=${slug}`,
      altText: `Toocki ${LABELS[slug]} banner`,
      isActive: true,
    });
    created += 1;
    console.log(`+ ${slug}: sample banner created`);
  }

  console.log(`Done. Created ${created} category banner(s).`);
  process.exit(0);
})();
