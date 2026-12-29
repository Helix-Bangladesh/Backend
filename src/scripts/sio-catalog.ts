/**
 * SIO launch catalogue grouped into colour-selectable products.
 *
 * Only SKUs with a dedicated clean product render are included: 42 colour
 * variants across 18 grouped products plus the single-colour SD32K 20W GaN
 * charger. Black variants carry a BDT 100 colour premium; every original price
 * is BDT 300 (cables) or BDT 400 (chargers) above its selling price. Prices are
 * provisional market estimates and can be edited in the admin panel.
 *
 * `stock` / variant `stock` start as null so an import cannot go live without
 * an explicit per-SKU stock file.
 */
export type SioCatalogVariant = {
  sku: string;
  label: string;
  price: number;
  compareAtPrice: number;
  stock: number | null;
  image: string;
  images: string[];
};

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
  variants: SioCatalogVariant[];
};

export const SIO_PRODUCTS: SioCatalogProduct[] = [
  {
    "sku": "SIO-['DURACORE','10W']-USB-A to Micro-USB",
    "title": "SIO DURACORE 10W USB-A to Micro-USB Fast Charging Cable 1.0m",
    "shortName": "DURACORE 10W USB-A to Micro-USB Cable 1.0m",
    "category": "cables",
    "price": 390,
    "compareAtPrice": 690,
    "volume": "10W · 1.0m",
    "images": [
      "/products/sio/sc45-46/clean-1.webp",
      "/products/sio/sc45-46/pack-1.webp"
    ],
    "description": "SIO DURACORE 10W fast charging cable with USB-A to Micro-USB connectors, 1.0m length. Built with an aluminum connector shell and a 24-strand nylon braid for everyday durability. Models: SC45 (White), SC43 (Black).",
    "ingredients": "Brand: SIO\nSeries: DURACORE\nModels: SC45 (White), SC43 (Black)\nConnector: USB-A to Micro-USB\nOutput: 5V=2A 10W\nRated power: 10W\nLength: 1.0m\nMaterial: Aluminum shell + 24-strand nylon braid\nAvailable colours: White, Black",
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
    "variants": [
      {
        "sku": "SC45-WHITE-1.0M-USB-ATOMICRO-USB",
        "label": "White",
        "price": 390,
        "compareAtPrice": 690,
        "stock": null,
        "image": "/products/sio/sc45-46/clean-1.webp",
        "images": [
          "/products/sio/sc45-46/clean-1.webp",
          "/products/sio/sc45-46/pack-1.webp"
        ]
      },
      {
        "sku": "SC43-BLACK-1.0M-USB-ATOMICRO-USB",
        "label": "Black",
        "price": 490,
        "compareAtPrice": 790,
        "stock": null,
        "image": "/products/sio/sc43-44/clean-1.webp",
        "images": [
          "/products/sio/sc43-44/clean-1.webp",
          "/products/sio/sc43-44/pack-1.webp"
        ]
      }
    ]
  },
  {
    "sku": "SIO-['DURACORE','18W']-USB-A to Type-C",
    "title": "SIO DURACORE 18W USB-A to USB-C Fast Charging Cable 1.0m",
    "shortName": "DURACORE 18W USB-A to USB-C Cable 1.0m",
    "category": "cables",
    "price": 450,
    "compareAtPrice": 750,
    "volume": "18W · 1.0m",
    "images": [
      "/products/sio/sc45-46/clean-4.webp",
      "/products/sio/sc45-46/pack-2.webp"
    ],
    "description": "SIO DURACORE 18W fast charging cable with USB-A to USB-C connectors, 1.0m length. Built with an aluminum connector shell and a 24-strand nylon braid for everyday durability. Models: SC45 (White), SC43 (Black).",
    "ingredients": "Brand: SIO\nSeries: DURACORE\nModels: SC45 (White), SC43 (Black)\nConnector: USB-A to USB-C\nOutput: 9V=2A 18W\nRated power: 18W\nLength: 1.0m\nMaterial: Aluminum shell + 24-strand nylon braid\nAvailable colours: White, Black",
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
    "variants": [
      {
        "sku": "SC45-WHITE-1.0M-USB-ATOTYPE-C",
        "label": "White",
        "price": 450,
        "compareAtPrice": 750,
        "stock": null,
        "image": "/products/sio/sc45-46/clean-4.webp",
        "images": [
          "/products/sio/sc45-46/clean-4.webp",
          "/products/sio/sc45-46/pack-2.webp"
        ]
      },
      {
        "sku": "SC43-BLACK-1.0M-USB-ATOTYPE-C",
        "label": "Black",
        "price": 550,
        "compareAtPrice": 850,
        "stock": null,
        "image": "/products/sio/sc43-44/clean-4.webp",
        "images": [
          "/products/sio/sc43-44/clean-4.webp",
          "/products/sio/sc43-44/pack-2.webp"
        ]
      }
    ]
  },
  {
    "sku": "SIO-['DURACORE','12W']-USB-A to Lightning",
    "title": "SIO DURACORE 12W USB-A to Lightning Fast Charging Cable 1.0m",
    "shortName": "DURACORE 12W USB-A to Lightning Cable 1.0m",
    "category": "cables",
    "price": 450,
    "compareAtPrice": 750,
    "volume": "12W · 1.0m",
    "images": [
      "/products/sio/sc45-46/clean-5.webp",
      "/products/sio/sc45-46/pack-3.webp"
    ],
    "description": "SIO DURACORE 12W fast charging cable with USB-A to Lightning connectors, 1.0m length. Built with an aluminum connector shell and a 24-strand nylon braid for everyday durability. Models: SC45 (White), SC43 (Black).",
    "ingredients": "Brand: SIO\nSeries: DURACORE\nModels: SC45 (White), SC43 (Black)\nConnector: USB-A to Lightning\nOutput: 5V=2.4A 12W\nRated power: 12W\nLength: 1.0m\nMaterial: Aluminum shell + 24-strand nylon braid\nAvailable colours: White, Black",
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
    "variants": [
      {
        "sku": "SC45-WHITE-1.0M-USB-ATOLIGHTNING",
        "label": "White",
        "price": 450,
        "compareAtPrice": 750,
        "stock": null,
        "image": "/products/sio/sc45-46/clean-5.webp",
        "images": [
          "/products/sio/sc45-46/clean-5.webp",
          "/products/sio/sc45-46/pack-3.webp"
        ]
      },
      {
        "sku": "SC43-BLACK-1.0M-USB-ATOLIGHTNING",
        "label": "Black",
        "price": 550,
        "compareAtPrice": 850,
        "stock": null,
        "image": "/products/sio/sc43-44/clean-5.webp",
        "images": [
          "/products/sio/sc43-44/clean-5.webp",
          "/products/sio/sc43-44/pack-3.webp"
        ]
      }
    ]
  },
  {
    "sku": "SIO-['DURACORE','60W']-Type-C to Type-C",
    "title": "SIO DURACORE 60W USB-C to USB-C Fast Charging Cable 1.0m",
    "shortName": "DURACORE 60W USB-C to USB-C Cable 1.0m",
    "category": "cables",
    "price": 590,
    "compareAtPrice": 890,
    "volume": "60W · 1.0m",
    "images": [
      "/products/sio/sc45-46/clean-2.webp",
      "/products/sio/sc45-46/pack-4.webp"
    ],
    "description": "SIO DURACORE 60W fast charging cable with USB-C to USB-C connectors, 1.0m length. Built with an aluminum connector shell and a 24-strand nylon braid for everyday durability. Models: SC45 (White), SC43 (Black).",
    "ingredients": "Brand: SIO\nSeries: DURACORE\nModels: SC45 (White), SC43 (Black)\nConnector: USB-C to USB-C\nOutput: 20V=3A 60W\nRated power: 60W\nLength: 1.0m\nMaterial: Aluminum shell + 24-strand nylon braid\nAvailable colours: White, Black",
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
    "variants": [
      {
        "sku": "SC45-WHITE-1.0M-TYPE-CTOTYPE-C",
        "label": "White",
        "price": 590,
        "compareAtPrice": 890,
        "stock": null,
        "image": "/products/sio/sc45-46/clean-2.webp",
        "images": [
          "/products/sio/sc45-46/clean-2.webp",
          "/products/sio/sc45-46/pack-4.webp"
        ]
      },
      {
        "sku": "SC43-BLACK-1.0M-TYPE-CTOTYPE-C",
        "label": "Black",
        "price": 690,
        "compareAtPrice": 990,
        "stock": null,
        "image": "/products/sio/sc43-44/clean-2.webp",
        "images": [
          "/products/sio/sc43-44/clean-2.webp",
          "/products/sio/sc43-44/pack-4.webp"
        ]
      }
    ]
  },
  {
    "sku": "SIO-['DURACORE','27W']-Type-C to Lightning",
    "title": "SIO DURACORE 27W USB-C to Lightning Fast Charging Cable 1.0m",
    "shortName": "DURACORE 27W USB-C to Lightning Cable 1.0m",
    "category": "cables",
    "price": 590,
    "compareAtPrice": 890,
    "volume": "27W · 1.0m",
    "images": [
      "/products/sio/sc45-46/clean-3.webp",
      "/products/sio/sc45-46/pack-5.webp"
    ],
    "description": "SIO DURACORE 27W fast charging cable with USB-C to Lightning connectors, 1.0m length. Built with an aluminum connector shell and a 24-strand nylon braid for everyday durability. Models: SC45 (White), SC43 (Black).",
    "ingredients": "Brand: SIO\nSeries: DURACORE\nModels: SC45 (White), SC43 (Black)\nConnector: USB-C to Lightning\nOutput: 9V=3A 27W\nRated power: 27W\nLength: 1.0m\nMaterial: Aluminum shell + 24-strand nylon braid\nAvailable colours: White, Black",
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
    "variants": [
      {
        "sku": "SC45-WHITE-1.0M-TYPE-CTOLIGHTNING",
        "label": "White",
        "price": 590,
        "compareAtPrice": 890,
        "stock": null,
        "image": "/products/sio/sc45-46/clean-3.webp",
        "images": [
          "/products/sio/sc45-46/clean-3.webp",
          "/products/sio/sc45-46/pack-5.webp"
        ]
      },
      {
        "sku": "SC43-BLACK-1.0M-TYPE-CTOLIGHTNING",
        "label": "Black",
        "price": 690,
        "compareAtPrice": 990,
        "stock": null,
        "image": "/products/sio/sc43-44/clean-3.webp",
        "images": [
          "/products/sio/sc43-44/clean-3.webp",
          "/products/sio/sc43-44/pack-9.webp"
        ]
      }
    ]
  },
  {
    "sku": "SIO-['SLIMFIT','18W']-USB-A to Type-C",
    "title": "SIO SLIMFIT 18W USB-A to USB-C Fast Charging Cable 1.0m",
    "shortName": "SLIMFIT 18W USB-A to USB-C Cable 1.0m",
    "category": "cables",
    "price": 490,
    "compareAtPrice": 790,
    "volume": "18W · 1.0m",
    "images": [
      "/products/sio/sc47-49/clean-11.webp",
      "/products/sio/sc47-49/pack-2.webp"
    ],
    "description": "SIO SLIMFIT 18W fast charging cable with USB-A to USB-C connectors, 1.0m length. Slim aluminum connector shell with a 48-strand nylon braid for everyday durability. Models: SC48 (Orange), SC49 (Gray), SC47 (Black).",
    "ingredients": "Brand: SIO\nSeries: SLIMFIT\nModels: SC48 (Orange), SC49 (Gray), SC47 (Black)\nConnector: USB-A to USB-C\nOutput: 9V=2A 18W\nRated power: 18W\nLength: 1.0m\nMaterial: Aluminum shell + 48-strand nylon braid\nAvailable colours: Orange, Gray, Black",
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
    "variants": [
      {
        "sku": "SC48-ORANGE-1.0M-USB-ATOTYPE-C",
        "label": "Orange",
        "price": 490,
        "compareAtPrice": 790,
        "stock": null,
        "image": "/products/sio/sc47-49/clean-11.webp",
        "images": [
          "/products/sio/sc47-49/clean-11.webp",
          "/products/sio/sc47-49/pack-2.webp"
        ]
      },
      {
        "sku": "SC49-GRAY-1.0M-USB-ATOTYPE-C",
        "label": "Gray",
        "price": 490,
        "compareAtPrice": 790,
        "stock": null,
        "image": "/products/sio/sc47-49/clean-12.webp",
        "images": [
          "/products/sio/sc47-49/clean-12.webp",
          "/products/sio/sc47-49/pack-3.webp"
        ]
      },
      {
        "sku": "SC47-BLACK-1.0M-USB-ATOTYPE-C",
        "label": "Black",
        "price": 590,
        "compareAtPrice": 890,
        "stock": null,
        "image": "/products/sio/sc47-49/clean-10.webp",
        "images": [
          "/products/sio/sc47-49/clean-10.webp",
          "/products/sio/sc47-49/pack-1.webp"
        ]
      }
    ]
  },
  {
    "sku": "SIO-['SLIMFIT','12W']-USB-A to Lightning",
    "title": "SIO SLIMFIT 12W USB-A to Lightning Fast Charging Cable 1.0m",
    "shortName": "SLIMFIT 12W USB-A to Lightning Cable 1.0m",
    "category": "cables",
    "price": 490,
    "compareAtPrice": 790,
    "volume": "12W · 1.0m",
    "images": [
      "/products/sio/sc47-49/clean-8.webp",
      "/products/sio/sc47-49/pack-5.webp"
    ],
    "description": "SIO SLIMFIT 12W fast charging cable with USB-A to Lightning connectors, 1.0m length. Slim aluminum connector shell with a 48-strand nylon braid for everyday durability. Models: SC48 (Orange), SC49 (Gray), SC47 (Black).",
    "ingredients": "Brand: SIO\nSeries: SLIMFIT\nModels: SC48 (Orange), SC49 (Gray), SC47 (Black)\nConnector: USB-A to Lightning\nOutput: 5V=2.4A 12W\nRated power: 12W\nLength: 1.0m\nMaterial: Aluminum shell + 48-strand nylon braid\nAvailable colours: Orange, Gray, Black",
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
    "variants": [
      {
        "sku": "SC48-ORANGE-1.0M-USB-ATOLIGHTNING",
        "label": "Orange",
        "price": 490,
        "compareAtPrice": 790,
        "stock": null,
        "image": "/products/sio/sc47-49/clean-8.webp",
        "images": [
          "/products/sio/sc47-49/clean-8.webp",
          "/products/sio/sc47-49/pack-5.webp"
        ]
      },
      {
        "sku": "SC49-GRAY-1.0M-USB-ATOLIGHTNING",
        "label": "Gray",
        "price": 490,
        "compareAtPrice": 790,
        "stock": null,
        "image": "/products/sio/sc47-49/clean-9.webp",
        "images": [
          "/products/sio/sc47-49/clean-9.webp",
          "/products/sio/sc47-49/pack-6.webp"
        ]
      },
      {
        "sku": "SC47-BLACK-1.0M-USB-ATOLIGHTNING",
        "label": "Black",
        "price": 590,
        "compareAtPrice": 890,
        "stock": null,
        "image": "/products/sio/sc47-49/clean-7.webp",
        "images": [
          "/products/sio/sc47-49/clean-7.webp",
          "/products/sio/sc47-49/pack-4.webp"
        ]
      }
    ]
  },
  {
    "sku": "SIO-['SLIMFIT','100W']-Type-C to Type-C",
    "title": "SIO SLIMFIT 100W USB-C to USB-C Fast Charging Cable 1.0m",
    "shortName": "SLIMFIT 100W USB-C to USB-C Cable 1.0m",
    "category": "cables",
    "price": 790,
    "compareAtPrice": 1090,
    "volume": "100W · 1.0m",
    "images": [
      "/products/sio/sc47-49/clean-5.webp",
      "/products/sio/sc47-49/pack-8.webp"
    ],
    "description": "SIO SLIMFIT 100W fast charging cable with USB-C to USB-C connectors, 1.0m length. Slim aluminum connector shell with a 48-strand nylon braid for everyday durability. Models: SC48 (Orange), SC49 (Gray), SC47 (Black).",
    "ingredients": "Brand: SIO\nSeries: SLIMFIT\nModels: SC48 (Orange), SC49 (Gray), SC47 (Black)\nConnector: USB-C to USB-C\nOutput: 20V=5A 100W\nRated power: 100W\nLength: 1.0m\nMaterial: Aluminum shell + 48-strand nylon braid\nAvailable colours: Orange, Gray, Black",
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
    "variants": [
      {
        "sku": "SC48-ORANGE-1.0M-TYPE-CTOTYPE-C",
        "label": "Orange",
        "price": 790,
        "compareAtPrice": 1090,
        "stock": null,
        "image": "/products/sio/sc47-49/clean-5.webp",
        "images": [
          "/products/sio/sc47-49/clean-5.webp",
          "/products/sio/sc47-49/pack-8.webp"
        ]
      },
      {
        "sku": "SC49-GRAY-1.0M-TYPE-CTOTYPE-C",
        "label": "Gray",
        "price": 790,
        "compareAtPrice": 1090,
        "stock": null,
        "image": "/products/sio/sc47-49/clean-6.webp",
        "images": [
          "/products/sio/sc47-49/clean-6.webp",
          "/products/sio/sc47-49/pack-11.webp"
        ]
      },
      {
        "sku": "SC47-BLACK-1.0M-TYPE-CTOTYPE-C",
        "label": "Black",
        "price": 890,
        "compareAtPrice": 1190,
        "stock": null,
        "image": "/products/sio/sc47-49/clean-4.webp",
        "images": [
          "/products/sio/sc47-49/clean-4.webp",
          "/products/sio/sc47-49/pack-7.webp"
        ]
      }
    ]
  },
  {
    "sku": "SIO-['SLIMFIT','27W']-Type-C to Lightning",
    "title": "SIO SLIMFIT 27W USB-C to Lightning Fast Charging Cable 1.0m",
    "shortName": "SLIMFIT 27W USB-C to Lightning Cable 1.0m",
    "category": "cables",
    "price": 690,
    "compareAtPrice": 990,
    "volume": "27W · 1.0m",
    "images": [
      "/products/sio/sc47-49/clean-2.webp",
      "/products/sio/sc47-49/pack-10.webp"
    ],
    "description": "SIO SLIMFIT 27W fast charging cable with USB-C to Lightning connectors, 1.0m length. Slim aluminum connector shell with a 48-strand nylon braid for everyday durability. Models: SC48 (Orange), SC49 (Gray), SC47 (Black).",
    "ingredients": "Brand: SIO\nSeries: SLIMFIT\nModels: SC48 (Orange), SC49 (Gray), SC47 (Black)\nConnector: USB-C to Lightning\nOutput: 9V=3A 27W\nRated power: 27W\nLength: 1.0m\nMaterial: Aluminum shell + 48-strand nylon braid\nAvailable colours: Orange, Gray, Black",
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
    "variants": [
      {
        "sku": "SC48-ORANGE-1.0M-TYPE-CTOLIGHTNING",
        "label": "Orange",
        "price": 690,
        "compareAtPrice": 990,
        "stock": null,
        "image": "/products/sio/sc47-49/clean-2.webp",
        "images": [
          "/products/sio/sc47-49/clean-2.webp",
          "/products/sio/sc47-49/pack-10.webp"
        ]
      },
      {
        "sku": "SC49-GRAY-1.0M-TYPE-CTOLIGHTNING",
        "label": "Gray",
        "price": 690,
        "compareAtPrice": 990,
        "stock": null,
        "image": "/products/sio/sc47-49/clean-3.webp",
        "images": [
          "/products/sio/sc47-49/clean-3.webp",
          "/products/sio/sc47-49/pack-12.webp"
        ]
      },
      {
        "sku": "SC47-BLACK-1.0M-TYPE-CTOLIGHTNING",
        "label": "Black",
        "price": 790,
        "compareAtPrice": 1090,
        "stock": null,
        "image": "/products/sio/sc47-49/clean-1.webp",
        "images": [
          "/products/sio/sc47-49/clean-1.webp",
          "/products/sio/sc47-49/pack-9.webp"
        ]
      }
    ]
  },
  {
    "sku": "SIO-['POWERVIEW','15W']-USB-A to Type-C",
    "title": "SIO POWERVIEW 15W USB-A to USB-C Fast Charging Cable with LED Display 1.2m",
    "shortName": "POWERVIEW 15W USB-A to USB-C LED Cable 1.2m",
    "category": "cables",
    "price": 590,
    "compareAtPrice": 890,
    "volume": "15W · 1.2m",
    "images": [
      "/products/sio/sc53-54/clean-8.webp",
      "/products/sio/sc53-54/pack-5.webp"
    ],
    "description": "SIO POWERVIEW 15W fast charging cable with USB-A to USB-C connectors, 1.2m length. Features a built-in LED wattage display, aluminum shell and a 24-strand nylon braid. Models: SC54 (White), SC53 (Black).",
    "ingredients": "Brand: SIO\nSeries: POWERVIEW\nModels: SC54 (White), SC53 (Black)\nConnector: USB-A to USB-C\nOutput: 5V=3A 15W\nRated power: 15W\nLength: 1.2m\nMaterial: Aluminum shell + 24-strand nylon braid\nAvailable colours: White, Black",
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
    "variants": [
      {
        "sku": "SC54-WHITE-1.2M-USB-ATOTYPE-C",
        "label": "White",
        "price": 590,
        "compareAtPrice": 890,
        "stock": null,
        "image": "/products/sio/sc53-54/clean-8.webp",
        "images": [
          "/products/sio/sc53-54/clean-8.webp",
          "/products/sio/sc53-54/pack-5.webp"
        ]
      },
      {
        "sku": "SC53-BLACK-1.2M-USB-ATOTYPE-C",
        "label": "Black",
        "price": 690,
        "compareAtPrice": 990,
        "stock": null,
        "image": "/products/sio/sc53-54/clean-4.webp",
        "images": [
          "/products/sio/sc53-54/clean-4.webp",
          "/products/sio/sc53-54/pack-1.webp"
        ]
      }
    ]
  },
  {
    "sku": "SIO-['POWERVIEW','12W']-USB-A to Lightning",
    "title": "SIO POWERVIEW 12W USB-A to Lightning Fast Charging Cable with LED Display 1.2m",
    "shortName": "POWERVIEW 12W USB-A to Lightning LED Cable 1.2m",
    "category": "cables",
    "price": 590,
    "compareAtPrice": 890,
    "volume": "12W · 1.2m",
    "images": [
      "/products/sio/sc53-54/clean-7.webp",
      "/products/sio/sc53-54/pack-6.webp"
    ],
    "description": "SIO POWERVIEW 12W fast charging cable with USB-A to Lightning connectors, 1.2m length. Features a built-in LED wattage display, aluminum shell and a 24-strand nylon braid. Models: SC54 (White), SC53 (Black).",
    "ingredients": "Brand: SIO\nSeries: POWERVIEW\nModels: SC54 (White), SC53 (Black)\nConnector: USB-A to Lightning\nOutput: 5V=2.4A 12W\nRated power: 12W\nLength: 1.2m\nMaterial: Aluminum shell + 24-strand nylon braid\nAvailable colours: White, Black",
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
    "variants": [
      {
        "sku": "SC54-WHITE-1.2M-USB-ATOLIGHTNING",
        "label": "White",
        "price": 590,
        "compareAtPrice": 890,
        "stock": null,
        "image": "/products/sio/sc53-54/clean-7.webp",
        "images": [
          "/products/sio/sc53-54/clean-7.webp",
          "/products/sio/sc53-54/pack-6.webp"
        ]
      },
      {
        "sku": "SC53-BLACK-1.2M-USB-ATOLIGHTNING",
        "label": "Black",
        "price": 690,
        "compareAtPrice": 990,
        "stock": null,
        "image": "/products/sio/sc53-54/clean-3.webp",
        "images": [
          "/products/sio/sc53-54/clean-3.webp",
          "/products/sio/sc53-54/pack-2.webp"
        ]
      }
    ]
  },
  {
    "sku": "SIO-['POWERVIEW','100W']-Type-C to Type-C",
    "title": "SIO POWERVIEW 100W USB-C to USB-C Fast Charging Cable with LED Display 1.2m",
    "shortName": "POWERVIEW 100W USB-C to USB-C LED Cable 1.2m",
    "category": "cables",
    "price": 890,
    "compareAtPrice": 1190,
    "volume": "100W · 1.2m",
    "images": [
      "/products/sio/sc53-54/clean-6.webp",
      "/products/sio/sc53-54/pack-7.webp"
    ],
    "description": "SIO POWERVIEW 100W fast charging cable with USB-C to USB-C connectors, 1.2m length. Features a built-in LED wattage display, aluminum shell and a 24-strand nylon braid. Models: SC54 (White), SC53 (Black).",
    "ingredients": "Brand: SIO\nSeries: POWERVIEW\nModels: SC54 (White), SC53 (Black)\nConnector: USB-C to USB-C\nOutput: 20V=5A 100W\nRated power: 100W\nLength: 1.2m\nMaterial: Aluminum shell + 24-strand nylon braid\nAvailable colours: White, Black",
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
    "variants": [
      {
        "sku": "SC54-WHITE-1.2M-TYPE-CTOTYPE-C",
        "label": "White",
        "price": 890,
        "compareAtPrice": 1190,
        "stock": null,
        "image": "/products/sio/sc53-54/clean-6.webp",
        "images": [
          "/products/sio/sc53-54/clean-6.webp",
          "/products/sio/sc53-54/pack-7.webp"
        ]
      },
      {
        "sku": "SC53-BLACK-1.2M-TYPE-CTOTYPE-C",
        "label": "Black",
        "price": 990,
        "compareAtPrice": 1290,
        "stock": null,
        "image": "/products/sio/sc53-54/clean-2.webp",
        "images": [
          "/products/sio/sc53-54/clean-2.webp",
          "/products/sio/sc53-54/pack-3.webp"
        ]
      }
    ]
  },
  {
    "sku": "SIO-['POWERVIEW','27W']-Type-C to Lightning",
    "title": "SIO POWERVIEW 27W USB-C to Lightning Fast Charging Cable with LED Display 1.2m",
    "shortName": "POWERVIEW 27W USB-C to Lightning LED Cable 1.2m",
    "category": "cables",
    "price": 790,
    "compareAtPrice": 1090,
    "volume": "27W · 1.2m",
    "images": [
      "/products/sio/sc53-54/clean-5.webp",
      "/products/sio/sc53-54/pack-8.webp"
    ],
    "description": "SIO POWERVIEW 27W fast charging cable with USB-C to Lightning connectors, 1.2m length. Features a built-in LED wattage display, aluminum shell and a 24-strand nylon braid. Models: SC54 (White), SC53 (Black).",
    "ingredients": "Brand: SIO\nSeries: POWERVIEW\nModels: SC54 (White), SC53 (Black)\nConnector: USB-C to Lightning\nOutput: 9V=3A 27W\nRated power: 27W\nLength: 1.2m\nMaterial: Aluminum shell + 24-strand nylon braid\nAvailable colours: White, Black",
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
    "variants": [
      {
        "sku": "SC54-WHITE-1.2M-TYPE-CTOLIGHTNING",
        "label": "White",
        "price": 790,
        "compareAtPrice": 1090,
        "stock": null,
        "image": "/products/sio/sc53-54/clean-5.webp",
        "images": [
          "/products/sio/sc53-54/clean-5.webp",
          "/products/sio/sc53-54/pack-8.webp"
        ]
      },
      {
        "sku": "SC53-BLACK-1.2M-TYPE-CTOLIGHTNING",
        "label": "Black",
        "price": 890,
        "compareAtPrice": 1190,
        "stock": null,
        "image": "/products/sio/sc53-54/clean-1.webp",
        "images": [
          "/products/sio/sc53-54/clean-1.webp",
          "/products/sio/sc53-54/pack-4.webp"
        ]
      }
    ]
  },
  {
    "sku": "SIO-['ELITE','CHARGE']-Type-C to Type-C",
    "title": "SIO ELITE CHARGE 240W USB-C to USB-C Fast Charging Cable 1.0m",
    "shortName": "ELITE CHARGE 240W USB-C to USB-C Cable 1.0m",
    "category": "cables",
    "price": 890,
    "compareAtPrice": 1190,
    "volume": "240W · 1.0m",
    "images": [
      "/products/sio/sc59-61/clean-1.webp",
      "/products/sio/sc59-61/pack-1.webp"
    ],
    "description": "SIO ELITE CHARGE 240W fast charging cable with USB-C to USB-C connectors, 1.0m length. Flexible TPE jacket with a 48-strand flat braided design for everyday durability. Models: SC59 (Orange), SC61 (Gray), SC60 (Black).",
    "ingredients": "Brand: SIO\nSeries: ELITE CHARGE\nModels: SC59 (Orange), SC61 (Gray), SC60 (Black)\nConnector: USB-C to USB-C\nOutput: 48V=5A 240W\nRated power: 240W\nLength: 1.0m\nMaterial: TPE + 48-strand flat braided\nAvailable colours: Orange, Gray, Black",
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
    "variants": [
      {
        "sku": "SC59-ORANGE-1.0M-TYPE-CTOTYPE-C",
        "label": "Orange",
        "price": 890,
        "compareAtPrice": 1190,
        "stock": null,
        "image": "/products/sio/sc59-61/clean-1.webp",
        "images": [
          "/products/sio/sc59-61/clean-1.webp",
          "/products/sio/sc59-61/pack-1.webp"
        ]
      },
      {
        "sku": "SC61-GRAY-1.0M-TYPE-CTOTYPE-C",
        "label": "Gray",
        "price": 890,
        "compareAtPrice": 1190,
        "stock": null,
        "image": "/products/sio/sc59-61/clean-5.webp",
        "images": [
          "/products/sio/sc59-61/clean-5.webp",
          "/products/sio/sc59-61/pack-5.webp"
        ]
      },
      {
        "sku": "SC60-BLACK-1.0M-TYPE-CTOTYPE-C",
        "label": "Black",
        "price": 990,
        "compareAtPrice": 1290,
        "stock": null,
        "image": "/products/sio/sc59-61/clean-3.webp",
        "images": [
          "/products/sio/sc59-61/clean-3.webp",
          "/products/sio/sc59-61/pack-3.webp"
        ]
      }
    ]
  },
  {
    "sku": "SIO-['ELITE','CHARGE']-Type-C to Lightning",
    "title": "SIO ELITE CHARGE 27W USB-C to Lightning Fast Charging Cable 1.0m",
    "shortName": "ELITE CHARGE 27W USB-C to Lightning Cable 1.0m",
    "category": "cables",
    "price": 690,
    "compareAtPrice": 990,
    "volume": "27W · 1.0m",
    "images": [
      "/products/sio/sc59-61/clean-2.webp",
      "/products/sio/sc59-61/pack-2.webp"
    ],
    "description": "SIO ELITE CHARGE 27W fast charging cable with USB-C to Lightning connectors, 1.0m length. Flexible TPE jacket with a 48-strand flat braided design for everyday durability. Models: SC59 (Orange), SC61 (Gray), SC60 (Black).",
    "ingredients": "Brand: SIO\nSeries: ELITE CHARGE\nModels: SC59 (Orange), SC61 (Gray), SC60 (Black)\nConnector: USB-C to Lightning\nOutput: 9V=3A 27W\nRated power: 27W\nLength: 1.0m\nMaterial: TPE + 48-strand flat braided\nAvailable colours: Orange, Gray, Black",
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
    "variants": [
      {
        "sku": "SC59-ORANGE-1.0M-TYPE-CTOLIGHTNING",
        "label": "Orange",
        "price": 690,
        "compareAtPrice": 990,
        "stock": null,
        "image": "/products/sio/sc59-61/clean-2.webp",
        "images": [
          "/products/sio/sc59-61/clean-2.webp",
          "/products/sio/sc59-61/pack-2.webp"
        ]
      },
      {
        "sku": "SC61-GRAY-1.0M-TYPE-CTOLIGHTNING",
        "label": "Gray",
        "price": 690,
        "compareAtPrice": 990,
        "stock": null,
        "image": "/products/sio/sc59-61/clean-6.webp",
        "images": [
          "/products/sio/sc59-61/clean-6.webp",
          "/products/sio/sc59-61/pack-6.webp"
        ]
      },
      {
        "sku": "SC60-BLACK-1.0M-TYPE-CTOLIGHTNING",
        "label": "Black",
        "price": 790,
        "compareAtPrice": 1090,
        "stock": null,
        "image": "/products/sio/sc59-61/clean-4.webp",
        "images": [
          "/products/sio/sc59-61/clean-4.webp",
          "/products/sio/sc59-61/pack-4.webp"
        ]
      }
    ]
  },
  {
    "sku": "SIO-['Nano','25W']-SD33E",
    "title": "SIO Nano 25W GaN Fast Charger Single USB-C Port",
    "shortName": "Nano 25W GaN Charger USB-C",
    "category": "chargers",
    "price": 1290,
    "compareAtPrice": 1690,
    "volume": "25W",
    "images": [
      "/products/sio/sd33e/clean-white.webp",
      "/products/sio/sd33e/lifestyle-white.webp"
    ],
    "description": "SIO Nano Series 25W GaN wall charger with a single USB-C port. Compact GaN design with USB-C Power Delivery and PPS support for compatible smartphones and everyday devices. Model SD33E.",
    "ingredients": "Brand: SIO\nSeries: Nano\nModels: SD33E (White), SD33E (Black)\nPower: 25W GaN\nPort: Single USB-C\nInput: 100-240V~50/60Hz 0.8A\nOutput: 5V=3A 15W; 9V=2.77A 25W; 12V=2.08A 25W\nPPS: 3.3-5.9V=3A; 3.3-11V=2.75A\nPlug (pictured): EU 2-pin\nColours: White, Black",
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
    "variants": [
      {
        "sku": "SD33E-WHITE",
        "label": "White",
        "price": 1290,
        "compareAtPrice": 1690,
        "stock": null,
        "image": "/products/sio/sd33e/clean-white.webp",
        "images": [
          "/products/sio/sd33e/clean-white.webp",
          "/products/sio/sd33e/lifestyle-white.webp"
        ]
      },
      {
        "sku": "SD33E-BLACK",
        "label": "Black",
        "price": 1390,
        "compareAtPrice": 1790,
        "stock": null,
        "image": "/products/sio/sd33e/clean-black.webp",
        "images": [
          "/products/sio/sd33e/clean-black.webp",
          "/products/sio/sd33e/lifestyle-black.webp"
        ]
      }
    ]
  },
  {
    "sku": "SIO-['Nano','45W']-SD34E",
    "title": "SIO Nano 45W GaN Fast Charger Single USB-C Port",
    "shortName": "Nano 45W GaN Charger USB-C",
    "category": "chargers",
    "price": 1990,
    "compareAtPrice": 2390,
    "volume": "45W",
    "images": [
      "/products/sio/sd34e/clean-white.webp",
      "/products/sio/sd34e/lifestyle-white.webp"
    ],
    "description": "SIO Nano Series 45W GaN wall charger with a single USB-C port. Compact GaN design with 45W output, PPS up to 45W and AVS up to 60W for compatible smartphones, tablets and small laptops. Model SD34E.",
    "ingredients": "Brand: SIO\nSeries: Nano\nModels: SD34E (White), SD34E (Black)\nPower: 45W GaN\nPort: Single USB-C\nInput: 100-240V~50/60Hz 1.2A\nOutput: 5V=3A 15W; 9V=3A 27W; 15V=3A 45W; 20V=2.25A 45W\nPPS: 5-11V=4.5A 45W Max\nAVS: 9-20V=3A 60W; 9V=2.25A 45W\nPlug (pictured): EU 2-pin\nColours: White, Black",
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
    "variants": [
      {
        "sku": "SD34E-WHITE",
        "label": "White",
        "price": 1990,
        "compareAtPrice": 2390,
        "stock": null,
        "image": "/products/sio/sd34e/clean-white.webp",
        "images": [
          "/products/sio/sd34e/clean-white.webp",
          "/products/sio/sd34e/lifestyle-white.webp"
        ]
      },
      {
        "sku": "SD34E-BLACK",
        "label": "Black",
        "price": 2090,
        "compareAtPrice": 2490,
        "stock": null,
        "image": "/products/sio/sd34e/clean-black.webp",
        "images": [
          "/products/sio/sd34e/clean-black.webp",
          "/products/sio/sd34e/lifestyle-black.webp"
        ]
      }
    ]
  },
  {
    "sku": "SIO-['Nano','65W']-SD35E",
    "title": "SIO Nano 65W GaN Fast Charger Single USB-C Port",
    "shortName": "Nano 65W GaN Charger USB-C",
    "category": "chargers",
    "price": 2390,
    "compareAtPrice": 2790,
    "volume": "65W",
    "images": [
      "/products/sio/sd35e/clean-white.webp",
      "/products/sio/sd35e/lifestyle-white.webp"
    ],
    "description": "SIO Nano Series 65W GaN wall charger with a single USB-C port. Compact GaN design with 65W output and PPS support for compatible smartphones, tablets and USB-C laptops. Model SD35E.",
    "ingredients": "Brand: SIO\nSeries: Nano\nModels: SD35E (White), SD35E (Black)\nPower: 65W GaN\nPort: Single USB-C\nInput: 100-240V~50/60Hz 1.2A\nOutput: 5V=3A 15W; 9V=3A 27W; 15V=3A 45W; 20V=2.25A 45W; 20V=3.25A 65W\nPPS: 5-11V=4.5A 45W; 5-21V=3.25A 65W\nAVS: 9-15V=3A; 15-20V=3.25A\nPlug (pictured): EU 2-pin\nColours: White, Black",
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
    "variants": [
      {
        "sku": "SD35E-WHITE",
        "label": "White",
        "price": 2390,
        "compareAtPrice": 2790,
        "stock": null,
        "image": "/products/sio/sd35e/clean-white.webp",
        "images": [
          "/products/sio/sd35e/clean-white.webp",
          "/products/sio/sd35e/lifestyle-white.webp"
        ]
      },
      {
        "sku": "SD35E-BLACK",
        "label": "Black",
        "price": 2490,
        "compareAtPrice": 2890,
        "stock": null,
        "image": "/products/sio/sd35e/clean-black.webp",
        "images": [
          "/products/sio/sd35e/clean-black.webp",
          "/products/sio/sd35e/lifestyle-black.webp"
        ]
      }
    ]
  },
  {
    "sku": "SD32K-BLACK",
    "title": "SIO 20W GaN Fast Charger Single USB-C PD Port UK Plug - Black",
    "shortName": "20W GaN Charger USB-C PD UK Plug - Black",
    "category": "chargers",
    "price": 990,
    "compareAtPrice": 1390,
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
    "variants": []
  }
];
