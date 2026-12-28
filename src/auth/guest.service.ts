import mongoose from 'mongoose';
import { UserModel } from './user.model';

/**
 * Guest checkout without changing the order code.
 *
 * Every order, coupon limit and idempotency record is keyed on a user id. So a
 * shopper who orders without an account is given a small placeholder customer,
 * one per phone number. It has no password and a reserved, undeliverable email,
 * so nobody can sign in to it (the login code treats a missing password as
 * "wrong password", and password reset ignores accounts without one).
 *
 * Using the phone number as the key means the same buyer's coupon limits and
 * order history stay together, and it gives "track my order" something to match.
 */

/** BD mobile numbers: 01XXXXXXXXX, with an optional +88 / 88 prefix. */
export const BD_MOBILE_PATTERN = /^(?:\+?88)?01[3-9]\d{8}$/;

/** `+8801711000001`, `8801711-000001` and `01711000001` are all the same buyer. */
export const normalizeBdMobile = (raw: string): string | null => {
    const compact = raw.replace(/[\s-]/g, '');
    if (!BD_MOBILE_PATTERN.test(compact)) {
        return null;
    }
    return compact.replace(/^\+?88/, '');
};

export const findOrCreateGuestUser = async (mobile: string): Promise<string> => {
    const username = `guest-${mobile}`;

    const user = await UserModel.findOneAndUpdate(
        { username },
        {
            $setOnInsert: {
                username,
                // `.invalid` is reserved: it can never receive mail or collide with a real address.
                email: `${mobile}@guest.toocki.invalid`,
                authProvider: 'local',
                role: 'user',
                isGuest: true,
                createdAt: new Date(),
            },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
    )
        .select('_id isGuest')
        .exec();

    // A real customer cannot own a `guest-` username: sign-up would have to
    // pass the same check below. Belt and braces for a hand-edited database.
    if (!user || user.isGuest !== true) {
        throw new Error('Guest account could not be prepared');
    }

    return (user._id as mongoose.Types.ObjectId).toString();
};
