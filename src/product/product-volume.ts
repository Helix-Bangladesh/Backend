/**
 * The one definition of how a product volume is written.
 *
 * It lives in its own module rather than inside the controller so the harness can test it
 * directly. The controller is reachable only through `adminGuard`, whose `protect` hits
 * MongoDB, so a rule that lives in a controller is a rule that can only be checked against
 * a live database — and this one is pure string handling that deserves a cheaper test.
 */

/**
 * Trims a capacity/size value. The case is kept: units such as mAh and W matter.
 */
export const normalizeVolume = (value: unknown): unknown =>
    typeof value === 'string' ? value.trim() : value;
