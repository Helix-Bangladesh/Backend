import {
  DEFAULT_HOME_PROMISE_BAR_SETTINGS,
  HomePromiseBarSettings,
  MAX_HOME_PROMISE_BAR_ALT_LENGTH,
  MAX_HOME_PROMISE_BAR_URL_LENGTH,
  type HomePromiseBarSettingsValue,
} from './home-promise-bar.model';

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

const serialize = (
  settings: Partial<HomePromiseBarSettingsValue> | null
): HomePromiseBarSettingsValue => ({
  singletonKey: 'home_promise_bar',
  enabled: settings?.enabled ?? DEFAULT_HOME_PROMISE_BAR_SETTINGS.enabled,
  imageUrl: settings?.imageUrl?.trim() ?? DEFAULT_HOME_PROMISE_BAR_SETTINGS.imageUrl,
  altText: settings?.altText?.trim() ?? DEFAULT_HOME_PROMISE_BAR_SETTINGS.altText,
});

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
  const imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';
  const altText = typeof body.altText === 'string' ? body.altText.trim() : '';

  if (!isSafeStoredImageUrl(imageUrl)) {
    throw createHomePromiseBarError(
      400,
      'Image URL must be an https:// URL or a site-relative path',
      'invalid_home_promise_image_url'
    );
  }

  if (imageUrl.length > MAX_HOME_PROMISE_BAR_URL_LENGTH) {
    throw createHomePromiseBarError(
      400,
      `Image URL cannot exceed ${MAX_HOME_PROMISE_BAR_URL_LENGTH} characters`,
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

  return { singletonKey: 'home_promise_bar', enabled, imageUrl, altText };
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
