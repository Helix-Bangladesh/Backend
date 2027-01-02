import type { Request, RequestHandler } from 'express';
import rateLimit from 'express-rate-limit';

/**
 * Rate limiting, in three tiers.
 *
 * `authLimiter`   strict, login/register/google only (unchanged since P0-2)
 * `globalLimiter` broad flood control on every route
 * `writeLimiter`  stricter, state-changing methods only
 *
 * ── Keying ──────────────────────────────────────────────────────────────────
 * All three use express-rate-limit's DEFAULT key generator and set no custom
 * `keyGenerator`. That is deliberate, not an oversight: in v8 the default
 * already normalises IPv6 via the library's `ipKeyGenerator` (masking to the
 * /56 subnet), so two addresses in one allocation cannot be used to double a
 * bucket. A custom key generator would *require* an explicit `ipKeyGenerator`
 * call to keep that property; not writing one keeps the guarantee.
 *
 * ── What actually made these buckets useless ────────────────────────────────
 * The key is derived from `req.ip`, and behind Cloudflare → Vercel `req.ip` was
 * a proxy address for every caller until `app.set('trust proxy', …)` was added
 * (see `config/trust-proxy.ts`). The limiter was never the bug; the missing hop
 * count was. v8 flags the situation itself with
 * `ERR_ERL_UNEXPECTED_X_FORWARDED_FOR`, which `tests/verify-security-headers.ts`
 * asserts disappears once the hop count is set.
 */

/** Tunables, overridable per deployment via env. */
export type RateLimitSettings = {
    windowMs: number;
    globalMax: number;
    writeMax: number;
};

/**
 * 15 minutes, 300 requests total, 60 of them state-changing.
 *
 * Sized for a real storefront session (a page view is rarely one request) while
 * still bounding a scripted flood. The write tier is the one that matters: it is
 * what stops credential-stuffing-adjacent automation, order spam and review
 * spam, all of which are POSTs.
 */
export const DEFAULT_RATE_LIMIT_SETTINGS: RateLimitSettings = {
    windowMs: 15 * 60 * 1000,
    globalMax: 300,
    writeMax: 60,
};

/** Auth tier, kept as its pre-P0-5 shape so no client behaviour changes. */
export const AUTH_LIMIT = {
    windowMs: 1 * 60 * 1000,
    limit: 15,
} as const;

/**
 * Body returned when a limit trips.
 *
 * Identical to what the terminal error handler produces so a 429 is
 * indistinguishable in shape from every other error a client sees.
 */
const LIMIT_BODY = {
    success: false,
    message: 'Too many requests',
};

/** Methods that change state. Everything else is a read. */
const STATE_CHANGING_METHODS: readonly string[] = ['POST', 'PUT', 'PATCH', 'DELETE'];

export const isStateChangingMethod = (method: string): boolean =>
    STATE_CHANGING_METHODS.includes(method.toUpperCase());

const readPositiveInt = (raw: string | undefined, fallback: number, label: string): number => {
    if (raw === undefined || raw.trim() === '') {
        return fallback;
    }

    const parsed = Number(raw.trim());

    if (!Number.isInteger(parsed) || parsed <= 0) {
        console.warn(`[rate-limit] ${label}="${raw}" is not a positive integer; using ${fallback}`);

        return fallback;
    }

    return parsed;
};

/**
 * Reads the tunables, falling back per value.
 *
 * Read at `createApp()` time rather than at module load so a deployment can
 * change a limit by changing an env var, and so the verification harness can
 * mount the real limiters at a small ceiling instead of testing a copy of them.
 */
export const readRateLimitSettings = (
    env: NodeJS.ProcessEnv = process.env
): RateLimitSettings => ({
    windowMs: readPositiveInt(
        env.RATE_LIMIT_WINDOW_MS,
        DEFAULT_RATE_LIMIT_SETTINGS.windowMs,
        'RATE_LIMIT_WINDOW_MS'
    ),
    globalMax: readPositiveInt(
        env.RATE_LIMIT_GLOBAL_MAX,
        DEFAULT_RATE_LIMIT_SETTINGS.globalMax,
        'RATE_LIMIT_GLOBAL_MAX'
    ),
    writeMax: readPositiveInt(
        env.RATE_LIMIT_WRITE_MAX,
        DEFAULT_RATE_LIMIT_SETTINGS.writeMax,
        'RATE_LIMIT_WRITE_MAX'
    ),
});

/**
 * Auth-specific rate limiter.
 * Allows 15 requests per 1-minute window per IP.
 */
export const authLimiter = rateLimit({
    windowMs: AUTH_LIMIT.windowMs,
    limit: AUTH_LIMIT.limit,
    standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    message: {
        success: false,
        message: 'Too many requests — please try again in a minute',
    },
});

/** Forgot-password tier: 3 requests per hour per submitted email address. */
export const FORGOT_PASSWORD_LIMIT = {
    windowMs: 60 * 60 * 1000,
    limit: 3,
} as const;

/**
 * Per-email bucket for `POST /api/auth/forgot-password`.
 *
 * Keyed by the submitted address rather than the caller's IP, because the rule
 * is "3 requests per email per hour": rotating IPs must not reset the bucket.
 * Mounted AFTER `validate`, so `req.body.email` is present and already trimmed
 * and lower-cased; a malformed body is refused by the schema before it reaches
 * this limiter. The fallback key only matters if the limiter is ever mounted
 * earlier, and is deliberately shared rather than IP-derived.
 */
export const forgotPasswordLimiter = rateLimit({
    windowMs: FORGOT_PASSWORD_LIMIT.windowMs,
    limit: FORGOT_PASSWORD_LIMIT.limit,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req: Request): string => {
        const body = req.body as { email?: unknown } | undefined;
        const email = typeof body?.email === 'string' ? body.email : '';

        return email ? `email:${email}` : 'email:missing';
    },
    message: {
        success: false,
        message: 'Too many reset requests for this email. Please try again later.',
    },
});

/** Turnstile tier: 20 requests / minute / IP. */
export const TURNSTILE_LIMIT = {
    windowMs: 1 * 60 * 1000,
    limit: 20,
} as const;

/**
 * Dedicated limiter for `POST /api/verify-turnstile`.
 *
 * Separate from {@link authLimiter} on purpose. `authLimiter` is ONE bucket
 * shared by every `/api/auth/*` request, so mounting it here would let a burst
 * of verification calls lock out logins (and the reverse). This endpoint is
 * public and pre-session; it gets its own small ceiling. Like the other two it
 * sets no `keyGenerator`, so express-rate-limit v8 keeps IPv6 normalisation.
 */
export const turnstileLimiter = rateLimit({
    windowMs: TURNSTILE_LIMIT.windowMs,
    limit: TURNSTILE_LIMIT.limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many requests — please try again in a minute',
    },
});

/**
 * Broad flood control, mounted on every route.
 *
 * Sits before the DB-ensure middleware on purpose: a flood should be refused
 * before the app tries to open a database connection for it.
 */
/** The dealer form is an anonymous write: a person sends it once, a script does not. */
export const DEALER_ENQUIRY_LIMIT = {
    windowMs: 60 * 60 * 1000,
    limit: 5,
} as const;

export const dealerEnquiryLimiter = rateLimit({
    windowMs: DEALER_ENQUIRY_LIMIT.windowMs,
    limit: DEALER_ENQUIRY_LIMIT.limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many enquiries from this connection. Please try again later.',
    },
});

/** Guest checkout and order lookup are anonymous writes/reads: a person orders a few times an hour at most. */
export const GUEST_ORDER_LIMIT = {
    windowMs: 60 * 60 * 1000,
    limit: 10,
} as const;

export const guestOrderLimiter = rateLimit({
    windowMs: GUEST_ORDER_LIMIT.windowMs,
    limit: GUEST_ORDER_LIMIT.limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many orders from this connection. Please try again later.',
    },
});

/** Looking an order up by number and phone: enough for a worried buyer, too few to guess numbers. */
export const ORDER_LOOKUP_LIMIT = {
    windowMs: 60 * 60 * 1000,
    limit: 20,
} as const;

export const orderLookupLimiter = rateLimit({
    windowMs: ORDER_LOOKUP_LIMIT.windowMs,
    limit: ORDER_LOOKUP_LIMIT.limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many lookups from this connection. Please try again later.',
    },
});

/** Anonymous write, like the dealer form: a customer registers a few products at most. */
export const WARRANTY_REGISTRATION_LIMIT = {
    windowMs: 60 * 60 * 1000,
    limit: 10,
} as const;

export const warrantyRegistrationLimiter = rateLimit({
    windowMs: WARRANTY_REGISTRATION_LIMIT.windowMs,
    limit: WARRANTY_REGISTRATION_LIMIT.limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many registrations from this connection. Please try again later.',
    },
});

/** CUBEXO HITECH warranty registration is an anonymous write with an optional receipt upload. */
export const CUBEXO_WARRANTY_REGISTRATION_LIMIT = {
    windowMs: 60 * 60 * 1000,
    limit: 10,
} as const;

export const cubexoWarrantyRegistrationLimiter = rateLimit({
    windowMs: CUBEXO_WARRANTY_REGISTRATION_LIMIT.windowMs,
    limit: CUBEXO_WARRANTY_REGISTRATION_LIMIT.limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many warranty registrations from this connection. Please try again later.',
    },
});

/** Warranty verification is a read-like lookup: enough for concerned buyers, too few to enumerate serials. */
export const CUBEXO_WARRANTY_CHECK_LIMIT = {
    windowMs: 15 * 60 * 1000,
    limit: 30,
} as const;

export const cubexoWarrantyCheckLimiter = rateLimit({
    windowMs: CUBEXO_WARRANTY_CHECK_LIMIT.windowMs,
    limit: CUBEXO_WARRANTY_CHECK_LIMIT.limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many warranty checks from this connection. Please try again later.',
    },
});

/** Anonymous write, like the warranty form: a customer pre-orders a few pieces at most. */
export const PRE_ORDER_LIMIT = {
    windowMs: 60 * 60 * 1000,
    limit: 10,
} as const;

export const preOrderLimiter = rateLimit({
    windowMs: PRE_ORDER_LIMIT.windowMs,
    limit: PRE_ORDER_LIMIT.limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many pre-order requests from this connection. Please try again later.',
    },
});

export const createGlobalLimiter = (settings: RateLimitSettings): RequestHandler =>
    rateLimit({
        windowMs: settings.windowMs,
        limit: settings.globalMax,
        standardHeaders: true,
        legacyHeaders: false,
        message: LIMIT_BODY,
    });

/**
 * Stricter tier for state-changing requests.
 *
 * Implemented as one mount with a `skip` predicate rather than four mounts, so
 * there is a single place that decides what counts as a write. `skip` still runs
 * the middleware on GETs — it just does not charge them to the bucket — which
 * keeps the check in one place instead of splitting the router.
 *
 * OPTIONS is intentionally excluded: preflight requests are not state-changing
 * and are cached by the `maxAge` set on CORS, so charging them would spend a
 * storefront's write budget on the browser's own handshake.
 */
export const createWriteLimiter = (settings: RateLimitSettings): RequestHandler =>
    rateLimit({
        windowMs: settings.windowMs,
        limit: settings.writeMax,
        standardHeaders: true,
        legacyHeaders: false,
        skip: (req: Request): boolean => !isStateChangingMethod(req.method),
        message: LIMIT_BODY,
    });

/* ── Admin authentication tiers ──────────────────────────────────────────────
 *
 * Three separate buckets, because these endpoints fail in different ways:
 *
 *   - `adminLoginLimiter`        password guessing
 *   - `adminOtpVerifyLimiter`    code guessing (also bounded per challenge in the
 *                                database — see MAX_ADMIN_OTP_ATTEMPTS)
 *   - `adminOtpResendLimiter`    mail-bombing the shared admin inbox
 *   - `adminBootstrapLimiter`    hammering the one-time provisioning endpoint
 *
 * Each is its own limiter rather than a share of `authLimiter` so a burst on one
 * endpoint cannot lock an administrator out of another. All keep the library's
 * default key generator (per-IP, with IPv6 normalisation) for the same reason the
 * tiers above do.
 */

export const ADMIN_LOGIN_LIMIT = { windowMs: 5 * 60 * 1000, limit: 10 } as const;
export const ADMIN_OTP_VERIFY_LIMIT = { windowMs: 5 * 60 * 1000, limit: 10 } as const;
export const ADMIN_OTP_RESEND_LIMIT = { windowMs: 15 * 60 * 1000, limit: 5 } as const;
export const ADMIN_BOOTSTRAP_LIMIT = { windowMs: 60 * 60 * 1000, limit: 5 } as const;

const adminLimitBody = (message: string) => ({ success: false, message });

export const adminLoginLimiter = rateLimit({
    windowMs: ADMIN_LOGIN_LIMIT.windowMs,
    limit: ADMIN_LOGIN_LIMIT.limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: adminLimitBody('Too many sign-in attempts — please try again later'),
});

export const adminOtpVerifyLimiter = rateLimit({
    windowMs: ADMIN_OTP_VERIFY_LIMIT.windowMs,
    limit: ADMIN_OTP_VERIFY_LIMIT.limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: adminLimitBody('Too many verification attempts — please try again later'),
});

export const adminOtpResendLimiter = rateLimit({
    windowMs: ADMIN_OTP_RESEND_LIMIT.windowMs,
    limit: ADMIN_OTP_RESEND_LIMIT.limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: adminLimitBody('Too many code requests — please try again later'),
});

export const adminBootstrapLimiter = rateLimit({
    windowMs: ADMIN_BOOTSTRAP_LIMIT.windowMs,
    limit: ADMIN_BOOTSTRAP_LIMIT.limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: adminLimitBody('Too many bootstrap attempts — please try again later'),
});
