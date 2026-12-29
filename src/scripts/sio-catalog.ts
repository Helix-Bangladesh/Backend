/**
 * SIO launch catalogue — only SKUs that have a dedicated clean product render
 * in the supplier folders. Packaging-only SC44/SC46 variants and photo-less
 * charger bundles are deliberately excluded.
 *
 * Source specs: `SIO brand/SIO 2026.9.6..pdf` plus the product imagery.
 * `price` values are provisional BDT market estimates (no public SIO retail
 * listings were found), and `stock` is intentionally unset until the owner
 * supplies per-SKU quantities. Run `import-sio-products.ts` to validate/import.
 */
export type SioCatalogProduct = {
  sku: string;
  title: string;
  shortName: string;
  category: "cables" | "chargers";
  price: number;
  compareAtPrice: number | null;
  volume: string;
  images: string[];
  description: string;
  ingredients: string;
  howToUse: string;
  keyIngredients: Array<{ name: string }>;
  stock: number | null;
  model: string;
  color: string;
  connector?: string;
  length?: string;
  material?: string;
  wattage: number;
  barcode: string | null;
};

export const SIO_PRODUCTS: SioCatalogProduct[] = [
  {
    "sku": "SC43-BLACK-1.0M-USB-ATOMICRO-USB",
    "title": "SIO DURACORE 10W USB-A to Micro-USB Fast Charging Cable 1.0m - Black",
    "shortName": "DURACORE 10W USB-A to Micro-USB Cable 1.0m - Black",
    "category": "cables",
    "price": 390,
    "compareAtPrice": null,
    "volume": "10W · 1.0m",
    "images": [
      "/products/sio/sc43-44/clean-1.webp",
      "/products/sio/sc43-44/pack-1.webp"
    ],
    "description": "SIO DURACORE 10W fast charging cable with USB-A to Micro-USB connectors, 1.0m length and Black finish. Built with an aluminum connector shell and a 24-strand nylon braid for everyday durability. Model SC43.",
    "ingredients": "Brand: SIO\nModel: SC43\nSeries: DURACORE\nConnector: USB-A to Micro-USB\nOutput: 5V=2A 10W\nRated power: 10W\nLength: 1.0m\nColor: Black\nMaterial: Aluminum shell + 24-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "10W fast charging"
      },
      {
        "name": "USB-A to Micro-USB"
      },
      {
        "name": "Aluminum connector shell"
      },
      {
        "name": "24-strand nylon braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC43",
    "color": "Black",
    "connector": "USB-A to Micro-USB",
    "length": "1.0m",
    "wattage": 10,
    "material": "Aluminum shell + 24-strand nylon braid",
    "barcode": "5692026101677"
  },
  {
    "sku": "SC43-BLACK-1.0M-USB-ATOTYPE-C",
    "title": "SIO DURACORE 18W USB-A to USB-C Fast Charging Cable 1.0m - Black",
    "shortName": "DURACORE 18W USB-A to USB-C Cable 1.0m - Black",
    "category": "cables",
    "price": 450,
    "compareAtPrice": null,
    "volume": "18W · 1.0m",
    "images": [
      "/products/sio/sc43-44/clean-4.webp",
      "/products/sio/sc43-44/pack-2.webp"
    ],
    "description": "SIO DURACORE 18W fast charging cable with USB-A to USB-C connectors, 1.0m length and Black finish. Built with an aluminum connector shell and a 24-strand nylon braid for everyday durability. Model SC43.",
    "ingredients": "Brand: SIO\nModel: SC43\nSeries: DURACORE\nConnector: USB-A to USB-C\nOutput: 9V=2A 18W\nRated power: 18W\nLength: 1.0m\nColor: Black\nMaterial: Aluminum shell + 24-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "18W fast charging"
      },
      {
        "name": "USB-A to USB-C"
      },
      {
        "name": "Aluminum connector shell"
      },
      {
        "name": "24-strand nylon braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC43",
    "color": "Black",
    "connector": "USB-A to Type-C",
    "length": "1.0m",
    "wattage": 18,
    "material": "Aluminum shell + 24-strand nylon braid",
    "barcode": "5692026101684"
  },
  {
    "sku": "SC43-BLACK-1.0M-USB-ATOLIGHTNING",
    "title": "SIO DURACORE 12W USB-A to Lightning Fast Charging Cable 1.0m - Black",
    "shortName": "DURACORE 12W USB-A to Lightning Cable 1.0m - Black",
    "category": "cables",
    "price": 450,
    "compareAtPrice": null,
    "volume": "12W · 1.0m",
    "images": [
      "/products/sio/sc43-44/clean-5.webp",
      "/products/sio/sc43-44/pack-3.webp"
    ],
    "description": "SIO DURACORE 12W fast charging cable with USB-A to Lightning connectors, 1.0m length and Black finish. Built with an aluminum connector shell and a 24-strand nylon braid for everyday durability. Model SC43.",
    "ingredients": "Brand: SIO\nModel: SC43\nSeries: DURACORE\nConnector: USB-A to Lightning\nOutput: 5V=2.4A 12W\nRated power: 12W\nLength: 1.0m\nColor: Black\nMaterial: Aluminum shell + 24-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "12W fast charging"
      },
      {
        "name": "USB-A to Lightning"
      },
      {
        "name": "Aluminum connector shell"
      },
      {
        "name": "24-strand nylon braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC43",
    "color": "Black",
    "connector": "USB-A to Lightning",
    "length": "1.0m",
    "wattage": 12,
    "material": "Aluminum shell + 24-strand nylon braid",
    "barcode": "5692026101691"
  },
  {
    "sku": "SC43-BLACK-1.0M-TYPE-CTOTYPE-C",
    "title": "SIO DURACORE 60W USB-C to USB-C Fast Charging Cable 1.0m - Black",
    "shortName": "DURACORE 60W USB-C to USB-C Cable 1.0m - Black",
    "category": "cables",
    "price": 590,
    "compareAtPrice": null,
    "volume": "60W · 1.0m",
    "images": [
      "/products/sio/sc43-44/clean-2.webp",
      "/products/sio/sc43-44/pack-4.webp"
    ],
    "description": "SIO DURACORE 60W fast charging cable with USB-C to USB-C connectors, 1.0m length and Black finish. Built with an aluminum connector shell and a 24-strand nylon braid for everyday durability. Model SC43.",
    "ingredients": "Brand: SIO\nModel: SC43\nSeries: DURACORE\nConnector: USB-C to USB-C\nOutput: 20V=3A 60W\nRated power: 60W\nLength: 1.0m\nColor: Black\nMaterial: Aluminum shell + 24-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "60W fast charging"
      },
      {
        "name": "USB-C to USB-C"
      },
      {
        "name": "Aluminum connector shell"
      },
      {
        "name": "24-strand nylon braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC43",
    "color": "Black",
    "connector": "Type-C to Type-C",
    "length": "1.0m",
    "wattage": 60,
    "material": "Aluminum shell + 24-strand nylon braid",
    "barcode": "5692026101707"
  },
  {
    "sku": "SC43-BLACK-1.0M-TYPE-CTOLIGHTNING",
    "title": "SIO DURACORE 27W USB-C to Lightning Fast Charging Cable 1.0m - Black",
    "shortName": "DURACORE 27W USB-C to Lightning Cable 1.0m - Black",
    "category": "cables",
    "price": 590,
    "compareAtPrice": null,
    "volume": "27W · 1.0m",
    "images": [
      "/products/sio/sc43-44/clean-3.webp",
      "/products/sio/sc43-44/pack-9.webp"
    ],
    "description": "SIO DURACORE 27W fast charging cable with USB-C to Lightning connectors, 1.0m length and Black finish. Built with an aluminum connector shell and a 24-strand nylon braid for everyday durability. Model SC43.",
    "ingredients": "Brand: SIO\nModel: SC43\nSeries: DURACORE\nConnector: USB-C to Lightning\nOutput: 9V=3A 27W\nRated power: 27W\nLength: 1.0m\nColor: Black\nMaterial: Aluminum shell + 24-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "27W fast charging"
      },
      {
        "name": "USB-C to Lightning"
      },
      {
        "name": "Aluminum connector shell"
      },
      {
        "name": "24-strand nylon braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC43",
    "color": "Black",
    "connector": "Type-C to Lightning",
    "length": "1.0m",
    "wattage": 27,
    "material": "Aluminum shell + 24-strand nylon braid",
    "barcode": "5692026101714"
  },
  {
    "sku": "SC45-WHITE-1.0M-USB-ATOMICRO-USB",
    "title": "SIO DURACORE 10W USB-A to Micro-USB Fast Charging Cable 1.0m - White",
    "shortName": "DURACORE 10W USB-A to Micro-USB Cable 1.0m - White",
    "category": "cables",
    "price": 390,
    "compareAtPrice": null,
    "volume": "10W · 1.0m",
    "images": [
      "/products/sio/sc45-46/clean-1.webp",
      "/products/sio/sc45-46/pack-1.webp"
    ],
    "description": "SIO DURACORE 10W fast charging cable with USB-A to Micro-USB connectors, 1.0m length and White finish. Built with an aluminum connector shell and a 24-strand nylon braid for everyday durability. Model SC45.",
    "ingredients": "Brand: SIO\nModel: SC45\nSeries: DURACORE\nConnector: USB-A to Micro-USB\nOutput: 5V=2A 10W\nRated power: 10W\nLength: 1.0m\nColor: White\nMaterial: Aluminum shell + 24-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "10W fast charging"
      },
      {
        "name": "USB-A to Micro-USB"
      },
      {
        "name": "Aluminum connector shell"
      },
      {
        "name": "24-strand nylon braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC45",
    "color": "White",
    "connector": "USB-A to Micro-USB",
    "length": "1.0m",
    "wattage": 10,
    "material": "Aluminum shell + 24-strand nylon braid",
    "barcode": "5692026101769"
  },
  {
    "sku": "SC45-WHITE-1.0M-USB-ATOTYPE-C",
    "title": "SIO DURACORE 18W USB-A to USB-C Fast Charging Cable 1.0m - White",
    "shortName": "DURACORE 18W USB-A to USB-C Cable 1.0m - White",
    "category": "cables",
    "price": 450,
    "compareAtPrice": null,
    "volume": "18W · 1.0m",
    "images": [
      "/products/sio/sc45-46/clean-4.webp",
      "/products/sio/sc45-46/pack-2.webp"
    ],
    "description": "SIO DURACORE 18W fast charging cable with USB-A to USB-C connectors, 1.0m length and White finish. Built with an aluminum connector shell and a 24-strand nylon braid for everyday durability. Model SC45.",
    "ingredients": "Brand: SIO\nModel: SC45\nSeries: DURACORE\nConnector: USB-A to USB-C\nOutput: 9V=2A 18W\nRated power: 18W\nLength: 1.0m\nColor: White\nMaterial: Aluminum shell + 24-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "18W fast charging"
      },
      {
        "name": "USB-A to USB-C"
      },
      {
        "name": "Aluminum connector shell"
      },
      {
        "name": "24-strand nylon braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC45",
    "color": "White",
    "connector": "USB-A to Type-C",
    "length": "1.0m",
    "wattage": 18,
    "material": "Aluminum shell + 24-strand nylon braid",
    "barcode": "5692026101776"
  },
  {
    "sku": "SC45-WHITE-1.0M-USB-ATOLIGHTNING",
    "title": "SIO DURACORE 12W USB-A to Lightning Fast Charging Cable 1.0m - White",
    "shortName": "DURACORE 12W USB-A to Lightning Cable 1.0m - White",
    "category": "cables",
    "price": 450,
    "compareAtPrice": null,
    "volume": "12W · 1.0m",
    "images": [
      "/products/sio/sc45-46/clean-5.webp",
      "/products/sio/sc45-46/pack-3.webp"
    ],
    "description": "SIO DURACORE 12W fast charging cable with USB-A to Lightning connectors, 1.0m length and White finish. Built with an aluminum connector shell and a 24-strand nylon braid for everyday durability. Model SC45.",
    "ingredients": "Brand: SIO\nModel: SC45\nSeries: DURACORE\nConnector: USB-A to Lightning\nOutput: 5V=2.4A 12W\nRated power: 12W\nLength: 1.0m\nColor: White\nMaterial: Aluminum shell + 24-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "12W fast charging"
      },
      {
        "name": "USB-A to Lightning"
      },
      {
        "name": "Aluminum connector shell"
      },
      {
        "name": "24-strand nylon braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC45",
    "color": "White",
    "connector": "USB-A to Lightning",
    "length": "1.0m",
    "wattage": 12,
    "material": "Aluminum shell + 24-strand nylon braid",
    "barcode": "5692026101783"
  },
  {
    "sku": "SC45-WHITE-1.0M-TYPE-CTOTYPE-C",
    "title": "SIO DURACORE 60W USB-C to USB-C Fast Charging Cable 1.0m - White",
    "shortName": "DURACORE 60W USB-C to USB-C Cable 1.0m - White",
    "category": "cables",
    "price": 590,
    "compareAtPrice": null,
    "volume": "60W · 1.0m",
    "images": [
      "/products/sio/sc45-46/clean-2.webp",
      "/products/sio/sc45-46/pack-4.webp"
    ],
    "description": "SIO DURACORE 60W fast charging cable with USB-C to USB-C connectors, 1.0m length and White finish. Built with an aluminum connector shell and a 24-strand nylon braid for everyday durability. Model SC45.",
    "ingredients": "Brand: SIO\nModel: SC45\nSeries: DURACORE\nConnector: USB-C to USB-C\nOutput: 20V=3A 60W\nRated power: 60W\nLength: 1.0m\nColor: White\nMaterial: Aluminum shell + 24-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "60W fast charging"
      },
      {
        "name": "USB-C to USB-C"
      },
      {
        "name": "Aluminum connector shell"
      },
      {
        "name": "24-strand nylon braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC45",
    "color": "White",
    "connector": "Type-C to Type-C",
    "length": "1.0m",
    "wattage": 60,
    "material": "Aluminum shell + 24-strand nylon braid",
    "barcode": "5692026101790"
  },
  {
    "sku": "SC45-WHITE-1.0M-TYPE-CTOLIGHTNING",
    "title": "SIO DURACORE 27W USB-C to Lightning Fast Charging Cable 1.0m - White",
    "shortName": "DURACORE 27W USB-C to Lightning Cable 1.0m - White",
    "category": "cables",
    "price": 590,
    "compareAtPrice": null,
    "volume": "27W · 1.0m",
    "images": [
      "/products/sio/sc45-46/clean-3.webp",
      "/products/sio/sc45-46/pack-5.webp"
    ],
    "description": "SIO DURACORE 27W fast charging cable with USB-C to Lightning connectors, 1.0m length and White finish. Built with an aluminum connector shell and a 24-strand nylon braid for everyday durability. Model SC45.",
    "ingredients": "Brand: SIO\nModel: SC45\nSeries: DURACORE\nConnector: USB-C to Lightning\nOutput: 9V=3A 27W\nRated power: 27W\nLength: 1.0m\nColor: White\nMaterial: Aluminum shell + 24-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "27W fast charging"
      },
      {
        "name": "USB-C to Lightning"
      },
      {
        "name": "Aluminum connector shell"
      },
      {
        "name": "24-strand nylon braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC45",
    "color": "White",
    "connector": "Type-C to Lightning",
    "length": "1.0m",
    "wattage": 27,
    "material": "Aluminum shell + 24-strand nylon braid",
    "barcode": "5692026101806"
  },
  {
    "sku": "SC47-BLACK-1.0M-USB-ATOTYPE-C",
    "title": "SIO SLIMFIT 18W USB-A to USB-C Fast Charging Cable 1.0m - Black",
    "shortName": "SLIMFIT 18W USB-A to USB-C Cable 1.0m - Black",
    "category": "cables",
    "price": 490,
    "compareAtPrice": null,
    "volume": "18W · 1.0m",
    "images": [
      "/products/sio/sc47-49/clean-10.webp",
      "/products/sio/sc47-49/pack-1.webp"
    ],
    "description": "SIO SLIMFIT 18W fast charging cable with USB-A to USB-C connectors, 1.0m length and Black finish. Slim aluminum connector shell with a 48-strand nylon braid for everyday durability. Model SC47.",
    "ingredients": "Brand: SIO\nModel: SC47\nSeries: SLIMFIT\nConnector: USB-A to USB-C\nOutput: 9V=2A 18W\nRated power: 18W\nLength: 1.0m\nColor: Black\nMaterial: Aluminum shell + 48-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "18W fast charging"
      },
      {
        "name": "USB-A to USB-C"
      },
      {
        "name": "Slim aluminum shell"
      },
      {
        "name": "48-strand nylon braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC47",
    "color": "Black",
    "connector": "USB-A to Type-C",
    "length": "1.0m",
    "wattage": 18,
    "material": "Aluminum shell + 48-strand nylon braid",
    "barcode": "5692026101905"
  },
  {
    "sku": "SC47-BLACK-1.0M-USB-ATOLIGHTNING",
    "title": "SIO SLIMFIT 12W USB-A to Lightning Fast Charging Cable 1.0m - Black",
    "shortName": "SLIMFIT 12W USB-A to Lightning Cable 1.0m - Black",
    "category": "cables",
    "price": 490,
    "compareAtPrice": null,
    "volume": "12W · 1.0m",
    "images": [
      "/products/sio/sc47-49/clean-7.webp",
      "/products/sio/sc47-49/pack-4.webp"
    ],
    "description": "SIO SLIMFIT 12W fast charging cable with USB-A to Lightning connectors, 1.0m length and Black finish. Slim aluminum connector shell with a 48-strand nylon braid for everyday durability. Model SC47.",
    "ingredients": "Brand: SIO\nModel: SC47\nSeries: SLIMFIT\nConnector: USB-A to Lightning\nOutput: 5V=2.4A 12W\nRated power: 12W\nLength: 1.0m\nColor: Black\nMaterial: Aluminum shell + 48-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "12W fast charging"
      },
      {
        "name": "USB-A to Lightning"
      },
      {
        "name": "Slim aluminum shell"
      },
      {
        "name": "48-strand nylon braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC47",
    "color": "Black",
    "connector": "USB-A to Lightning",
    "length": "1.0m",
    "wattage": 12,
    "material": "Aluminum shell + 48-strand nylon braid",
    "barcode": "5692026101875"
  },
  {
    "sku": "SC47-BLACK-1.0M-TYPE-CTOTYPE-C",
    "title": "SIO SLIMFIT 100W USB-C to USB-C Fast Charging Cable 1.0m - Black",
    "shortName": "SLIMFIT 100W USB-C to USB-C Cable 1.0m - Black",
    "category": "cables",
    "price": 790,
    "compareAtPrice": null,
    "volume": "100W · 1.0m",
    "images": [
      "/products/sio/sc47-49/clean-4.webp",
      "/products/sio/sc47-49/pack-7.webp"
    ],
    "description": "SIO SLIMFIT 100W fast charging cable with USB-C to USB-C connectors, 1.0m length and Black finish. Slim aluminum connector shell with a 48-strand nylon braid for everyday durability. Model SC47.",
    "ingredients": "Brand: SIO\nModel: SC47\nSeries: SLIMFIT\nConnector: USB-C to USB-C\nOutput: 20V=5A 100W\nRated power: 100W\nLength: 1.0m\nColor: Black\nMaterial: Aluminum shell + 48-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "100W fast charging"
      },
      {
        "name": "USB-C to USB-C"
      },
      {
        "name": "Slim aluminum shell"
      },
      {
        "name": "48-strand nylon braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC47",
    "color": "Black",
    "connector": "Type-C to Type-C",
    "length": "1.0m",
    "wattage": 100,
    "material": "Aluminum shell + 48-strand nylon braid",
    "barcode": "5692026101912"
  },
  {
    "sku": "SC47-BLACK-1.0M-TYPE-CTOLIGHTNING",
    "title": "SIO SLIMFIT 27W USB-C to Lightning Fast Charging Cable 1.0m - Black",
    "shortName": "SLIMFIT 27W USB-C to Lightning Cable 1.0m - Black",
    "category": "cables",
    "price": 690,
    "compareAtPrice": null,
    "volume": "27W · 1.0m",
    "images": [
      "/products/sio/sc47-49/clean-1.webp",
      "/products/sio/sc47-49/pack-9.webp"
    ],
    "description": "SIO SLIMFIT 27W fast charging cable with USB-C to Lightning connectors, 1.0m length and Black finish. Slim aluminum connector shell with a 48-strand nylon braid for everyday durability. Model SC47.",
    "ingredients": "Brand: SIO\nModel: SC47\nSeries: SLIMFIT\nConnector: USB-C to Lightning\nOutput: 9V=3A 27W\nRated power: 27W\nLength: 1.0m\nColor: Black\nMaterial: Aluminum shell + 48-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "27W fast charging"
      },
      {
        "name": "USB-C to Lightning"
      },
      {
        "name": "Slim aluminum shell"
      },
      {
        "name": "48-strand nylon braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC47",
    "color": "Black",
    "connector": "Type-C to Lightning",
    "length": "1.0m",
    "wattage": 27,
    "material": "Aluminum shell + 48-strand nylon braid",
    "barcode": "5692026101943"
  },
  {
    "sku": "SC48-ORANGE-1.0M-USB-ATOTYPE-C",
    "title": "SIO SLIMFIT 18W USB-A to USB-C Fast Charging Cable 1.0m - Orange",
    "shortName": "SLIMFIT 18W USB-A to USB-C Cable 1.0m - Orange",
    "category": "cables",
    "price": 490,
    "compareAtPrice": null,
    "volume": "18W · 1.0m",
    "images": [
      "/products/sio/sc47-49/clean-11.webp",
      "/products/sio/sc47-49/pack-2.webp"
    ],
    "description": "SIO SLIMFIT 18W fast charging cable with USB-A to USB-C connectors, 1.0m length and Orange finish. Slim aluminum connector shell with a 48-strand nylon braid for everyday durability. Model SC48.",
    "ingredients": "Brand: SIO\nModel: SC48\nSeries: SLIMFIT\nConnector: USB-A to USB-C\nOutput: 9V=2A 18W\nRated power: 18W\nLength: 1.0m\nColor: Orange\nMaterial: Aluminum shell + 48-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "18W fast charging"
      },
      {
        "name": "USB-A to USB-C"
      },
      {
        "name": "Slim aluminum shell"
      },
      {
        "name": "48-strand nylon braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC48",
    "color": "Orange",
    "connector": "USB-A to Type-C",
    "length": "1.0m",
    "wattage": 18,
    "material": "Aluminum shell + 48-strand nylon braid",
    "barcode": "5692026101851"
  },
  {
    "sku": "SC48-ORANGE-1.0M-USB-ATOLIGHTNING",
    "title": "SIO SLIMFIT 12W USB-A to Lightning Fast Charging Cable 1.0m - Orange",
    "shortName": "SLIMFIT 12W USB-A to Lightning Cable 1.0m - Orange",
    "category": "cables",
    "price": 490,
    "compareAtPrice": null,
    "volume": "12W · 1.0m",
    "images": [
      "/products/sio/sc47-49/clean-8.webp",
      "/products/sio/sc47-49/pack-5.webp"
    ],
    "description": "SIO SLIMFIT 12W fast charging cable with USB-A to Lightning connectors, 1.0m length and Orange finish. Slim aluminum connector shell with a 48-strand nylon braid for everyday durability. Model SC48.",
    "ingredients": "Brand: SIO\nModel: SC48\nSeries: SLIMFIT\nConnector: USB-A to Lightning\nOutput: 5V=2.4A 12W\nRated power: 12W\nLength: 1.0m\nColor: Orange\nMaterial: Aluminum shell + 48-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "12W fast charging"
      },
      {
        "name": "USB-A to Lightning"
      },
      {
        "name": "Slim aluminum shell"
      },
      {
        "name": "48-strand nylon braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC48",
    "color": "Orange",
    "connector": "USB-A to Lightning",
    "length": "1.0m",
    "wattage": 12,
    "material": "Aluminum shell + 48-strand nylon braid",
    "barcode": "5692026101882"
  },
  {
    "sku": "SC48-ORANGE-1.0M-TYPE-CTOTYPE-C",
    "title": "SIO SLIMFIT 100W USB-C to USB-C Fast Charging Cable 1.0m - Orange",
    "shortName": "SLIMFIT 100W USB-C to USB-C Cable 1.0m - Orange",
    "category": "cables",
    "price": 790,
    "compareAtPrice": null,
    "volume": "100W · 1.0m",
    "images": [
      "/products/sio/sc47-49/clean-5.webp",
      "/products/sio/sc47-49/pack-8.webp"
    ],
    "description": "SIO SLIMFIT 100W fast charging cable with USB-C to USB-C connectors, 1.0m length and Orange finish. Slim aluminum connector shell with a 48-strand nylon braid for everyday durability. Model SC48.",
    "ingredients": "Brand: SIO\nModel: SC48\nSeries: SLIMFIT\nConnector: USB-C to USB-C\nOutput: 20V=5A 100W\nRated power: 100W\nLength: 1.0m\nColor: Orange\nMaterial: Aluminum shell + 48-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "100W fast charging"
      },
      {
        "name": "USB-C to USB-C"
      },
      {
        "name": "Slim aluminum shell"
      },
      {
        "name": "48-strand nylon braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC48",
    "color": "Orange",
    "connector": "Type-C to Type-C",
    "length": "1.0m",
    "wattage": 100,
    "material": "Aluminum shell + 48-strand nylon braid",
    "barcode": "5692026101929"
  },
  {
    "sku": "SC48-ORANGE-1.0M-TYPE-CTOLIGHTNING",
    "title": "SIO SLIMFIT 27W USB-C to Lightning Fast Charging Cable 1.0m - Orange",
    "shortName": "SLIMFIT 27W USB-C to Lightning Cable 1.0m - Orange",
    "category": "cables",
    "price": 690,
    "compareAtPrice": null,
    "volume": "27W · 1.0m",
    "images": [
      "/products/sio/sc47-49/clean-2.webp",
      "/products/sio/sc47-49/pack-10.webp"
    ],
    "description": "SIO SLIMFIT 27W fast charging cable with USB-C to Lightning connectors, 1.0m length and Orange finish. Slim aluminum connector shell with a 48-strand nylon braid for everyday durability. Model SC48.",
    "ingredients": "Brand: SIO\nModel: SC48\nSeries: SLIMFIT\nConnector: USB-C to Lightning\nOutput: 9V=3A 27W\nRated power: 27W\nLength: 1.0m\nColor: Orange\nMaterial: Aluminum shell + 48-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "27W fast charging"
      },
      {
        "name": "USB-C to Lightning"
      },
      {
        "name": "Slim aluminum shell"
      },
      {
        "name": "48-strand nylon braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC48",
    "color": "Orange",
    "connector": "Type-C to Lightning",
    "length": "1.0m",
    "wattage": 27,
    "material": "Aluminum shell + 48-strand nylon braid",
    "barcode": "5692026101950"
  },
  {
    "sku": "SC49-GRAY-1.0M-USB-ATOTYPE-C",
    "title": "SIO SLIMFIT 18W USB-A to USB-C Fast Charging Cable 1.0m - Gray",
    "shortName": "SLIMFIT 18W USB-A to USB-C Cable 1.0m - Gray",
    "category": "cables",
    "price": 490,
    "compareAtPrice": null,
    "volume": "18W · 1.0m",
    "images": [
      "/products/sio/sc47-49/clean-12.webp",
      "/products/sio/sc47-49/pack-3.webp"
    ],
    "description": "SIO SLIMFIT 18W fast charging cable with USB-A to USB-C connectors, 1.0m length and Gray finish. Slim aluminum connector shell with a 48-strand nylon braid for everyday durability. Model SC49.",
    "ingredients": "Brand: SIO\nModel: SC49\nSeries: SLIMFIT\nConnector: USB-A to USB-C\nOutput: 9V=2A 18W\nRated power: 18W\nLength: 1.0m\nColor: Gray\nMaterial: Aluminum shell + 48-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "18W fast charging"
      },
      {
        "name": "USB-A to USB-C"
      },
      {
        "name": "Slim aluminum shell"
      },
      {
        "name": "48-strand nylon braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC49",
    "color": "Gray",
    "connector": "USB-A to Type-C",
    "length": "1.0m",
    "wattage": 18,
    "material": "Aluminum shell + 48-strand nylon braid",
    "barcode": "5692026101868"
  },
  {
    "sku": "SC49-GRAY-1.0M-USB-ATOLIGHTNING",
    "title": "SIO SLIMFIT 12W USB-A to Lightning Fast Charging Cable 1.0m - Gray",
    "shortName": "SLIMFIT 12W USB-A to Lightning Cable 1.0m - Gray",
    "category": "cables",
    "price": 490,
    "compareAtPrice": null,
    "volume": "12W · 1.0m",
    "images": [
      "/products/sio/sc47-49/clean-9.webp",
      "/products/sio/sc47-49/pack-6.webp"
    ],
    "description": "SIO SLIMFIT 12W fast charging cable with USB-A to Lightning connectors, 1.0m length and Gray finish. Slim aluminum connector shell with a 48-strand nylon braid for everyday durability. Model SC49.",
    "ingredients": "Brand: SIO\nModel: SC49\nSeries: SLIMFIT\nConnector: USB-A to Lightning\nOutput: 5V=2.4A 12W\nRated power: 12W\nLength: 1.0m\nColor: Gray\nMaterial: Aluminum shell + 48-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "12W fast charging"
      },
      {
        "name": "USB-A to Lightning"
      },
      {
        "name": "Slim aluminum shell"
      },
      {
        "name": "48-strand nylon braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC49",
    "color": "Gray",
    "connector": "USB-A to Lightning",
    "length": "1.0m",
    "wattage": 12,
    "material": "Aluminum shell + 48-strand nylon braid",
    "barcode": "5692026101899"
  },
  {
    "sku": "SC49-GRAY-1.0M-TYPE-CTOTYPE-C",
    "title": "SIO SLIMFIT 100W USB-C to USB-C Fast Charging Cable 1.0m - Gray",
    "shortName": "SLIMFIT 100W USB-C to USB-C Cable 1.0m - Gray",
    "category": "cables",
    "price": 790,
    "compareAtPrice": null,
    "volume": "100W · 1.0m",
    "images": [
      "/products/sio/sc47-49/clean-6.webp",
      "/products/sio/sc47-49/pack-11.webp"
    ],
    "description": "SIO SLIMFIT 100W fast charging cable with USB-C to USB-C connectors, 1.0m length and Gray finish. Slim aluminum connector shell with a 48-strand nylon braid for everyday durability. Model SC49.",
    "ingredients": "Brand: SIO\nModel: SC49\nSeries: SLIMFIT\nConnector: USB-C to USB-C\nOutput: 20V=5A 100W\nRated power: 100W\nLength: 1.0m\nColor: Gray\nMaterial: Aluminum shell + 48-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "100W fast charging"
      },
      {
        "name": "USB-C to USB-C"
      },
      {
        "name": "Slim aluminum shell"
      },
      {
        "name": "48-strand nylon braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC49",
    "color": "Gray",
    "connector": "Type-C to Type-C",
    "length": "1.0m",
    "wattage": 100,
    "material": "Aluminum shell + 48-strand nylon braid",
    "barcode": "5692026101936"
  },
  {
    "sku": "SC49-GRAY-1.0M-TYPE-CTOLIGHTNING",
    "title": "SIO SLIMFIT 27W USB-C to Lightning Fast Charging Cable 1.0m - Gray",
    "shortName": "SLIMFIT 27W USB-C to Lightning Cable 1.0m - Gray",
    "category": "cables",
    "price": 690,
    "compareAtPrice": null,
    "volume": "27W · 1.0m",
    "images": [
      "/products/sio/sc47-49/clean-3.webp",
      "/products/sio/sc47-49/pack-12.webp"
    ],
    "description": "SIO SLIMFIT 27W fast charging cable with USB-C to Lightning connectors, 1.0m length and Gray finish. Slim aluminum connector shell with a 48-strand nylon braid for everyday durability. Model SC49.",
    "ingredients": "Brand: SIO\nModel: SC49\nSeries: SLIMFIT\nConnector: USB-C to Lightning\nOutput: 9V=3A 27W\nRated power: 27W\nLength: 1.0m\nColor: Gray\nMaterial: Aluminum shell + 48-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "27W fast charging"
      },
      {
        "name": "USB-C to Lightning"
      },
      {
        "name": "Slim aluminum shell"
      },
      {
        "name": "48-strand nylon braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC49",
    "color": "Gray",
    "connector": "Type-C to Lightning",
    "length": "1.0m",
    "wattage": 27,
    "material": "Aluminum shell + 48-strand nylon braid",
    "barcode": "5692026101967"
  },
  {
    "sku": "SC53-BLACK-1.2M-USB-ATOTYPE-C",
    "title": "SIO POWERVIEW 15W USB-A to USB-C Fast Charging Cable with LED Display 1.2m - Black",
    "shortName": "POWERVIEW 15W USB-A to USB-C LED Cable 1.2m - Black",
    "category": "cables",
    "price": 590,
    "compareAtPrice": null,
    "volume": "15W · 1.2m",
    "images": [
      "/products/sio/sc53-54/clean-4.webp",
      "/products/sio/sc53-54/pack-1.webp"
    ],
    "description": "SIO POWERVIEW 15W fast charging cable with USB-A to USB-C connectors, 1.2m length and Black finish. Features a built-in LED wattage display, aluminum shell and a 24-strand nylon braid. Model SC53.",
    "ingredients": "Brand: SIO\nModel: SC53\nSeries: POWERVIEW\nConnector: USB-A to USB-C\nOutput: 5V=3A 15W\nRated power: 15W\nLength: 1.2m\nColor: Black\nMaterial: Aluminum shell + 24-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "15W fast charging"
      },
      {
        "name": "USB-A to USB-C"
      },
      {
        "name": "Built-in LED wattage display"
      },
      {
        "name": "24-strand nylon braid"
      },
      {
        "name": "1.2m length"
      }
    ],
    "stock": null,
    "model": "SC53",
    "color": "Black",
    "connector": "USB-A to Type-C",
    "length": "1.2m",
    "wattage": 15,
    "material": "Aluminum shell + 24-strand nylon braid",
    "barcode": "5692026101004"
  },
  {
    "sku": "SC53-BLACK-1.2M-USB-ATOLIGHTNING",
    "title": "SIO POWERVIEW 12W USB-A to Lightning Fast Charging Cable with LED Display 1.2m - Black",
    "shortName": "POWERVIEW 12W USB-A to Lightning LED Cable 1.2m - Black",
    "category": "cables",
    "price": 590,
    "compareAtPrice": null,
    "volume": "12W · 1.2m",
    "images": [
      "/products/sio/sc53-54/clean-3.webp",
      "/products/sio/sc53-54/pack-2.webp"
    ],
    "description": "SIO POWERVIEW 12W fast charging cable with USB-A to Lightning connectors, 1.2m length and Black finish. Features a built-in LED wattage display, aluminum shell and a 24-strand nylon braid. Model SC53.",
    "ingredients": "Brand: SIO\nModel: SC53\nSeries: POWERVIEW\nConnector: USB-A to Lightning\nOutput: 5V=2.4A 12W\nRated power: 12W\nLength: 1.2m\nColor: Black\nMaterial: Aluminum shell + 24-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "12W fast charging"
      },
      {
        "name": "USB-A to Lightning"
      },
      {
        "name": "Built-in LED wattage display"
      },
      {
        "name": "24-strand nylon braid"
      },
      {
        "name": "1.2m length"
      }
    ],
    "stock": null,
    "model": "SC53",
    "color": "Black",
    "connector": "USB-A to Lightning",
    "length": "1.2m",
    "wattage": 12,
    "material": "Aluminum shell + 24-strand nylon braid",
    "barcode": "5692026101011"
  },
  {
    "sku": "SC53-BLACK-1.2M-TYPE-CTOTYPE-C",
    "title": "SIO POWERVIEW 100W USB-C to USB-C Fast Charging Cable with LED Display 1.2m - Black",
    "shortName": "POWERVIEW 100W USB-C to USB-C LED Cable 1.2m - Black",
    "category": "cables",
    "price": 890,
    "compareAtPrice": null,
    "volume": "100W · 1.2m",
    "images": [
      "/products/sio/sc53-54/clean-2.webp",
      "/products/sio/sc53-54/pack-3.webp"
    ],
    "description": "SIO POWERVIEW 100W fast charging cable with USB-C to USB-C connectors, 1.2m length and Black finish. Features a built-in LED wattage display, aluminum shell and a 24-strand nylon braid. Model SC53.",
    "ingredients": "Brand: SIO\nModel: SC53\nSeries: POWERVIEW\nConnector: USB-C to USB-C\nOutput: 20V=5A 100W\nRated power: 100W\nLength: 1.2m\nColor: Black\nMaterial: Aluminum shell + 24-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "100W fast charging"
      },
      {
        "name": "USB-C to USB-C"
      },
      {
        "name": "Built-in LED wattage display"
      },
      {
        "name": "24-strand nylon braid"
      },
      {
        "name": "1.2m length"
      }
    ],
    "stock": null,
    "model": "SC53",
    "color": "Black",
    "connector": "Type-C to Type-C",
    "length": "1.2m",
    "wattage": 100,
    "material": "Aluminum shell + 24-strand nylon braid",
    "barcode": "5692026101028"
  },
  {
    "sku": "SC53-BLACK-1.2M-TYPE-CTOLIGHTNING",
    "title": "SIO POWERVIEW 27W USB-C to Lightning Fast Charging Cable with LED Display 1.2m - Black",
    "shortName": "POWERVIEW 27W USB-C to Lightning LED Cable 1.2m - Black",
    "category": "cables",
    "price": 790,
    "compareAtPrice": null,
    "volume": "27W · 1.2m",
    "images": [
      "/products/sio/sc53-54/clean-1.webp",
      "/products/sio/sc53-54/pack-4.webp"
    ],
    "description": "SIO POWERVIEW 27W fast charging cable with USB-C to Lightning connectors, 1.2m length and Black finish. Features a built-in LED wattage display, aluminum shell and a 24-strand nylon braid. Model SC53.",
    "ingredients": "Brand: SIO\nModel: SC53\nSeries: POWERVIEW\nConnector: USB-C to Lightning\nOutput: 9V=3A 27W\nRated power: 27W\nLength: 1.2m\nColor: Black\nMaterial: Aluminum shell + 24-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "27W fast charging"
      },
      {
        "name": "USB-C to Lightning"
      },
      {
        "name": "Built-in LED wattage display"
      },
      {
        "name": "24-strand nylon braid"
      },
      {
        "name": "1.2m length"
      }
    ],
    "stock": null,
    "model": "SC53",
    "color": "Black",
    "connector": "Type-C to Lightning",
    "length": "1.2m",
    "wattage": 27,
    "material": "Aluminum shell + 24-strand nylon braid",
    "barcode": "5692026101035"
  },
  {
    "sku": "SC54-WHITE-1.2M-USB-ATOTYPE-C",
    "title": "SIO POWERVIEW 15W USB-A to USB-C Fast Charging Cable with LED Display 1.2m - White",
    "shortName": "POWERVIEW 15W USB-A to USB-C LED Cable 1.2m - White",
    "category": "cables",
    "price": 590,
    "compareAtPrice": null,
    "volume": "15W · 1.2m",
    "images": [
      "/products/sio/sc53-54/clean-8.webp",
      "/products/sio/sc53-54/pack-5.webp"
    ],
    "description": "SIO POWERVIEW 15W fast charging cable with USB-A to USB-C connectors, 1.2m length and White finish. Features a built-in LED wattage display, aluminum shell and a 24-strand nylon braid. Model SC54.",
    "ingredients": "Brand: SIO\nModel: SC54\nSeries: POWERVIEW\nConnector: USB-A to USB-C\nOutput: 5V=3A 15W\nRated power: 15W\nLength: 1.2m\nColor: White\nMaterial: Aluminum shell + 24-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "15W fast charging"
      },
      {
        "name": "USB-A to USB-C"
      },
      {
        "name": "Built-in LED wattage display"
      },
      {
        "name": "24-strand nylon braid"
      },
      {
        "name": "1.2m length"
      }
    ],
    "stock": null,
    "model": "SC54",
    "color": "White",
    "connector": "USB-A to Type-C",
    "length": "1.2m",
    "wattage": 15,
    "material": "Aluminum shell + 24-strand nylon braid",
    "barcode": "5692026101042"
  },
  {
    "sku": "SC54-WHITE-1.2M-USB-ATOLIGHTNING",
    "title": "SIO POWERVIEW 12W USB-A to Lightning Fast Charging Cable with LED Display 1.2m - White",
    "shortName": "POWERVIEW 12W USB-A to Lightning LED Cable 1.2m - White",
    "category": "cables",
    "price": 590,
    "compareAtPrice": null,
    "volume": "12W · 1.2m",
    "images": [
      "/products/sio/sc53-54/clean-7.webp",
      "/products/sio/sc53-54/pack-6.webp"
    ],
    "description": "SIO POWERVIEW 12W fast charging cable with USB-A to Lightning connectors, 1.2m length and White finish. Features a built-in LED wattage display, aluminum shell and a 24-strand nylon braid. Model SC54.",
    "ingredients": "Brand: SIO\nModel: SC54\nSeries: POWERVIEW\nConnector: USB-A to Lightning\nOutput: 5V=2.4A 12W\nRated power: 12W\nLength: 1.2m\nColor: White\nMaterial: Aluminum shell + 24-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "12W fast charging"
      },
      {
        "name": "USB-A to Lightning"
      },
      {
        "name": "Built-in LED wattage display"
      },
      {
        "name": "24-strand nylon braid"
      },
      {
        "name": "1.2m length"
      }
    ],
    "stock": null,
    "model": "SC54",
    "color": "White",
    "connector": "USB-A to Lightning",
    "length": "1.2m",
    "wattage": 12,
    "material": "Aluminum shell + 24-strand nylon braid",
    "barcode": "5692026101059"
  },
  {
    "sku": "SC54-WHITE-1.2M-TYPE-CTOTYPE-C",
    "title": "SIO POWERVIEW 100W USB-C to USB-C Fast Charging Cable with LED Display 1.2m - White",
    "shortName": "POWERVIEW 100W USB-C to USB-C LED Cable 1.2m - White",
    "category": "cables",
    "price": 890,
    "compareAtPrice": null,
    "volume": "100W · 1.2m",
    "images": [
      "/products/sio/sc53-54/clean-6.webp",
      "/products/sio/sc53-54/pack-7.webp"
    ],
    "description": "SIO POWERVIEW 100W fast charging cable with USB-C to USB-C connectors, 1.2m length and White finish. Features a built-in LED wattage display, aluminum shell and a 24-strand nylon braid. Model SC54.",
    "ingredients": "Brand: SIO\nModel: SC54\nSeries: POWERVIEW\nConnector: USB-C to USB-C\nOutput: 20V=5A 100W\nRated power: 100W\nLength: 1.2m\nColor: White\nMaterial: Aluminum shell + 24-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "100W fast charging"
      },
      {
        "name": "USB-C to USB-C"
      },
      {
        "name": "Built-in LED wattage display"
      },
      {
        "name": "24-strand nylon braid"
      },
      {
        "name": "1.2m length"
      }
    ],
    "stock": null,
    "model": "SC54",
    "color": "White",
    "connector": "Type-C to Type-C",
    "length": "1.2m",
    "wattage": 100,
    "material": "Aluminum shell + 24-strand nylon braid",
    "barcode": "5692026101066"
  },
  {
    "sku": "SC54-WHITE-1.2M-TYPE-CTOLIGHTNING",
    "title": "SIO POWERVIEW 27W USB-C to Lightning Fast Charging Cable with LED Display 1.2m - White",
    "shortName": "POWERVIEW 27W USB-C to Lightning LED Cable 1.2m - White",
    "category": "cables",
    "price": 790,
    "compareAtPrice": null,
    "volume": "27W · 1.2m",
    "images": [
      "/products/sio/sc53-54/clean-5.webp",
      "/products/sio/sc53-54/pack-8.webp"
    ],
    "description": "SIO POWERVIEW 27W fast charging cable with USB-C to Lightning connectors, 1.2m length and White finish. Features a built-in LED wattage display, aluminum shell and a 24-strand nylon braid. Model SC54.",
    "ingredients": "Brand: SIO\nModel: SC54\nSeries: POWERVIEW\nConnector: USB-C to Lightning\nOutput: 9V=3A 27W\nRated power: 27W\nLength: 1.2m\nColor: White\nMaterial: Aluminum shell + 24-strand nylon braid",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "27W fast charging"
      },
      {
        "name": "USB-C to Lightning"
      },
      {
        "name": "Built-in LED wattage display"
      },
      {
        "name": "24-strand nylon braid"
      },
      {
        "name": "1.2m length"
      }
    ],
    "stock": null,
    "model": "SC54",
    "color": "White",
    "connector": "Type-C to Lightning",
    "length": "1.2m",
    "wattage": 27,
    "material": "Aluminum shell + 24-strand nylon braid",
    "barcode": "5692026101073"
  },
  {
    "sku": "SC59-ORANGE-1.0M-TYPE-CTOTYPE-C",
    "title": "SIO ELITE CHARGE 240W USB-C to USB-C Fast Charging Cable 1.0m - Orange",
    "shortName": "ELITE CHARGE 240W USB-C to USB-C Cable 1.0m - Orange",
    "category": "cables",
    "price": 890,
    "compareAtPrice": null,
    "volume": "240W · 1.0m",
    "images": [
      "/products/sio/sc59-61/clean-1.webp",
      "/products/sio/sc59-61/pack-1.webp"
    ],
    "description": "SIO ELITE CHARGE 240W fast charging cable with USB-C to USB-C connectors, 1.0m length and Orange finish. Flexible TPE jacket with a 48-strand flat braided design for everyday durability. Model SC59.",
    "ingredients": "Brand: SIO\nModel: SC59\nSeries: ELITE CHARGE\nConnector: USB-C to USB-C\nOutput: 48V=5A 240W\nRated power: 240W\nLength: 1.0m\nColor: Orange\nMaterial: TPE + 48-strand flat braided",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "240W fast charging"
      },
      {
        "name": "USB-C to USB-C"
      },
      {
        "name": "Flexible TPE jacket"
      },
      {
        "name": "48-strand flat braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC59",
    "color": "Orange",
    "connector": "Type-C to Type-C",
    "length": "1.0m",
    "wattage": 240,
    "material": "TPE + 48-strand flat braided",
    "barcode": "5692026102049"
  },
  {
    "sku": "SC59-ORANGE-1.0M-TYPE-CTOLIGHTNING",
    "title": "SIO ELITE CHARGE 27W USB-C to Lightning Fast Charging Cable 1.0m - Orange",
    "shortName": "ELITE CHARGE 27W USB-C to Lightning Cable 1.0m - Orange",
    "category": "cables",
    "price": 690,
    "compareAtPrice": null,
    "volume": "27W · 1.0m",
    "images": [
      "/products/sio/sc59-61/clean-2.webp",
      "/products/sio/sc59-61/pack-2.webp"
    ],
    "description": "SIO ELITE CHARGE 27W fast charging cable with USB-C to Lightning connectors, 1.0m length and Orange finish. Flexible TPE jacket with a 48-strand flat braided design for everyday durability. Model SC59.",
    "ingredients": "Brand: SIO\nModel: SC59\nSeries: ELITE CHARGE\nConnector: USB-C to Lightning\nOutput: 9V=3A 27W\nRated power: 27W\nLength: 1.0m\nColor: Orange\nMaterial: TPE + 48-strand flat braided",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "27W fast charging"
      },
      {
        "name": "USB-C to Lightning"
      },
      {
        "name": "Flexible TPE jacket"
      },
      {
        "name": "48-strand flat braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC59",
    "color": "Orange",
    "connector": "Type-C to Lightning",
    "length": "1.0m",
    "wattage": 27,
    "material": "TPE + 48-strand flat braided",
    "barcode": "5692026102087"
  },
  {
    "sku": "SC60-BLACK-1.0M-TYPE-CTOTYPE-C",
    "title": "SIO ELITE CHARGE 240W USB-C to USB-C Fast Charging Cable 1.0m - Black",
    "shortName": "ELITE CHARGE 240W USB-C to USB-C Cable 1.0m - Black",
    "category": "cables",
    "price": 890,
    "compareAtPrice": null,
    "volume": "240W · 1.0m",
    "images": [
      "/products/sio/sc59-61/clean-3.webp",
      "/products/sio/sc59-61/pack-3.webp"
    ],
    "description": "SIO ELITE CHARGE 240W fast charging cable with USB-C to USB-C connectors, 1.0m length and Black finish. Flexible TPE jacket with a 48-strand flat braided design for everyday durability. Model SC60.",
    "ingredients": "Brand: SIO\nModel: SC60\nSeries: ELITE CHARGE\nConnector: USB-C to USB-C\nOutput: 48V=5A 240W\nRated power: 240W\nLength: 1.0m\nColor: Black\nMaterial: TPE + 48-strand flat braided",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "240W fast charging"
      },
      {
        "name": "USB-C to USB-C"
      },
      {
        "name": "Flexible TPE jacket"
      },
      {
        "name": "48-strand flat braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC60",
    "color": "Black",
    "connector": "Type-C to Type-C",
    "length": "1.0m",
    "wattage": 240,
    "material": "TPE + 48-strand flat braided",
    "barcode": "5692026102056"
  },
  {
    "sku": "SC60-BLACK-1.0M-TYPE-CTOLIGHTNING",
    "title": "SIO ELITE CHARGE 27W USB-C to Lightning Fast Charging Cable 1.0m - Black",
    "shortName": "ELITE CHARGE 27W USB-C to Lightning Cable 1.0m - Black",
    "category": "cables",
    "price": 690,
    "compareAtPrice": null,
    "volume": "27W · 1.0m",
    "images": [
      "/products/sio/sc59-61/clean-4.webp",
      "/products/sio/sc59-61/pack-4.webp"
    ],
    "description": "SIO ELITE CHARGE 27W fast charging cable with USB-C to Lightning connectors, 1.0m length and Black finish. Flexible TPE jacket with a 48-strand flat braided design for everyday durability. Model SC60.",
    "ingredients": "Brand: SIO\nModel: SC60\nSeries: ELITE CHARGE\nConnector: USB-C to Lightning\nOutput: 9V=3A 27W\nRated power: 27W\nLength: 1.0m\nColor: Black\nMaterial: TPE + 48-strand flat braided",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "27W fast charging"
      },
      {
        "name": "USB-C to Lightning"
      },
      {
        "name": "Flexible TPE jacket"
      },
      {
        "name": "48-strand flat braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC60",
    "color": "Black",
    "connector": "Type-C to Lightning",
    "length": "1.0m",
    "wattage": 27,
    "material": "TPE + 48-strand flat braided",
    "barcode": "5692026102070"
  },
  {
    "sku": "SC61-GRAY-1.0M-TYPE-CTOTYPE-C",
    "title": "SIO ELITE CHARGE 240W USB-C to USB-C Fast Charging Cable 1.0m - Gray",
    "shortName": "ELITE CHARGE 240W USB-C to USB-C Cable 1.0m - Gray",
    "category": "cables",
    "price": 890,
    "compareAtPrice": null,
    "volume": "240W · 1.0m",
    "images": [
      "/products/sio/sc59-61/clean-5.webp",
      "/products/sio/sc59-61/pack-5.webp"
    ],
    "description": "SIO ELITE CHARGE 240W fast charging cable with USB-C to USB-C connectors, 1.0m length and Gray finish. Flexible TPE jacket with a 48-strand flat braided design for everyday durability. Model SC61.",
    "ingredients": "Brand: SIO\nModel: SC61\nSeries: ELITE CHARGE\nConnector: USB-C to USB-C\nOutput: 48V=5A 240W\nRated power: 240W\nLength: 1.0m\nColor: Gray\nMaterial: TPE + 48-strand flat braided",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "240W fast charging"
      },
      {
        "name": "USB-C to USB-C"
      },
      {
        "name": "Flexible TPE jacket"
      },
      {
        "name": "48-strand flat braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC61",
    "color": "Gray",
    "connector": "Type-C to Type-C",
    "length": "1.0m",
    "wattage": 240,
    "material": "TPE + 48-strand flat braided",
    "barcode": "5692026102063"
  },
  {
    "sku": "SC61-GRAY-1.0M-TYPE-CTOLIGHTNING",
    "title": "SIO ELITE CHARGE 27W USB-C to Lightning Fast Charging Cable 1.0m - Gray",
    "shortName": "ELITE CHARGE 27W USB-C to Lightning Cable 1.0m - Gray",
    "category": "cables",
    "price": 690,
    "compareAtPrice": null,
    "volume": "27W · 1.0m",
    "images": [
      "/products/sio/sc59-61/clean-6.webp",
      "/products/sio/sc59-61/pack-6.webp"
    ],
    "description": "SIO ELITE CHARGE 27W fast charging cable with USB-C to Lightning connectors, 1.0m length and Gray finish. Flexible TPE jacket with a 48-strand flat braided design for everyday durability. Model SC61.",
    "ingredients": "Brand: SIO\nModel: SC61\nSeries: ELITE CHARGE\nConnector: USB-C to Lightning\nOutput: 9V=3A 27W\nRated power: 27W\nLength: 1.0m\nColor: Gray\nMaterial: TPE + 48-strand flat braided",
    "howToUse": "Connect the cable firmly to a compatible charger and device. Use a charger and device that support the cable's rated wattage for the fastest charging speed.",
    "keyIngredients": [
      {
        "name": "27W fast charging"
      },
      {
        "name": "USB-C to Lightning"
      },
      {
        "name": "Flexible TPE jacket"
      },
      {
        "name": "48-strand flat braid"
      },
      {
        "name": "1.0m length"
      }
    ],
    "stock": null,
    "model": "SC61",
    "color": "Gray",
    "connector": "Type-C to Lightning",
    "length": "1.0m",
    "wattage": 27,
    "material": "TPE + 48-strand flat braided",
    "barcode": "5692026102094"
  },
  {
    "sku": "SD33E-WHITE",
    "title": "SIO Nano 25W GaN Fast Charger Single USB-C Port - White",
    "shortName": "Nano 25W GaN Charger USB-C - White",
    "category": "chargers",
    "price": 1290,
    "compareAtPrice": null,
    "volume": "25W",
    "images": [
      "/products/sio/sd33e/clean-white.webp",
      "/products/sio/sd33e/lifestyle-white.webp"
    ],
    "description": "SIO Nano Series 25W GaN wall charger with a single USB-C port. Compact GaN design with USB-C Power Delivery and PPS support for compatible smartphones and everyday devices. Model SD33E.",
    "ingredients": "Brand: SIO\nModel: SD33E\nSeries: Nano\nPower: 25W GaN\nPort: Single USB-C\nInput: 100-240V~50/60Hz 0.8A\nOutput: 5V=3A 15W; 9V=2.77A 25W; 12V=2.08A 25W\nPPS: 3.3-5.9V=3A; 3.3-11V=2.75A\nColor: White\nPlug (pictured): EU 2-pin",
    "howToUse": "Plug the charger into a compatible wall socket and connect a USB-C cable to the charger and your device. For fastest charging, use a device and cable that support the charger's rated output.",
    "keyIngredients": [
      {
        "name": "25W GaN output"
      },
      {
        "name": "Single USB-C port"
      },
      {
        "name": "USB-C Power Delivery"
      },
      {
        "name": "PPS compatibility"
      },
      {
        "name": "Compact Nano design"
      }
    ],
    "stock": null,
    "model": "SD33E",
    "color": "White",
    "wattage": 25,
    "barcode": "6920260600007"
  },
  {
    "sku": "SD33E-BLACK",
    "title": "SIO Nano 25W GaN Fast Charger Single USB-C Port - Black",
    "shortName": "Nano 25W GaN Charger USB-C - Black",
    "category": "chargers",
    "price": 1290,
    "compareAtPrice": null,
    "volume": "25W",
    "images": [
      "/products/sio/sd33e/clean-black.webp",
      "/products/sio/sd33e/lifestyle-black.webp"
    ],
    "description": "SIO Nano Series 25W GaN wall charger with a single USB-C port. Compact GaN design with USB-C Power Delivery and PPS support for compatible smartphones and everyday devices. Model SD33E.",
    "ingredients": "Brand: SIO\nModel: SD33E\nSeries: Nano\nPower: 25W GaN\nPort: Single USB-C\nInput: 100-240V~50/60Hz 0.8A\nOutput: 5V=3A 15W; 9V=2.77A 25W; 12V=2.08A 25W\nPPS: 3.3-5.9V=3A; 3.3-11V=2.75A\nColor: Black\nPlug (pictured): EU 2-pin",
    "howToUse": "Plug the charger into a compatible wall socket and connect a USB-C cable to the charger and your device. For fastest charging, use a device and cable that support the charger's rated output.",
    "keyIngredients": [
      {
        "name": "25W GaN output"
      },
      {
        "name": "Single USB-C port"
      },
      {
        "name": "USB-C Power Delivery"
      },
      {
        "name": "PPS compatibility"
      },
      {
        "name": "Compact Nano design"
      }
    ],
    "stock": null,
    "model": "SD33E",
    "color": "Black",
    "wattage": 25,
    "barcode": "6920260412136"
  },
  {
    "sku": "SD34E-WHITE",
    "title": "SIO Nano 45W GaN Fast Charger Single USB-C Port - White",
    "shortName": "Nano 45W GaN Charger USB-C - White",
    "category": "chargers",
    "price": 1990,
    "compareAtPrice": null,
    "volume": "45W",
    "images": [
      "/products/sio/sd34e/clean-white.webp",
      "/products/sio/sd34e/lifestyle-white.webp"
    ],
    "description": "SIO Nano Series 45W GaN wall charger with a single USB-C port. Compact GaN design with 45W output, PPS up to 45W and AVS up to 60W for compatible smartphones, tablets and small laptops. Model SD34E.",
    "ingredients": "Brand: SIO\nModel: SD34E\nSeries: Nano\nPower: 45W GaN\nPort: Single USB-C\nInput: 100-240V~50/60Hz 1.2A\nOutput: 5V=3A 15W; 9V=3A 27W; 15V=3A 45W; 20V=2.25A 45W\nPPS: 5-11V=4.5A 45W Max\nAVS: 9-20V=3A 60W; 9V=2.25A 45W\nColor: White\nPlug (pictured): EU 2-pin",
    "howToUse": "Plug the charger into a compatible wall socket and connect a USB-C cable to the charger and your device. For fastest charging, use a device and cable that support the charger's rated output.",
    "keyIngredients": [
      {
        "name": "45W GaN output"
      },
      {
        "name": "Single USB-C port"
      },
      {
        "name": "PPS up to 45W"
      },
      {
        "name": "AVS up to 60W"
      },
      {
        "name": "Compact Nano design"
      }
    ],
    "stock": null,
    "model": "SD34E",
    "color": "White",
    "wattage": 45,
    "barcode": "6920260556441"
  },
  {
    "sku": "SD34E-BLACK",
    "title": "SIO Nano 45W GaN Fast Charger Single USB-C Port - Black",
    "shortName": "Nano 45W GaN Charger USB-C - Black",
    "category": "chargers",
    "price": 1990,
    "compareAtPrice": null,
    "volume": "45W",
    "images": [
      "/products/sio/sd34e/clean-black.webp",
      "/products/sio/sd34e/lifestyle-black.webp"
    ],
    "description": "SIO Nano Series 45W GaN wall charger with a single USB-C port. Compact GaN design with 45W output, PPS up to 45W and AVS up to 60W for compatible smartphones, tablets and small laptops. Model SD34E.",
    "ingredients": "Brand: SIO\nModel: SD34E\nSeries: Nano\nPower: 45W GaN\nPort: Single USB-C\nInput: 100-240V~50/60Hz 1.2A\nOutput: 5V=3A 15W; 9V=3A 27W; 15V=3A 45W; 20V=2.25A 45W\nPPS: 5-11V=4.5A 45W Max\nAVS: 9-20V=3A 60W; 9V=2.25A 45W\nColor: Black\nPlug (pictured): EU 2-pin",
    "howToUse": "Plug the charger into a compatible wall socket and connect a USB-C cable to the charger and your device. For fastest charging, use a device and cable that support the charger's rated output.",
    "keyIngredients": [
      {
        "name": "45W GaN output"
      },
      {
        "name": "Single USB-C port"
      },
      {
        "name": "PPS up to 45W"
      },
      {
        "name": "AVS up to 60W"
      },
      {
        "name": "Compact Nano design"
      }
    ],
    "stock": null,
    "model": "SD34E",
    "color": "Black",
    "wattage": 45,
    "barcode": "PDF shows 6920260600007 (duplicate of SD33E white — verify)"
  },
  {
    "sku": "SD35E-WHITE",
    "title": "SIO Nano 65W GaN Fast Charger Single USB-C Port - White",
    "shortName": "Nano 65W GaN Charger USB-C - White",
    "category": "chargers",
    "price": 2390,
    "compareAtPrice": null,
    "volume": "65W",
    "images": [
      "/products/sio/sd35e/clean-white.webp",
      "/products/sio/sd35e/lifestyle-white.webp"
    ],
    "description": "SIO Nano Series 65W GaN wall charger with a single USB-C port. Compact GaN design with 65W output and PPS support for compatible smartphones, tablets and USB-C laptops. Model SD35E.",
    "ingredients": "Brand: SIO\nModel: SD35E\nSeries: Nano\nPower: 65W GaN\nPort: Single USB-C\nInput: 100-240V~50/60Hz 1.2A\nOutput: 5V=3A 15W; 9V=3A 27W; 15V=3A 45W; 20V=2.25A 45W; 20V=3.25A 65W\nPPS: 5-11V=4.5A 45W; 5-21V=3.25A 65W\nAVS: 9-15V=3A; 15-20V=3.25A\nColor: White\nPlug (pictured): EU 2-pin",
    "howToUse": "Plug the charger into a compatible wall socket and connect a USB-C cable to the charger and your device. For fastest charging, use a device and cable that support the charger's rated output.",
    "keyIngredients": [
      {
        "name": "65W GaN output"
      },
      {
        "name": "Single USB-C port"
      },
      {
        "name": "PPS up to 65W"
      },
      {
        "name": "AVS support"
      },
      {
        "name": "Compact Nano design"
      }
    ],
    "stock": null,
    "model": "SD35E",
    "color": "White",
    "wattage": 65,
    "barcode": null
  },
  {
    "sku": "SD35E-BLACK",
    "title": "SIO Nano 65W GaN Fast Charger Single USB-C Port - Black",
    "shortName": "Nano 65W GaN Charger USB-C - Black",
    "category": "chargers",
    "price": 2390,
    "compareAtPrice": null,
    "volume": "65W",
    "images": [
      "/products/sio/sd35e/clean-black.webp",
      "/products/sio/sd35e/lifestyle-black.webp"
    ],
    "description": "SIO Nano Series 65W GaN wall charger with a single USB-C port. Compact GaN design with 65W output and PPS support for compatible smartphones, tablets and USB-C laptops. Model SD35E.",
    "ingredients": "Brand: SIO\nModel: SD35E\nSeries: Nano\nPower: 65W GaN\nPort: Single USB-C\nInput: 100-240V~50/60Hz 1.2A\nOutput: 5V=3A 15W; 9V=3A 27W; 15V=3A 45W; 20V=2.25A 45W; 20V=3.25A 65W\nPPS: 5-11V=4.5A 45W; 5-21V=3.25A 65W\nAVS: 9-15V=3A; 15-20V=3.25A\nColor: Black\nPlug (pictured): EU 2-pin",
    "howToUse": "Plug the charger into a compatible wall socket and connect a USB-C cable to the charger and your device. For fastest charging, use a device and cable that support the charger's rated output.",
    "keyIngredients": [
      {
        "name": "65W GaN output"
      },
      {
        "name": "Single USB-C port"
      },
      {
        "name": "PPS up to 65W"
      },
      {
        "name": "AVS support"
      },
      {
        "name": "Compact Nano design"
      }
    ],
    "stock": null,
    "model": "SD35E",
    "color": "Black",
    "wattage": 65,
    "barcode": "6920260723416"
  },
  {
    "sku": "SD32K-BLACK",
    "title": "SIO 20W GaN Fast Charger Single USB-C PD Port UK Plug - Black",
    "shortName": "20W GaN Charger USB-C PD UK Plug - Black",
    "category": "chargers",
    "price": 990,
    "compareAtPrice": null,
    "volume": "20W",
    "images": [
      "/products/sio/sd32k/clean-black.webp",
      "/products/sio/sd32k/lifestyle-black.webp"
    ],
    "description": "SIO 20W GaN fast charger in black with a single USB-C PD port. Compact wall plug design with a UK three-pin plug for fast everyday charging of compatible phones and small devices.",
    "ingredients": "Brand: SIO\nModel: SD32K\nPower: 20W GaN\nPort: Single USB-C PD\nPlug: UK 3-pin\nColor: Black",
    "howToUse": "Plug the charger into a compatible wall socket and connect a USB-C cable to the charger and your device. For fastest charging, use a device and cable that support the charger's rated output.",
    "keyIngredients": [
      {
        "name": "20W GaN charging"
      },
      {
        "name": "USB-C Power Delivery"
      },
      {
        "name": "Compact single-port design"
      },
      {
        "name": "UK 3-pin plug"
      },
      {
        "name": "Black finish"
      }
    ],
    "stock": null,
    "model": "SD32K",
    "color": "Black",
    "wattage": 20,
    "barcode": null
  }
];
