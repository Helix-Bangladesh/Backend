/**
 * Guest checkout rules that need no database — `npm run verify:guest-checkout`.
 *
 * Covers the phone normalizer (one buyer, many spellings) and the two request
 * schemas. The order itself (stock, price, coupons) is the same code as for a
 * signed-in buyer and is exercised against a real database by hand.
 */
import { normalizeBdMobile } from '../src/auth/guest.service';
import { createGuestOrderSchema, trackOrderSchema } from '../src/order/order.schemas';

let failures = 0;
const check = (name: string, ok: boolean): void => {
    console.log(`${ok ? '  OK  ' : '  FAIL'} ${name}`);
    if (!ok) failures += 1;
};

for (const raw of ['01711000001', '+8801711000001', '8801711-000001', '+88 01711 000001']) {
    check(`"${raw}" normalizes to 01711000001`, normalizeBdMobile(raw) === '01711000001');
}
for (const raw of ['12345', '0171100000', '02711000001', '017110000011', 'abc', '']) {
    check(`"${raw}" is refused`, normalizeBdMobile(raw) === null);
}

const id = '6b19a515da5477635fa6b1b4';
const base = {
    items: [{ itemId: id, itemType: 'product', quantity: 1 }],
    shippingAddress: { name: 'A', phone: '01711000001', division: 'Dhaka', district: 'Dhaka', area: 'Dhanmondi', address: 'x' },
};
check('guest order with an address parses', createGuestOrderSchema.safeParse(base).success);
check('guest order without an address is refused', !createGuestOrderSchema.safeParse({ items: base.items }).success);
check(
    'a saved-address id is not accepted from a guest',
    !('addressId' in (createGuestOrderSchema.safeParse({ ...base, addressId: 'abc' }) as { data?: object }).data!),
);
check('track needs both fields', !trackOrderSchema.safeParse({ orderNumber: 'TOOCKI-1' }).success);
check('track accepts number and phone', trackOrderSchema.safeParse({ orderNumber: 'TOOCKI-20261209-3AD8C4', phone: '01711000001' }).success);

if (failures > 0) {
    console.error(`\nFAILED (${failures})`);
    process.exit(1);
}
console.log('\nAll guest checkout checks passed.');
