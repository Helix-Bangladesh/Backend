/**
 * Local development seed — a small real Toocki catalogue for the admin panel.
 *
 * The storefront ships 29 preview photos under `public/products/toocki-test/`
 * and a bundled fallback catalogue, but a fresh MongoDB has zero products, so
 * the admin Products page is empty. This script writes a curated set of those
 * products into the database so the admin tools (list, edit, stock, dashboard)
 * have something real to work with.
 *
 * Usage:  npm run seed:local-products
 *
 * - Idempotent: creates missing products and REFRESHES PRICING on existing ones,
 *   so re-running after a price change is safe; titles, images and stock are
 *   never overwritten.
 * - `DISCOUNTS` below maps each slug to a main (crossed-out) price and a sale
 *   price — the amount the customer actually pays. The model serializes these
 *   as `compareAtPrice` / `price` on the API. Example: 690 main -> 490 sale.
 * - Prices and stock are SAMPLE values for local testing, not retail data.
 * - Images are site-relative paths served by both `frontend/public` and
 *   `admin/public`; production should replace them with ImageKit URLs.
 * - Uses the Product model directly (like `seed:brands`), so the pre-save hook
 *   derives slug/wattage exactly as an API-created product would.
 */

import '../env';
import mongoose from 'mongoose';
import { connectDB } from '../data-source';
import { Product } from '../product/product.model';

type SeedProduct = {
    slug: string;
    title: string;
    shortName: string;
    category: string;
    price: number;
    volume: string;
    images: string[];
    description: string;
    ingredients: string;
    keyIngredients: Array<{ name: string }>;
    stock: number;
    badge?: 'Sale' | 'Best' | 'New';
    isNewArrival?: boolean;
    isBestSeller?: boolean;
    isPopularPick?: boolean;
};

const BRAND = 'Toocki';
const img = (file: string) => `/products/toocki-test/${file}`;

const PRODUCTS: SeedProduct[] = [
    {
        slug: 'toocki-joy-66w-digital-display-usb-a-to-usb-c-cable-2m-black',
        title: 'Toocki Joy 66W Digital Display USB-A to USB-C Cable 2M Black',
        shortName: 'Joy 66W Digital Display USB-A to USB-C Cable 2M',
        category: 'cables',
        price: 450,
        volume: '66W · 2m',
        images: ['/products/800x800_662802912B-1.webp', '/products/800x800_662802912B-2.webp'],
        description:
            'Official Toocki Joy 66W fast-charging cable with a live LED wattage display. USB-A to USB-C, 6A current and 480 Mbps data transfer, built with aluminium-alloy connectors and a 2 m nylon-braided cord.',
        ingredients:
            'Power: 66W\nCurrent: 6A\nTransmission: 480 Mbps\nConnector: USB-A to USB-C\nLength: 2 m\nMaterial: Aluminium alloy + nylon braided\nFeature: LED power display',
        keyIngredients: [
            { name: '66W fast charging' },
            { name: '6A high current' },
            { name: 'Live LED wattage display' },
            { name: '480 Mbps data sync' },
            { name: '2 m nylon braided' },
        ],
        stock: 50,
        badge: 'New',
        isNewArrival: true,
    },
    {
        slug: 'toocki-100w-usb-c-to-usb-c-cable-2m-led-display-black',
        title: 'Toocki 100W USB-C to USB-C Cable 2m Braided Fast Charging Cord with LED Power Display - Black',
        shortName: '100W USB-C to USB-C LED Display Cable 2m - Black',
        category: 'cables',
        price: 990,
        volume: '100W · 2m',
        images: [img('03.webp')],
        description:
            'Toocki 100W Max USB-C to USB-C cable with a built-in LED wattage display. Zinc-alloy housing, nylon-braided jacket and orange-accented connectors for laptops, tablets and phones.',
        ingredients:
            'Power: 100W Max\nConnector: USB-C to USB-C\nLength: 2 m\nMaterial: Zinc alloy + nylon braided\nFeature: LED wattage display',
        keyIngredients: [
            { name: '100W Max Power Delivery' },
            { name: 'LED wattage display' },
            { name: 'USB-C to USB-C' },
            { name: 'Nylon braided jacket' },
            { name: '2 m length' },
        ],
        stock: 35,
        badge: 'Best',
        isBestSeller: true,
    },
    {
        slug: 'toocki-240w-usb-c-cable-2m-90-degree-elbow-led-display-black',
        title: 'Toocki 240W USB-C Cable 2m, 90-Degree Elbow, LED Display - Black',
        shortName: '240W USB-C Cable 2m, 90° Elbow, LED Display - Black',
        category: 'cables',
        price: 1450,
        volume: '240W · 2m',
        images: [img('09.webp')],
        description:
            'Toocki 240W Max USB-C cable with a 90-degree elbow connector and a live LED power display. Rated for PD 3.1 laptop charging with a braided 2 m cord.',
        ingredients:
            'Power: 240W Max PD 3.1\nConnector: USB-C to USB-C (90° elbow)\nLength: 2 m\nMaterial: Zinc alloy + nylon braided\nFeature: LED wattage display',
        keyIngredients: [
            { name: '240W Max PD 3.1' },
            { name: '90-degree elbow connector' },
            { name: 'Live LED wattage display' },
            { name: '2 m braided cord' },
            { name: 'Laptop-grade E-marker' },
        ],
        stock: 0,
        isPopularPick: true,
    },
    {
        slug: 'toocki-c-c-240w-display-data-cable-1-meter-gray',
        title: 'Toocki C-C 240W Display Data Cable 1 Meter Gray',
        shortName: 'C-C 240W Display Data Cable 1 Meter Gray',
        category: 'cables',
        price: 1250,
        volume: '240W · 1m',
        images: [img('24.webp')],
        description:
            'Toocki 240W PD USB-C to USB-C cable with a cyan LED power display and gold-plated connectors. Silver-grey aluminium shells and a soft white braided jacket.',
        ingredients:
            'Power: 240W PD\nConnector: USB-C to USB-C (gold plated)\nLength: 1 m\nMaterial: Aluminium alloy + braided\nFeature: LED wattage display',
        keyIngredients: [
            { name: '240W Power Delivery' },
            { name: 'Live wattage display' },
            { name: 'Gold-plated USB-C' },
            { name: '1 m braided cable' },
            { name: 'Silver-grey finish' },
        ],
        stock: 20,
    },
    {
        slug: 'toocki-c-c-240w-data-cable-1-meter-green-pink-gradient',
        title: 'Toocki C-C 240W Data Cable 1 Meter Green-Pink Gradient',
        shortName: 'C-C 240W Data Cable 1m Green-Pink Gradient',
        category: 'cables',
        price: 750,
        volume: '240W · 1m',
        images: [img('20.webp')],
        description:
            'Toocki 240W Max USB-C to USB-C data cable in a pink and green gradient. Soft-touch braided jacket with colour-matched aluminium connector shells.',
        ingredients:
            'Power: 240W Max\nConnector: USB-C to USB-C\nLength: 1 m\nMaterial: Aluminium alloy + braided\nColour: Pink / green gradient',
        keyIngredients: [
            { name: '240W Max output' },
            { name: 'Soft-touch braided jacket' },
            { name: 'USB-C to USB-C' },
            { name: '1 m length' },
            { name: 'Pink / green gradient' },
        ],
        stock: 40,
        badge: 'New',
        isNewArrival: true,
    },
    {
        slug: 'toocki-140w-usb-c-to-dual-usb-c-charging-cable-1-2m-cherry-red',
        title: 'Toocki 140W USB-C to Dual USB-C Charging Cable 1.2M Smart Power Splitter - Cherry Red',
        shortName: '140W USB-C to Dual USB-C Cable 1.2M - Cherry Red',
        category: 'cables',
        price: 1350,
        volume: '140W · 1.2m',
        images: [img('07.webp')],
        description:
            'Toocki 140W smart power-splitter cable: one USB-C input feeds two USB-C outputs so a laptop and a phone can charge together. Cherry-red braided jacket, 1.2 m.',
        ingredients:
            'Power: 140W total\nConnector: USB-C to dual USB-C\nLength: 1.2 m\nMaterial: Aluminium alloy + braided\nFeature: Smart power splitter',
        keyIngredients: [
            { name: '140W total output' },
            { name: 'Smart power splitter' },
            { name: 'Dual USB-C outputs' },
            { name: '1.2 m braided cord' },
            { name: 'Cherry red finish' },
        ],
        stock: 18,
    },
    {
        slug: 'toocki-2-in-1-usb-c-cable-with-apple-watch-wireless-charger-100w',
        title: 'Toocki 2-in-1 USB-C Cable with Apple Watch Wireless Charger, 100W Fast Charging Data Cord 1.2m Braided Black',
        shortName: '2-in-1 100W USB-C Cable + Watch Charger 1.2m',
        category: 'cables',
        price: 1350,
        volume: '100W · 1.2m',
        images: [img('01.webp')],
        description:
            'Toocki 2-in-1 cable: a 100W USB-C charging lead with an integrated magnetic Apple Watch charging puck. Braided 1.2 m cord in blue-grey aluminium housing.',
        ingredients:
            'Power: 100W\nConnector: USB-C to USB-C\nWatch charger: Magnetic puck\nLength: 1.2 m\nMaterial: Aluminium alloy + braided',
        keyIngredients: [
            { name: '100W USB-C charging' },
            { name: 'Magnetic Apple Watch puck' },
            { name: '2-in-1 design' },
            { name: '1.2 m braided cord' },
            { name: 'Zinc-alloy housing' },
        ],
        stock: 22,
    },
    {
        slug: 'toocki-80w-desktop-charging-station-retractable-cable-pad-black',
        title: 'Toocki 80W Desktop Charging Station, Retractable Cable + Pad - Black',
        shortName: '80W Desktop Charging Station with Pad - Black',
        category: 'chargers',
        price: 2250,
        volume: '80W',
        images: [img('21.webp')],
        description:
            'Toocki 80W GaN desktop charging station with a tilting magnetic wireless charging pad, a 60W retractable USB-C cable, plus USB-A and USB-C ports. EU plug included.',
        ingredients:
            'Power: 80W GaN\nWireless pad: Magnetic, tilting\nBuilt-in cable: 60W retractable USB-C\nPorts: USB-A + USB-C\nPlug: EU two-pin',
        keyIngredients: [
            { name: '80W GaN desktop station' },
            { name: '60W retractable USB-C cable' },
            { name: 'Magnetic wireless charging pad' },
            { name: 'USB-A + USB-C ports' },
            { name: 'EU plug' },
        ],
        stock: 0,
        badge: 'Best',
        isBestSeller: true,
    },
    {
        slug: 'toocki-120w-quad-port-car-charger-3-usb-c-1-usb-a',
        title: 'Toocki C47 Series 120W Quad Port Car Charger, 3 USB-C + 1 USB-A',
        shortName: '120W Quad Port Car Charger 3C + 1A',
        category: 'car-chargers',
        price: 1650,
        volume: '120W',
        images: [img('23.webp')],
        description:
            'Toocki C47 Series 120W car charger with four outputs — three USB-C and one USB-A — and a cyan ambient light ring. Powers phones, tablets and laptops on the road.',
        ingredients:
            'Power: 120W total\nPorts: 3 × USB-C + 1 × USB-A\nInput: 12V / 24V car socket\nFeature: Ambient light ring',
        keyIngredients: [
            { name: '120W total output' },
            { name: '3 × USB-C + 1 × USB-A' },
            { name: 'Ambient light ring' },
            { name: '12V / 24V car socket' },
            { name: 'Multi-device fast charging' },
        ],
        stock: 15,
    },
    {
        slug: 'toocki-car-air-vent-holder-black',
        title: 'Toocki Car Air Vent Holder Black',
        shortName: 'Car Air Vent Holder Black',
        category: 'accessories',
        price: 690,
        volume: '',
        images: [img('25.webp')],
        description:
            'Toocki car air-vent phone holder with a one-hand push-down release, anti-slip grips and an adjustable vent clamp. Matte black finish.',
        ingredients:
            'Mount: Air vent clip\nRelease: One-hand push-down\nGrip: Anti-slip pads\nColour: Matte black',
        keyIngredients: [
            { name: 'Air-vent clip mount' },
            { name: 'One-hand push-down release' },
            { name: 'Anti-slip grip' },
            { name: 'Adjustable clamp' },
        ],
        stock: 30,
    },
];

/**
 * Main price (shown struck through) -> sale price (what the customer pays).
 *
 * In the Mongoose model `price` is the main price and `salePrice` is the
 * discount. The API then swaps them into `compareAtPrice` / `price`, which is
 * what the storefront card renders. Every product below has a discount, so
 * the shop shows "SAVE X%" badges across the catalogue.
 *
 * The ৳450 Joy cable keeps ৳450 as the price the customer pays (it was fixed
 * by the owner), so its main price is set higher instead of cutting it.
 */
const DISCOUNTS: Record<string, { price: number; salePrice: number }> = {
    'toocki-joy-66w-digital-display-usb-a-to-usb-c-cable-2m-black': { price: 590, salePrice: 450 },
    'toocki-100w-usb-c-to-usb-c-cable-2m-led-display-black': { price: 990, salePrice: 690 },
    'toocki-240w-usb-c-cable-2m-90-degree-elbow-led-display-black': { price: 1450, salePrice: 990 },
    'toocki-c-c-240w-display-data-cable-1-meter-gray': { price: 1250, salePrice: 890 },
    'toocki-c-c-240w-data-cable-1-meter-green-pink-gradient': { price: 750, salePrice: 550 },
    'toocki-140w-usb-c-to-dual-usb-c-charging-cable-1-2m-cherry-red': { price: 1350, salePrice: 990 },
    'toocki-2-in-1-usb-c-cable-with-apple-watch-wireless-charger-100w': { price: 1350, salePrice: 990 },
    'toocki-80w-desktop-charging-station-retractable-cable-pad-black': { price: 2250, salePrice: 1690 },
    'toocki-120w-quad-port-car-charger-3-usb-c-1-usb-a': { price: 1650, salePrice: 1190 },
    'toocki-car-air-vent-holder-black': { price: 690, salePrice: 490 },
};

const seed = async (): Promise<void> => {
    await connectDB();

    let created = 0;
    let repriced = 0;

    for (const item of PRODUCTS) {
        const discount = DISCOUNTS[item.slug];
        const pricing: { price: number; salePrice?: number } = discount
            ? { price: discount.price, salePrice: discount.salePrice }
            : { price: item.price };

        // Match on TITLE, not slug: the model's pre-save hook rewrites `slug`
        // from the title on every create, so a hand-written slug is not stable.
        const existing = await Product.findOne({ title: item.title }).lean();

        if (existing) {
            const stockUpdate = item.stock === 0 && existing.stock > 0 ? { stock: 0 } : {};
            if (item.stock === 0 && existing.stock > 0) {
                console.log(`~ marked sold out ${item.slug}`);
            }
            if (discount || Object.keys(stockUpdate).length > 0) {
                await Product.updateOne({ title: item.title }, { $set: { ...(discount ? pricing : {}), ...stockUpdate } });
                if (discount) {
                    repriced += 1;
                    console.log(`~ repriced ${item.slug} — BDT ${discount.price} → ${discount.salePrice}`);
                }
            }
            continue;
        }

        await Product.create({
            ...item,
            ...pricing,
            brand: BRAND,
            hoverImage: item.images[0],
            lowStockThreshold: 5,
            availabilityMode: 'in_stock',
        });

        created += 1;
        console.log(`+ created  ${item.title} — BDT ${pricing.price}${pricing.salePrice ? ` → ${pricing.salePrice}` : ''}`);
    }

    console.log(
        `\nDone. ${created} created, ${repriced} repriced, ${await Product.countDocuments()} total products.`
    );
    await mongoose.disconnect();
};

seed().catch(async (error) => {
    console.error('❌ Local product seed failed:', error);
    await mongoose.disconnect();
    process.exit(1);
});
