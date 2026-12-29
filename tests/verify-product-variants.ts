/** `npm run verify:product-variants`: colour-variant validation, pricing and SIO catalogue rules. */
import {
    normalizeProductVariants,
    selectProductVariant,
    variantBasePricing,
} from '../src/product/product-variants';
import { SIO_PRODUCTS } from '../src/scripts/sio-catalog';

let failures = 0;
const check = (name: string, ok: boolean, detail = ''): void => {
    console.log(`${ok ? '  OK  ' : '  FAIL'} ${name}${!ok && detail ? ` — ${detail}` : ''}`);
    if (!ok) failures += 1;
};
const throws = (fn: () => unknown): boolean => {
    try {
        fn();
        return false;
    } catch {
        return true;
    }
};

const sample = normalizeProductVariants([
    { label: 'White', sku: 'SD35E-WHITE', price: 2390, compareAtPrice: 2790, stock: 50, images: ['/a.webp', '/b.webp'] },
    { label: 'Black', sku: 'SD35E-BLACK', price: 2490, compareAtPrice: 2890, stock: 20, image: '/c.webp' },
]);
check('valid variants normalize', sample?.length === 2 && sample[1].label === 'Black');
check('first image becomes primary when only images[] supplied', sample?.[0].image === '/a.webp');
check('singular image becomes images[]', sample?.[1].images?.[0] === '/c.webp');
check('invalid duplicate colour labels throw (case-insensitive)', throws(() => normalizeProductVariants([
    { label: 'Black', price: 100, stock: 1 },
    { label: ' black ', price: 100, stock: 1 },
])));
check('original price must be higher than selling price', throws(() => normalizeProductVariants([
    { label: 'Black', price: 2490, compareAtPrice: 2490, stock: 1 },
])));
check('fractional stock is rejected', throws(() => normalizeProductVariants([
    { label: 'Black', price: 2490, stock: 1.5 },
])));
check('undefined leaves an existing variants list untouched', normalizeProductVariants(undefined) === undefined);

if (sample) {
    const base = variantBasePricing(sample);
    check('base price mirrors first option original/sale pair', base.price === 2790 && base.salePrice === 2390);
    check('aggregate stock is the sum of option stock', base.stock === 70);
    const noDiscount = variantBasePricing([{ label: 'Only', price: 990, stock: 3 }]);
    check('no original price means no salePrice', noDiscount.price === 990 && noDiscount.salePrice === undefined);
    const source = { sizeOptions: sample };
    check('omitted label selects the first option', selectProductVariant(source).variant?.label === 'White');
    check('label lookup is case-insensitive and returns stored casing', selectProductVariant(source, 'bLaCk').variant?.label === 'Black');
    check('unknown label is reported, not silently defaulted', selectProductVariant(source, 'Blue').notFound === true);
    check('legacy single-SKU product ignores a label', selectProductVariant({}, 'Black').variant === undefined && !selectProductVariant({}, 'Black').notFound);
}

const variants = SIO_PRODUCTS.flatMap((product) => product.variants);
check('SIO catalogue has 19 products', SIO_PRODUCTS.length === 19);
check('SIO catalogue has 42 colour variants', variants.length === 42);
check('every SIO variant has its own SKU, selling price and original price', variants.every((variant) => (
    Boolean(variant.sku) && Number.isInteger(variant.price) && Number.isInteger(variant.compareAtPrice)
)));
check('every original price is BDT 300–400 above selling price', variants.every((variant) => {
    const gap = variant.compareAtPrice - variant.price;
    return gap >= 300 && gap <= 400;
}));
check('SD32K single-colour charger is BDT 400 higher before discount', SIO_PRODUCTS.some((product) => (
    product.variants.length === 0 && product.compareAtPrice === product.price + 400
)));
check('Black is BDT 100 above another colour where a colour choice exists', SIO_PRODUCTS.every((product) => {
    if (product.variants.length < 2) return true;
    const black = product.variants.find((variant) => variant.label === 'Black');
    const other = product.variants.find((variant) => variant.label !== 'Black');
    return !black || !other || black.price === other.price + 100;
}));
check('multi-colour SIO product titles no longer contain a trailing colour', SIO_PRODUCTS.every((product) => (
    product.variants.length === 0 || !/ - (White|Black|Orange|Gray)$/.test(product.title)
)));

if (failures > 0) {
    console.error(`\nFAILED (${failures})`);
    process.exit(1);
}
console.log('\nAll product variant checks passed.');
