/**
 * Flash sale settings: schema and normalizer rules.
 *
 * Run with: npm run verify:flash-sale
 */
import { flashSaleSettingsSchema } from '../src/flash-sale/flash-sale.schemas';
import { normalizeFlashSalePayload } from '../src/flash-sale/flash-sale.service';

const failures: string[] = [];
const check = (label: string, ok: boolean) => {
    console.log(`  ${ok ? 'OK  ' : 'FAIL'} ${label}`);
    if (!ok) failures.push(label);
};
const accepts = (body: unknown) => flashSaleSettingsSchema.safeParse(body).success;
const throws = (fn: () => unknown) => {
    try { fn(); return false; } catch { return true; }
};

const id = 'a'.repeat(24);

console.log('schema');
check('an empty body is valid (everything resets to defaults)', accepts({}));
check('a full valid body is accepted', accepts({
    enabled: true, title: 'Winter Sale', startsAt: '2026-12-20T00:00:00+06:00', endsAt: '2026-12-31T23:59:00+06:00',
    productIds: [id], dealProductId: id,
}));
check('null dates are accepted (no timer)', accepts({ startsAt: null, endsAt: null }));
check('a non-date string is rejected', !accepts({ endsAt: 'tomorrow' }));
check('a product id that is not an ObjectId is rejected', !accepts({ productIds: ['abc'] }));
check('more than 6 products is rejected', !accepts({ productIds: Array.from({ length: 7 }, () => id) }));
check('an empty title is rejected', !accepts({ title: '   ' }));
check('a 41 character title is rejected', !accepts({ title: 'x'.repeat(41) }));

console.log('normalizer');
const ok = normalizeFlashSalePayload({ endsAt: '2026-12-31T23:59:00+06:00', productIds: [id.toUpperCase(), id, 'b'.repeat(24)], dealProductId: '' });
check('duplicate product ids are dropped, order kept', ok.productIds.length === 2 && ok.productIds[0] === id);
check('an empty deal id becomes null', ok.dealProductId === null);
check('no start date stays null', ok.startsAt === null);
check('the title defaults when missing', ok.title === 'Exclusive Offers');
check('a sale that ends before it starts is rejected', throws(() => normalizeFlashSalePayload({ startsAt: '2026-12-31T00:00:00Z', endsAt: '2026-12-30T00:00:00Z' })));
check('a sale that ends the moment it starts is rejected', throws(() => normalizeFlashSalePayload({ startsAt: '2026-12-31T00:00:00Z', endsAt: '2026-12-31T00:00:00Z' })));

if (failures.length > 0) {
    console.log(`\nFAILED (${failures.length}):\n${failures.map((f) => `- ${f}`).join('\n')}`);
    process.exit(1);
}
console.log('\nAll flash sale checks passed.');
