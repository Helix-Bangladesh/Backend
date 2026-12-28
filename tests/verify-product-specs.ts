/** `npm run verify:product-specs`: reading mAh and W from product text. */
import { parseCapacityMah, parseWattage } from '../src/product/product-specs';

let failures = 0;
const check = (name: string, ok: boolean): void => {
    console.log(`${ok ? '  OK  ' : '  FAIL'} ${name}`);
    if (!ok) failures += 1;
};

check('10000mAh', parseCapacityMah('10000mAh') === 10000);
check('10,000 mAh with comma and space', parseCapacityMah('10,000 mAh') === 10000);
check('upper case MAH', parseCapacityMah('20000 MAH') === 20000);
check('falls back to the next text', parseCapacityMah('', 'Toocki 20000mAh Power Bank') === 20000);
check('no capacity in a charger', parseCapacityMah('33W, USB-C') === undefined);
check('33W', parseWattage('33W') === 33);
check('65 W with space', parseWattage('65 W') === 65);
check('lower case 100w', parseWattage('100w') === 100);
check('title: "Toocki 30W Car Charger"', parseWattage('Toocki 30W Car Charger') === 30);
check('mAh is not watts', parseWattage('10000mAh') === undefined);
check('"Wireless" is not watts', parseWattage('15 Wireless Pad') === undefined);
check('"Wh" is not watts', parseWattage('37Wh battery') === undefined);
check('"1.5m" cable length is not watts', parseWattage('1.5m cable') === undefined);

if (failures > 0) {
    console.error(`\nFAILED (${failures})`);
    process.exit(1);
}
console.log('\nAll product spec checks passed.');
