/**
 * Local development seed — five products for every brand page.
 *
 * The storefront has brand pages for Anker, Xiaomi, Baseus, UGREEN, Black Shark,
 * Plextone, Jcally, QKZ, Piva and Kinyo, but `seed:local-products` only fills
 * the Toocki catalogue, so every other brand page opened empty. This script
 * writes five sample products per brand (each in a real storefront category),
 * so the brand pages, the shop filters and the admin product list all have data.
 *
 * Usage:  npm run seed:brand-products
 *
 * - Idempotent: a product whose title already exists is left untouched.
 * - Brands that already have five or more products are skipped, so Toocki (the
 *   real local catalogue) is never padded with samples.
 * - Images are the unbranded category artwork rendered to PNG under
 *   `public/products/brand-art/` (site-relative paths served by both the
 *   storefront and the admin app); production should replace them with real
 *   product photos.
 * - Prices and stock are SAMPLE values for local testing, not retail data.
 */

import '../env';
import mongoose from 'mongoose';
import { connectDB } from '../data-source';
import { Product } from '../product/product.model';

const MIN_PRODUCTS_PER_BRAND = 5;

/** [title, shortName, category, main price, sale price, volume, stock, specs, flags] */
type SeedItem = [
    title: string,
    shortName: string,
    category: string,
    price: number,
    salePrice: number,
    volume: string,
    stock: number,
    specs: string[],
    flags?: { best?: boolean; new?: boolean; popular?: boolean },
];

const CATEGORY_LABELS: Record<string, string> = {
    cables: 'charging cable',
    accessories: 'mobile accessory',
    chargers: 'wall charger',
    'car-chargers': 'car charger',
    'power-banks': 'power bank',
    'wireless-chargers': 'wireless charger',
    earphones: 'earphone',
    speakers: 'speaker',
    'smart-watches': 'smart watch',
    'cooling-fans': 'cooling fan',
    'power-stations': 'power station',
    'mobile-holders': 'mobile holder',
    'gaming-gear': 'gaming accessory',
    'smart-gadgets': 'smart gadget',
    'storage-memory': 'storage device',
    'home-appliances': 'home appliance',
};

/** Category slug -> artwork file under `public/products/brand-art/`. */
const ART_BY_CATEGORY: Record<string, string> = {
    cables: 'cable',
    accessories: 'accessories',
    chargers: 'charger',
    'car-chargers': 'car-charger',
    'power-banks': 'power-bank',
    'wireless-chargers': 'wireless-charger',
    earphones: 'earphones',
    speakers: 'speaker',
    'smart-watches': 'smartwatch',
    'cooling-fans': 'fan',
    'power-stations': 'power-station',
    'mobile-holders': 'holder',
    'gaming-gear': 'gamepad',
    'smart-gadgets': 'smart-gadget',
    'storage-memory': 'memory',
    'home-appliances': 'appliance',
};

const PRODUCTS_BY_BRAND: Record<string, SeedItem[]> = {
    Anker: [
        ['Anker 20W USB-C Fast Charger', '20W USB-C Fast Charger', 'chargers', 1290, 990, '20W', 24, ['20W Power Delivery', 'USB-C output', 'Compact foldable plug', 'MultiProtect safety']],
        ['Anker PowerCore 10000mAh Power Bank', 'PowerCore 10000mAh Power Bank', 'power-banks', 3290, 2750, '10000mAh', 0, ['10000mAh capacity', '22.5W Max output', 'Dual output ports', 'Lightweight aluminium body'], { best: true }],
        ['Anker 313 USB-C to USB-C Cable 1.8m', '313 USB-C to USB-C Cable 1.8m', 'cables', 990, 750, '60W · 1.8m', 30, ['60W charging', '1.8 m length', 'Nylon braided', 'USB-C to USB-C']],
        ['Anker Soundcore P20i True Wireless Earbuds', 'Soundcore P20i True Wireless Earbuds', 'earphones', 2790, 2290, '', 0, ['10mm drivers', '30h battery with case', 'IPX5 water resistant', 'Bluetooth 5.3'], { new: true }],
        ['Anker MagGo 15W Wireless Charging Pad', 'MagGo 15W Wireless Charging Pad', 'wireless-chargers', 3990, 3490, '15W', 10, ['15W magnetic charging', 'Strong magnet hold', 'USB-C input', 'Slim desk pad'], { popular: true }],
    ],
    Xiaomi: [
        ['Xiaomi 67W GaN Fast Charger 2C + 1A', '67W GaN Charger 2C + 1A', 'chargers', 2990, 2490, '67W', 0, ['67W GaN output', '2 × USB-C + 1 × USB-A', 'Foldable plug', 'Smart chip protection'], { best: true }],
        ['Xiaomi Redmi 20000mAh 18W Power Bank', 'Redmi 20000mAh Power Bank', 'power-banks', 2890, 2390, '20000mAh', 16, ['20000mAh capacity', '18W fast charging', 'USB-C + USB-A ports', '12-layer protection']],
        ['Xiaomi Smart Band 8', 'Smart Band 8', 'smart-watches', 3990, 3490, '', 0, ['1.62" AMOLED display', '16-day battery life', '150+ sport modes', '5ATM water resistant'], { new: true }],
        ['Xiaomi Bluetooth Speaker Mini', 'Bluetooth Speaker Mini', 'speakers', 1990, 1690, '', 22, ['Pocket size speaker', 'Bluetooth 5.3', '6h playback', 'Built-in mic'], { popular: true }],
        ['Xiaomi Mi USB-C Braided Cable 1m', 'Mi USB-C Braided Cable 1m', 'cables', 690, 490, '60W · 1m', 35, ['60W charging', '1 m braided cord', 'USB-C to USB-C', 'Aluminium housing']],
    ],
    Baseus: [
        ['Baseus GaN3 Pro 65W Desktop Charger', 'GaN3 Pro 65W Desktop Charger', 'chargers', 3290, 2790, '65W', 0, ['65W GaN3 output', '2 × USB-C + 2 × USB-A', 'Compact desktop body', 'Foldable plug'], { best: true }],
        ['Baseus 100W Retractable Car Charger', '100W Retractable Car Charger', 'car-chargers', 2490, 1990, '100W', 14, ['100W Max output', 'Retractable cable', 'Dual USB-C ports', 'LED voltage display']],
        ['Baseus Magnetic 15W Wireless Charger', 'Magnetic 15W Wireless Charger', 'wireless-chargers', 2290, 1890, '15W', 20, ['15W magnetic charging', 'Aluminium body', 'USB-C input', 'Smart heat control']],
        ['Baseus 10000mAh Magnetic Power Bank', '10000mAh Magnetic Power Bank', 'power-banks', 3690, 3190, '10000mAh', 0, ['10000mAh capacity', 'Magnetic wireless output', '20W USB-C PD', 'Slim rounded design'], { new: true }],
        ['Baseus 240W USB-C to USB-C Cable 1.2m', '240W USB-C to USB-C Cable 1.2m', 'cables', 750, 590, '240W · 1.2m', 28, ['240W Power Delivery', '1.2 m braided jacket', 'USB-C to USB-C', 'Zinc alloy connectors'], { popular: true }],
    ],
    UGREEN: [
        ['UGREEN Nexode 45W GaN Charger', 'Nexode 45W GaN Charger', 'chargers', 2690, 2190, '45W', 18, ['45W GaN output', 'Dual USB-C ports', 'Foldable plug', 'Thermal Guard safety'], { best: true }],
        ['UGREEN 140W USB-C to USB-C Cable 1m', '140W USB-C Cable 1m', 'cables', 1190, 950, '140W · 1m', 26, ['140W PD 3.1', '1 m braided cord', 'E-marker chip', 'USB-C to USB-C']],
        ['UGREEN 20000mAh 100W Power Bank', '20000mAh 100W Power Bank', 'power-banks', 5990, 5290, '20000mAh', 0, ['20000mAh capacity', '100W two-way PD', 'Digital display', 'Airline-safe design'], { popular: true }],
        ['UGREEN 6-in-1 USB-C Hub', '6-in-1 USB-C Hub', 'smart-gadgets', 3290, 2790, '', 15, ['HDMI 4K output', '3 × USB-A ports', 'SD / microSD reader', '100W PD pass-through']],
        ['UGREEN 15W Wireless Charger Stand', '15W Wireless Charger Stand', 'wireless-chargers', 1990, 1590, '15W', 0, ['15W fast wireless charging', 'Adjustable stand', 'USB-C input', 'Case friendly'], { new: true }],
    ],
    'Black Shark': [
        ['Black Shark FunCooler 4 Pro', 'FunCooler 4 Pro', 'cooling-fans', 2990, 2490, '27W', 0, ['27W semiconductor cooling', 'RGB lighting', 'App control', 'Clip-on design'], { best: true }],
        ['Black Shark Lucifer T6 Gaming Earbuds', 'Lucifer T6 Gaming Earbuds', 'earphones', 2790, 2290, '', 0, ['Low-latency game mode', '13mm drivers', 'Dual mic ENC', '30h battery'], { new: true }],
        ['Black Shark 20000mAh Gaming Power Bank', '20000mAh Gaming Power Bank', 'power-banks', 4290, 3690, '20000mAh', 10, ['20000mAh capacity', '22.5W fast charge', 'Dual output ports', 'Digital display']],
        ['Black Shark Bluetooth Gamepad Controller', 'Bluetooth Gamepad Controller', 'gaming-gear', 3490, 2990, '', 12, ['Bluetooth 5.0', 'Adjustable brightness', 'Phone clip included', '300+ compatible games'], { popular: true }],
        ['Black Shark Magnetic Phone Cooler', 'Magnetic Phone Cooler', 'mobile-holders', 1990, 1590, '', 16, ['Magnetic attachment', 'Quiet turbine fan', 'USB-C powered', 'RGB halo light']],
    ],
    Plextone: [
        ['Plextone G30 Dual-Mic Gaming Earphone', 'G30 Dual-Mic Gaming Earphone', 'earphones', 1490, 1190, '', 0, ['Dual microphone', '10mm drivers', 'In-line control', '3.5mm jack'], { best: true }],
        ['Plextone X56 Gaming Earbuds', 'X56 Gaming Earbuds', 'earphones', 1290, 990, '', 30, ['Hi-Fi sound', 'Memory foam tips', 'Braided cable', '3.5mm jack']],
        ['Plextone X17 Portable Gaming Speaker', 'X17 Portable Gaming Speaker', 'speakers', 1790, 1390, '', 0, ['5W speaker output', 'Bluetooth 5.0', 'Aux input', '6h playtime'], { new: true }],
        ['Plextone BT-05 Bluetooth Neckband', 'BT-05 Bluetooth Neckband', 'earphones', 1690, 1290, '', 22, ['Bluetooth 5.2', '12h playback', 'Magnetic earbuds', 'Fast charge']],
        ['Plextone Phone Gaming Grip', 'Phone Gaming Grip', 'gaming-gear', 890, 690, '', 25, ['One-hand grip', 'Adjustable clamp', 'Anti-slip pads', 'Lightweight build'], { popular: true }],
    ],
    Jcally: [
        ['Jcally EP05 In-Ear Monitor Earphone', 'EP05 In-Ear Monitor', 'earphones', 1290, 990, '', 0, ['10mm dynamic driver', 'Detachable 0.78mm cable', 'Metal housing', '3.5mm jack'], { best: true }],
        ['Jcally JA3 USB-C to 3.5mm DAC Dongle', 'JA3 USB-C to 3.5mm DAC', 'accessories', 890, 690, '', 32, ['Built-in DAC', '32-bit / 384kHz', 'USB-C to 3.5mm', 'Aluminium shell'], { popular: true }],
        ['Jcally JM20 Hi-Fi DAC Dongle', 'JM20 Hi-Fi DAC Dongle', 'accessories', 1690, 1390, '', 0, ['Dual DAC chip', '3.5mm + 4.4mm', 'Low noise floor', 'USB-C input'], { new: true }],
        ['Jcally JC08 Earphone Upgrade Cable', 'JC08 Earphone Upgrade Cable', 'cables', 1190, 950, '', 20, ['0.78mm 2-pin', 'Silver-plated copper', '3.5mm plug', '1.2 m length']],
        ['Jcally EP10 In-Ear Earphone', 'EP10 In-Ear Earphone', 'earphones', 990, 790, '', 26, ['10mm driver', 'Tangle-free cable', 'In-line mic', '3.5mm jack']],
    ],
    QKZ: [
        ['QKZ AK6 Pro In-Ear Monitor', 'AK6 Pro In-Ear Monitor', 'earphones', 990, 750, '', 0, ['Dynamic driver', 'Metal faceplate', 'Detachable 2-pin cable', '3.5mm jack'], { best: true }],
        ['QKZ VK4 Hi-Fi Dynamic Earphone', 'VK4 Hi-Fi Dynamic Earphone', 'earphones', 1190, 890, '', 26, ['10mm dynamic driver', 'Deep bass tuning', 'Braided cable', '3.5mm jack']],
        ['QKZ DM7 Metal Earphone', 'DM7 Metal Earphone', 'earphones', 890, 690, '', 28, ['Full metal housing', 'Balanced sound', 'In-line mic', '3.5mm jack']],
        ['QKZ CK8 Sport Earphones', 'CK8 Sport Earphones', 'earphones', 790, 590, '', 0, ['Ear-hook sport fit', 'Sweat resistant', 'In-line mic', '3.5mm jack'], { new: true }],
        ['QKZ 3.5mm Audio Cable 1.2m', '3.5mm Audio Cable 1.2m', 'cables', 490, 350, '', 40, ['3.5mm to 3.5mm', '1.2 m braided', 'Gold-plated plugs', 'Aux audio'], { popular: true }],
    ],
    Piva: [
        ['Piva 20W USB-C PD Charger', '20W USB-C PD Charger', 'chargers', 990, 750, '20W', 0, ['20W Power Delivery', 'USB-C output', 'Compact body', 'Over-current protection'], { popular: true }],
        ['Piva 10000mAh Power Bank', '10000mAh Power Bank', 'power-banks', 1690, 1390, '10000mAh', 22, ['10000mAh capacity', '22.5W fast charging', 'Dual output ports', 'Slim matte body']],
        ['Piva Braided USB-C Cable 1m', 'Braided USB-C Cable 1m', 'cables', 390, 290, '60W · 1m', 45, ['60W charging', '1 m braided jacket', 'USB-C to USB-C', 'Tangle-free']],
        ['Piva Mini Bluetooth Speaker', 'Mini Bluetooth Speaker', 'speakers', 1490, 1190, '', 0, ['Bluetooth 5.0', '5W output', '6h playback', 'TF card slot'], { new: true }],
        ['Piva Car Phone Holder', 'Car Phone Holder', 'mobile-holders', 790, 590, '', 30, ['Air vent clip', '360° rotation', 'One-hand mount', 'Anti-slip grip'], { best: true }],
    ],
    Kinyo: [
        ['Kinyo WiFi Smart Plug 16A', 'WiFi Smart Plug 16A', 'smart-gadgets', 1190, 890, '', 0, ['WiFi app control', '16A load support', 'Timer & schedule', 'Overload protection'], { popular: true }],
        ['Kinyo Rechargeable Desk Fan', 'Rechargeable Desk Fan', 'cooling-fans', 1990, 1590, '', 0, ['3 speed levels', 'Rechargeable battery', 'Low noise motor', 'USB-C charging'], { new: true }],
        ['Kinyo LED Desk Lamp', 'LED Desk Lamp', 'home-appliances', 1690, 1390, '', 14, ['3 colour temperatures', 'Stepless dimming', 'USB powered', 'Foldable arm']],
        ['Kinyo Portable Bluetooth Speaker', 'Portable Bluetooth Speaker', 'speakers', 1490, 1190, '', 22, ['Bluetooth 5.0', '6W output', 'Built-in mic', '8h playback'], { best: true }],
        ['Kinyo 20000mAh Power Bank', '20000mAh Power Bank', 'power-banks', 2490, 1990, '20000mAh', 16, ['20000mAh capacity', '22.5W fast charge', 'Dual USB outputs', 'LED indicator']],
    ],
};

const imageFor = (category: string) => `/products/brand-art/${ART_BY_CATEGORY[category] ?? 'accessories'}.png`;

const seed = async (): Promise<void> => {
    await connectDB();

    let created = 0;
    let skipped = 0;

    for (const [brand, items] of Object.entries(PRODUCTS_BY_BRAND)) {
        const existingCount = await Product.countDocuments({ brand });
        const brandHasEnough = existingCount >= MIN_PRODUCTS_PER_BRAND;
        if (brandHasEnough) {
            console.log(`~ ${brand} already has ${existingCount} products — skipped`);
        }

        let brandCreated = 0;

        for (const [title, shortName, category, price, salePrice, volume, stock, specs, flags] of items) {
            const existing = await Product.findOne({ title }).lean();
            if (existing) {
                // A sold-out sample stays sold out even when the brand is already seeded.
                if (stock === 0 && existing.stock > 0) {
                    await Product.updateOne({ title }, { $set: { stock: 0 } });
                    console.log(`~ marked sold out ${title}`);
                }
                if (!brandHasEnough) skipped += 1;
                continue;
            }

            if (brandHasEnough) continue;

            const image = imageFor(category);
            const badge = flags?.best ? 'Best' : flags?.new ? 'New' : undefined;

            await Product.create({
                title,
                shortName,
                brand,
                category,
                description: `${shortName} by ${brand} — ${specs.join(', ')}. Genuine ${brand} ${
                    CATEGORY_LABELS[category] ?? 'product'
                }, available now at Helix.`,
                ingredients: specs.join('\n'),
                keyIngredients: specs.map((name) => ({ name })),
                price,
                salePrice,
                volume,
                images: [image],
                hoverImage: image,
                stock,
                lowStockThreshold: 5,
                availabilityMode: 'in_stock',
                badge,
                isBestSeller: Boolean(flags?.best),
                isNewArrival: Boolean(flags?.new),
                isPopularPick: Boolean(flags?.popular),
            });

            created += 1;
            brandCreated += 1;
        }

        if (!brandHasEnough) console.log(`+ ${brand}: created ${brandCreated} products`);
    }

    console.log(
        `\nDone. ${created} created, ${skipped} already present, ${await Product.countDocuments()} total products.`
    );
    await mongoose.disconnect();
};

seed().catch(async (error) => {
    console.error('❌ Brand product seed failed:', error);
    await mongoose.disconnect();
    process.exit(1);
});
