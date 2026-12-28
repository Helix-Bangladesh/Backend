/**
 * Seed script — populates the Category collection with the storefront's
 * categories in the homepage display order.
 *
 * Usage:  npm run seed:categories
 *
 * Idempotent: an existing slug is skipped, so re-running never overwrites a
 * name, image or order changed in the admin. A legacy category image (from the
 * old category-images collection) is carried over as the category's image when
 * one was uploaded for that slug.
 */

import "../env";
import mongoose from "mongoose";
import { connectDB } from "../data-source";
import { Category } from "../category/category.model";
import { CategoryImage } from "../category-image/category-image.model";

const SEED: { name: string; slug: string; order: number }[] = [
    { name: "Cables", slug: "cables", order: 0 },
    { name: "Accessories", slug: "accessories", order: 1 },
    { name: "Chargers", slug: "chargers", order: 2 },
    { name: "Car Chargers", slug: "car-chargers", order: 3 },
    { name: "Power Banks", slug: "power-banks", order: 4 },
    { name: "Wireless Chargers", slug: "wireless-chargers", order: 5 },
    { name: "Earphones & Headphones", slug: "earphones", order: 6 },
    { name: "Speakers", slug: "speakers", order: 7 },
    { name: "Smart Watches", slug: "smart-watches", order: 8 },
    { name: "Cooling & Fans", slug: "cooling-fans", order: 9 },
    { name: "Power Stations", slug: "power-stations", order: 10 },
    { name: "Mobile Holders", slug: "mobile-holders", order: 11 },
    { name: "Gaming Gear", slug: "gaming-gear", order: 12 },
    { name: "Smart Gadgets", slug: "smart-gadgets", order: 13 },
    { name: "Storage & Memory", slug: "storage-memory", order: 14 },
    { name: "Home Appliances", slug: "home-appliances", order: 15 },
];

async function seed() {
    console.log("⏳ Connecting to MongoDB...");
    await connectDB();

    let created = 0;
    let skipped = 0;

    for (const item of SEED) {
        const existing = await Category.findOne({ slug: item.slug }).exec();

        if (existing) {
            console.log(`⏭  Skipping "${item.name}" — already exists`);
            skipped += 1;
            continue;
        }

        // Carry over a previously uploaded category image, if any.
        const legacy = await CategoryImage.findOne({ categorySlug: item.slug }).lean().exec();

        const category = await Category.create({
            name: item.name,
            slug: item.slug,
            order: item.order,
            isActive: true,
            imageUrl: legacy?.imageUrl,
            imageAlt: legacy?.altText,
        });

        created += 1;
        console.log(`✅ Created "${category.name}" (slug: ${category.slug})`);
    }

    const total = await Category.countDocuments();
    console.log(`\n📦 Categories in DB: ${total} (created ${created}, skipped ${skipped})`);

    await mongoose.disconnect();
    process.exit(0);
}

seed().catch(async (err) => {
    console.error("❌ Seed failed:", err);
    await mongoose.disconnect();
    process.exit(1);
});
