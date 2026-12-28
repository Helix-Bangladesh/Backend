/**
 * Capacity (mAh) and power (W) for the shop filters.
 *
 * The admin already writes these in the "Capacity / size" field ("10000mAh",
 * "65W") or in the product name, so they are read from that text on every save
 * instead of adding two more boxes to fill in. Pure string handling, so the
 * harness can test it without a database.
 */

/** "10000mAh", "10,000 mAh", "20000 MAH" → 10000. Takes the first match in the texts given, in order. */
export const parseCapacityMah = (...texts: Array<string | undefined>): number | undefined => {
    for (const text of texts) {
        const match = text?.match(/(\d[\d,]*(?:\.\d+)?)\s*mah\b/i);
        if (match) {
            const value = Number(match[1].replace(/,/g, ''));
            if (Number.isFinite(value) && value > 0) return Math.round(value);
        }
    }
    return undefined;
};

/** "33W", "65 W", "100w" → 33. Not "mAh", not "Wh", not part of a word like "Wireless". */
export const parseWattage = (...texts: Array<string | undefined>): number | undefined => {
    for (const text of texts) {
        const match = text?.match(/(?<![\w.])(\d{1,3}(?:\.\d+)?)\s*w(?![a-z])/i);
        if (match) {
            const value = Number(match[1]);
            if (Number.isFinite(value) && value > 0) return value;
        }
    }
    return undefined;
};
