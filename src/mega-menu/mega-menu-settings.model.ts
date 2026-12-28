import mongoose, { Document, Schema } from 'mongoose';

/**
 * Storefront "Shop" mega menu — a single admin-curated document.
 *
 * The menu is deliberately NOT derived from product data: `category` and
 * `brand` are free-form strings on the product/combo models
 * (see `product.schemas.ts`), so there is no taxonomy to group by. This singleton
 * is the editor's content, not a view over the catalog.
 *
 * Tabs are a fixed set of three (`MEGA_MENU_TAB_IDS`); only their label, cap and
 * item list are editable. Items carry a structured `target` rather than a raw
 * href so the storefront can compose (and encode) the URL and an admin can pick
 * a destination from a list instead of typing a query string.
 */

export const MEGA_MENU_TAB_IDS = ['product', 'concern', 'ingredient'] as const;
export type MegaMenuTabId = (typeof MEGA_MENU_TAB_IDS)[number];

export const MEGA_MENU_TARGET_KINDS = [
  'category',
  'ingredient',
  'brand',
  'search',
] as const;
export type MegaMenuTargetKind = (typeof MEGA_MENU_TARGET_KINDS)[number];

export type MegaMenuTarget = {
  kind: MegaMenuTargetKind;
  value: string;
};

export type MegaMenuItem = {
  id: string;
  label: string;
  target: MegaMenuTarget;
  /** Optional grouping label (benefit, A–Z bucket). */
  group?: string;
  visible: boolean;
};

export type MegaMenuTab = {
  id: MegaMenuTabId;
  label: string;
  maxItems: number;
  grouped: boolean;
  items: MegaMenuItem[];
};

export type MegaMenuSettingsValue = {
  singletonKey: 'mega_menu';
  tabs: MegaMenuTab[];
};

export interface IMegaMenuSettingsDocument extends MegaMenuSettingsValue, Document {
  createdAt: Date;
  updatedAt: Date;
}

export const MAX_MEGA_MENU_ITEM_LABEL_LENGTH = 80;
export const MAX_MEGA_MENU_GROUP_LENGTH = 80;
export const MAX_MEGA_MENU_TARGET_VALUE_LENGTH = 120;
export const MAX_MEGA_MENU_ITEMS_PER_TAB = 100;
export const MAX_MEGA_MENU_MAX_ITEMS = 30;

/**
 * The menu a new store starts with: Toocki's product categories, then a few
 * searches for use and feature. The admin can change all of it.
 */
export const DEFAULT_MEGA_MENU_TABS: MegaMenuTab[] = [
  {
    id: 'product',
    label: 'By Product',
    maxItems: 6,
    grouped: false,
    items: [
      { id: 'power-banks', label: 'Power Banks', target: { kind: 'category', value: 'power-banks' }, visible: true },
      { id: 'chargers', label: 'Chargers', target: { kind: 'category', value: 'chargers' }, visible: true },
      { id: 'cables', label: 'Cables', target: { kind: 'category', value: 'cables' }, visible: true },
      { id: 'wireless-chargers', label: 'Wireless Chargers', target: { kind: 'category', value: 'wireless-chargers' }, visible: true },
      { id: 'car-chargers', label: 'Car Chargers', target: { kind: 'category', value: 'car-chargers' }, visible: true },
      { id: 'accessories', label: 'Accessories', target: { kind: 'category', value: 'accessories' }, visible: true },
    ],
  },
  {
    // The tab ids are fixed in code; only the label and items are editable.
    id: 'concern',
    label: 'By Use',
    maxItems: 6,
    grouped: false,
    items: [
      { id: 'travel', label: 'Travel', target: { kind: 'search', value: 'travel' }, visible: true },
      { id: 'home-office', label: 'Home & Office', target: { kind: 'search', value: 'desk' }, visible: true },
      { id: 'car', label: 'In the Car', target: { kind: 'search', value: 'car' }, visible: true },
    ],
  },
  {
    id: 'ingredient',
    label: 'By Feature',
    maxItems: 6,
    grouped: false,
    items: [
      { id: 'fast-charging', label: 'Fast Charging', target: { kind: 'search', value: 'fast charging' }, visible: true },
      { id: 'wireless', label: 'Wireless', target: { kind: 'search', value: 'wireless' }, visible: true },
      { id: 'type-c', label: 'Type-C', target: { kind: 'search', value: 'type-c' }, visible: true },
    ],
  },
];

export const DEFAULT_MEGA_MENU_SETTINGS: MegaMenuSettingsValue = {
  singletonKey: 'mega_menu',
  tabs: DEFAULT_MEGA_MENU_TABS,
};

/** Deep clone so a caller can never mutate the module-level defaults. */
export const cloneMegaMenuTab = (tab: MegaMenuTab): MegaMenuTab => ({
  id: tab.id,
  label: tab.label,
  maxItems: tab.maxItems,
  grouped: tab.grouped,
  items: tab.items.map((item) => ({
    id: item.id,
    label: item.label,
    target: { kind: item.target.kind, value: item.target.value },
    group: item.group,
    visible: item.visible,
  })),
});

const MegaMenuTargetSchema = new Schema<MegaMenuTarget>(
  {
    kind: {
      type: String,
      enum: [...MEGA_MENU_TARGET_KINDS],
      required: true,
    },
    value: {
      type: String,
      required: true,
      trim: true,
      maxlength: [MAX_MEGA_MENU_TARGET_VALUE_LENGTH, 'Destination value is too long'],
    },
  },
  { _id: false }
);

const MegaMenuItemSchema = new Schema<MegaMenuItem>(
  {
    id: {
      type: String,
      required: true,
      trim: true,
      maxlength: [MAX_MEGA_MENU_ITEM_LABEL_LENGTH, 'Item id is too long'],
    },
    label: {
      type: String,
      required: true,
      trim: true,
      maxlength: [MAX_MEGA_MENU_ITEM_LABEL_LENGTH, 'Item label is too long'],
    },
    target: {
      type: MegaMenuTargetSchema,
      required: true,
    },
    group: {
      type: String,
      trim: true,
      default: undefined,
      maxlength: [MAX_MEGA_MENU_GROUP_LENGTH, 'Group label is too long'],
    },
    visible: {
      type: Boolean,
      default: true,
      required: true,
    },
  },
  { _id: false }
);

const MegaMenuTabSchema = new Schema<MegaMenuTab>(
  {
    id: {
      type: String,
      enum: [...MEGA_MENU_TAB_IDS],
      required: true,
    },
    label: {
      type: String,
      required: true,
      trim: true,
      maxlength: [MAX_MEGA_MENU_ITEM_LABEL_LENGTH, 'Tab label is too long'],
    },
    maxItems: {
      type: Number,
      required: true,
      default: 6,
      min: [1, 'Max items must be at least 1'],
      max: [MAX_MEGA_MENU_MAX_ITEMS, `Max items must be ${MAX_MEGA_MENU_MAX_ITEMS} or fewer`],
      validate: {
        validator: Number.isInteger,
        message: 'Max items must be a whole number',
      },
    },
    grouped: {
      type: Boolean,
      default: false,
      required: true,
    },
    items: {
      type: [MegaMenuItemSchema],
      default: [],
    },
  },
  { _id: false }
);

const MegaMenuSettingsSchema = new Schema<IMegaMenuSettingsDocument>(
  {
    singletonKey: {
      type: String,
      enum: ['mega_menu'],
      default: 'mega_menu',
      unique: true,
      index: true,
      immutable: true,
    },
    tabs: {
      type: [MegaMenuTabSchema],
      default: () => DEFAULT_MEGA_MENU_TABS.map(cloneMegaMenuTab),
    },
  },
  { timestamps: true }
);

export const MegaMenuSettings =
  mongoose.models.MegaMenuSettings ||
  mongoose.model<IMegaMenuSettingsDocument>('MegaMenuSettings', MegaMenuSettingsSchema);
