import {
  DEFAULT_HOME_PROMISE_BAR_SETTINGS,
  HomePromiseBarSettings,
  MAX_HOME_PROMISE_BAR_ALT_LENGTH,
  MAX_HOME_PROMISE_BAR_URL_LENGTH,
  type HomePromiseBarSettingsValue,
} from './home-promise-bar.model';
import { normalizeImageKitUrlEndpoint } from '../imagekit/imagekit.service';

type HttpError = Error & { statusCode?: number; code?: string };

const createHomePromiseBarError = (
  statusCode: number,
  message: string,
  code?: string
): HttpError => {
  const error = new Error(message) as HttpError;
  error.statusCode = statusCode;
  error.code = code;
  return error;
};

const isSafeStoredImageUrl = (value: string): boolean =>
  value === '' ||
  value.startsWith('https://') ||
  (value.startsWith('/') && value[1] !== '/' && value[1] !== '\\');

const PROMISE_BAR_IMAGE_FOLDER = '/helix/home-promise/';

/**
 * Uploads saved before the URL-builder fix omitted the path on
 * IMAGEKIT_URL_ENDPOINT and returned a CDN 404. Their stored path still has the
 * folder once, so insert the configured endpoint path once to make them valid.
 */
export const repairLegacyHomePromiseBarImageUrl = (
  imageUrl: string,
  urlEndpoint: string | undefined
): string => {
  const endpoint = urlEndpoint?.trim().replace(/\/+$/, '') ?? '';

  if (!imageUrl || !endpoint) return imageUrl;

  try {
    const endpointUrl = new URL(endpoint);
    const assetUrl = new URL(imageUrl);

    if (assetUrl.origin !== endpointUrl.origin) return imageUrl;

    const endpointPath = endpointUrl.pathname.replace(/\/+$/, '');
    const accountPath = endpointUrl.pathname.split('/').filter(Boolean)[0] ?? '';

    if (endpointPath === `/${accountPath}`) return imageUrl;

    const canonicalFolder = `${endpointPath}${PROMISE_BAR_IMAGE_FOLDER}`;
    const legacyFolder = `/${accountPath}${PROMISE_BAR_IMAGE_FOLDER}`;

    if (assetUrl.pathname.startsWith(canonicalFolder)) return imageUrl;
    if (!assetUrl.pathname.startsWith(legacyFolder)) return imageUrl;

    const repairedPath = `${endpointPath}${assetUrl.pathname.slice(`/${accountPath}`.length)}`;
    return `${endpointUrl.origin}${repairedPath}`;
  } catch {
    return imageUrl;
  }
};

const serialize = (
  settings: Partial<HomePromiseBarSettingsValue> | null
): HomePromiseBarSettingsValue => {
  const endpoint = normalizeImageKitUrlEndpoint(process.env.IMAGEKIT_URL_ENDPOINT);
  const storedDesktop = settings?.imageUrl?.trim() ?? DEFAULT_HOME_PROMISE_BAR_SETTINGS.imageUrl;
  const desktopImageUrl = repairLegacyHomePromiseBarImageUrl(storedDesktop, endpoint);
  const storedMobile = settings?.mobileImageUrl?.trim();
  const mobileImageUrl = storedMobile
    ? repairLegacyHomePromiseBarImageUrl(storedMobile, endpoint)
    : desktopImageUrl;

  return {
    singletonKey: 'home_promise_bar',
    enabled: settings?.enabled ?? DEFAULT_HOME_PROMISE_BAR_SETTINGS.enabled,
    imageUrl: desktopImageUrl,
    mobileImageUrl,
    altText: settings?.altText?.trim() ?? DEFAULT_HOME_PROMISE_BAR_SETTINGS.altText,
  };
};

export const getHomePromiseBarSettings = async (): Promise<HomePromiseBarSettingsValue> => {
  const settings = await HomePromiseBarSettings.findOneAndUpdate(
    { singletonKey: 'home_promise_bar' },
    { $setOnInsert: DEFAULT_HOME_PROMISE_BAR_SETTINGS },
    { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true }
  )
    .lean()
    .exec();

  return serialize(settings);
};

export const normalizeHomePromiseBarPayload = (payload: unknown): HomePromiseBarSettingsValue => {
  const body = (payload ?? {}) as Partial<HomePromiseBarSettingsValue>;
  const enabled = typeof body.enabled === 'boolean' ? body.enabled : false;
  const endpoint = normalizeImageKitUrlEndpoint(process.env.IMAGEKIT_URL_ENDPOINT);
  const imageUrl = repairLegacyHomePromiseBarImageUrl(
    typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '',
    endpoint
  );
  const mobileImageUrl = repairLegacyHomePromiseBarImageUrl(
    typeof body.mobileImageUrl === 'string' ? body.mobileImageUrl.trim() : '',
    endpoint
  );
  const altText = typeof body.altText === 'string' ? body.altText.trim() : '';

  if (!isSafeStoredImageUrl(imageUrl) || !isSafeStoredImageUrl(mobileImageUrl)) {
    throw createHomePromiseBarError(
      400,
      'Image URLs must be https:// URLs or site-relative paths',
      'invalid_home_promise_image_url'
    );
  }

  if (
    imageUrl.length > MAX_HOME_PROMISE_BAR_URL_LENGTH ||
    mobileImageUrl.length > MAX_HOME_PROMISE_BAR_URL_LENGTH
  ) {
    throw createHomePromiseBarError(
      400,
      `Image URLs cannot exceed ${MAX_HOME_PROMISE_BAR_URL_LENGTH} characters`,
      'invalid_home_promise_image_url'
    );
  }

  if (altText.length > MAX_HOME_PROMISE_BAR_ALT_LENGTH) {
    throw createHomePromiseBarError(
      400,
      `Alt text cannot exceed ${MAX_HOME_PROMISE_BAR_ALT_LENGTH} characters`,
      'invalid_home_promise_alt_text'
    );
  }

  if (enabled && !imageUrl) {
    throw createHomePromiseBarError(
      400,
      'Upload a strip image before enabling the promise bar',
      'missing_home_promise_image'
    );
  }

  return { singletonKey: 'home_promise_bar', enabled, imageUrl, mobileImageUrl, altText };
};

export const upsertHomePromiseBarSettings = async (
  payload: unknown
): Promise<HomePromiseBarSettingsValue> => {
  const normalized = normalizeHomePromiseBarPayload(payload);

  const settings = await HomePromiseBarSettings.findOneAndUpdate(
    { singletonKey: 'home_promise_bar' },
    {
      $set: {
        enabled: normalized.enabled,
        imageUrl: normalized.imageUrl,
        mobileImageUrl: normalized.mobileImageUrl,
        altText: normalized.altText,
      },
      $setOnInsert: { singletonKey: 'home_promise_bar' },
    },
    { returnDocument: 'after', upsert: true, runValidators: true, setDefaultsOnInsert: true }
  )
    .lean()
    .exec();

  return serialize(settings);
};
