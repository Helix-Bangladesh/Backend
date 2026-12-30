import ImageKit, { toFile } from '@imagekit/nodejs';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { MediaAssetType, MediaUploadResponseData } from '../media/media.types';
import { buildImageFileName, type BrandLogoMimeType } from '../media/image-upload-policy';

export interface UploadedImageFile {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
  size: number;
}

export interface ImageKitConfig {
  urlEndpoint: string;
  publicKey: string;
  privateKey: string;
}

const TEST_FOLDER = '/helix/test';
const DEFAULT_FILENAME_PREFIX = 'helix-test';

const IMAGEKIT_LIBRARY_ROOT = '/helix';

/**
 * Every upload lands under `/helix/...`, while ImageKit serves those objects
 * beneath its URL-endpoint path (`/ce1winhi0/helix/...`). Deployments that only
 * stored the account root still need that library path before URLs are built.
 */
export const normalizeImageKitUrlEndpoint = (value: string | undefined): string => {
  const trimmed = value?.trim().replace(/\/+$/, '') ?? '';

  if (!trimmed) return '';

  try {
    const endpoint = new URL(trimmed);
    const segments = endpoint.pathname.split('/').filter(Boolean);

    if (segments.length === 1) {
      endpoint.pathname = `/${segments[0]}${IMAGEKIT_LIBRARY_ROOT}`;
      return endpoint.toString().replace(/\/+$/, '');
    }

    return trimmed;
  } catch {
    return trimmed;
  }
};

/**
 * ImageKit's upload response builds `url` from the account's root endpoint,
 * dropping the URL-endpoint path. Join the normalized endpoint with the stored
 * `filePath` instead, so the URL we persist resolves to the uploaded object.
 */
export const buildImageKitAssetUrl = (
  urlEndpoint: string,
  filePath: string | null | undefined
): string | null => {
  const endpoint = urlEndpoint.trim().replace(/\/+$/, '');
  const assetPath = filePath?.trim().replace(/^\/+/, '');

  if (!endpoint || !assetPath) {
    return null;
  }

  return `${endpoint}/${assetPath}`;
};
/**
 * The ImageKit destination folder per asset type.
 *
 * Exported because `media/media.utils.ts` used to carry a second, identical copy
 * (removed 2026-10-10) — nothing kept the two in step, and only the fact that both
 * were exhaustive `Record<MediaAssetType, string>`s made a divergence a compile
 * error rather than a silent one-folder-vs-another bug.
 */
export const MEDIA_FOLDER_BY_TYPE: Record<MediaAssetType, string> = {
  product: '/helix/products',
  combo: '/helix/combos',
  campaign: '/helix/campaigns',
  'brand-logo': '/helix/brand-logos',
  article: '/helix/articles',
  'hero-slide': '/helix/hero-slides',
  'home-promise': '/helix/home-promise',
  'category-banner': '/helix/category-banners',
  'category-image': '/helix/category-images',
  // Review images are temporarily disabled.
  // review: '/helix/reviews',
};
const MEDIA_FILENAME_PREFIX_BY_TYPE: Record<MediaAssetType, string> = {
  product: 'helix-product',
  combo: 'helix-combo',
  campaign: 'helix-campaign',
  'brand-logo': 'helix-brand-logo',
  article: 'helix-article',
  'hero-slide': 'helix-hero-slide',
  'home-promise': 'helix-home-promise',
  'category-banner': 'helix-category-banner',
  'category-image': 'helix-category-image',
  // Review images are temporarily disabled.
  // review: 'helix-review',
};

/**
 * The ImageKit `checks` clause was removed here in P1.2a.
 *
 * P1.2 sent `checks: "'file.mime' IN [...] AND 'file.size' <= 8388608"` as a
 * provider-side second layer. The syntax matched ImageKit's documentation but was
 * never exercised against the live API, and the failure mode was severe: an
 * invalid clause makes ImageKit reject the upload, so **every** upload would
 * answer 400 `'ImageKit upload failed'`.
 *
 * The local guard (`middleware/upload-validator.middleware.ts`) is the tested
 * control — 65 harness checks plus negative controls, no network, no credentials
 * — so the unverified layer was not worth that blast radius.
 *
 * Re-adding it is tracked as a P1.6 chore: smoke-test the clause in dev with real
 * credentials first, then reintroduce it generated from
 * `MEDIA_IMAGE_MIME_ALLOWLIST` / `MAX_MEDIA_UPLOAD_SIZE_BYTES` rather than typed
 * out. Git history (commit before P1.2a) has the exact string.
 */

export class ImageKitService {
  private readonly client: ImageKit;
  private readonly useLocalUploads: boolean;

  readonly config: ImageKitConfig;

  constructor() {
    const urlEndpoint = normalizeImageKitUrlEndpoint(process.env.IMAGEKIT_URL_ENDPOINT);
    const publicKey = (process.env.IMAGEKIT_PUBLIC_KEY ?? '').trim();
    const privateKey = (process.env.IMAGEKIT_PRIVATE_KEY ?? '').trim();

    if (!urlEndpoint || !publicKey || !privateKey) {
      throw new Error('ImageKit environment variables are not configured');
    }

    this.config = {
      urlEndpoint,
      publicKey,
      privateKey,
    };

    this.client = new ImageKit({
      privateKey,
    });

    // Local development runs with placeholder ImageKit credentials (see the
    // comments in backend/.env). Without a fallback every upload would fail,
    // because there is no real ImageKit account behind those placeholders.
    // When the keys are real, production and staging keep using ImageKit.
    this.useLocalUploads =
      process.env.NODE_ENV !== 'production' &&
      (privateKey.startsWith('local-placeholder') ||
        publicKey.startsWith('local-placeholder') ||
        urlEndpoint.includes('your_endpoint_id'));
  }

  private static readonly LOCAL_UPLOAD_APP_ROOTS = ['frontend', 'admin'];

  private localUploadTargets(...segments: string[]): string[] {
    return ImageKitService.LOCAL_UPLOAD_APP_ROOTS.map((app) =>
      path.resolve(process.cwd(), '..', app, 'public', 'uploads', ...segments)
    );
  }

  private async saveLocalImage(
    file: UploadedImageFile,
    detectedMimeType: BrandLogoMimeType,
    assetType: MediaAssetType,
    fileNamePrefix: string
  ): Promise<MediaUploadResponseData> {
    const fileName = buildImageFileName(fileNamePrefix, file.originalname, detectedMimeType, assetType);
    const targets = this.localUploadTargets(assetType);

    await Promise.all(
      targets.map(async (dir) => {
        await mkdir(dir, { recursive: true });
        await writeFile(path.join(dir, fileName), file.buffer);
      })
    );

    return {
      provider: 'imagekit',
      assetType,
      fileId: `local:${assetType}/${fileName}`,
      url: `/uploads/${assetType}/${fileName}`,
      name: fileName,
      width: null,
      height: null,
      size: file.buffer.length,
      mimeType: detectedMimeType,
      fileType: 'image',
      thumbnailUrl: null,
    };
  }

  private async deleteLocalImage(fileId: string): Promise<void> {
    const relative = fileId.slice('local:'.length);
    const roots = ImageKitService.LOCAL_UPLOAD_APP_ROOTS.map((app) =>
      path.resolve(process.cwd(), '..', app, 'public', 'uploads')
    );

    await Promise.all(
      roots.map(async (root) => {
        try {
          await unlink(path.join(root, relative));
        } catch {
          // Already removed from one of the two public folders — fine.
        }
      })
    );
  }

  buildTestFileName(originalname: string, mimeType: BrandLogoMimeType): string {
    // Synthetic asset type. The dev-only test route has no `assetType` field of
    // its own, but a client may still send `assetType=brand-logo` as a multipart
    // part, so this path can carry an SVG; `extensionForAssetType` resolves the
    // extension for raster types identically either way.
    return buildImageFileName(DEFAULT_FILENAME_PREFIX, originalname, mimeType, 'product');
  }

  buildMediaFileName(assetType: MediaAssetType, originalname: string, mimeType: BrandLogoMimeType): string {
    return buildImageFileName(MEDIA_FILENAME_PREFIX_BY_TYPE[assetType], originalname, mimeType, assetType);
  }

  buildMediaFolder(assetType: MediaAssetType): string {
    return MEDIA_FOLDER_BY_TYPE[assetType];
  }

  private mapUploadResponse(
    uploaded: ImageKit.FileUploadResponse,
    assetType: MediaAssetType,
    mimeType: BrandLogoMimeType
  ): MediaUploadResponseData {
    return {
      provider: 'imagekit',
      assetType,
      fileId: uploaded.fileId ?? null,
      url: buildImageKitAssetUrl(this.config.urlEndpoint, uploaded.filePath) ?? uploaded.url ?? null,
      name: uploaded.name ?? null,
      width: typeof uploaded.width === 'number' ? uploaded.width : null,
      height: typeof uploaded.height === 'number' ? uploaded.height : null,
      size: typeof uploaded.size === 'number' ? uploaded.size : null,
      mimeType,
      fileType: uploaded.fileType ?? null,
      thumbnailUrl: uploaded.thumbnailUrl ?? null,
    };
  }

  private async uploadImageAsset(
    file: UploadedImageFile,
    detectedMimeType: BrandLogoMimeType,
    assetType: MediaAssetType,
    fileNamePrefix: string,
    folder: string
  ): Promise<MediaUploadResponseData> {
    const fileName = buildImageFileName(fileNamePrefix, file.originalname, detectedMimeType, assetType);
    const uploadable = await toFile(file.buffer, fileName, {
      type: detectedMimeType,
    });

    const uploaded = await this.client.files.upload({
      file: uploadable,
      fileName,
      folder,
      useUniqueFileName: false,
    });

    return this.mapUploadResponse(uploaded, assetType, detectedMimeType);
  }

  async uploadTestImage(
    file: UploadedImageFile,
    detectedMimeType: BrandLogoMimeType
  ): Promise<ImageKit.FileUploadResponse> {
    const fileName = this.buildTestFileName(file.originalname, detectedMimeType);
    const uploadable = await toFile(file.buffer, fileName, {
      type: detectedMimeType,
    });

    return this.client.files.upload({
      file: uploadable,
      fileName,
      folder: TEST_FOLDER,
      useUniqueFileName: false,
    });
  }

  async uploadMediaImage(
    file: UploadedImageFile,
    detectedMimeType: BrandLogoMimeType,
    assetType: MediaAssetType
  ): Promise<MediaUploadResponseData> {
    if (this.useLocalUploads) {
      return this.saveLocalImage(
        file,
        detectedMimeType,
        assetType,
        MEDIA_FILENAME_PREFIX_BY_TYPE[assetType]
      );
    }

    return this.uploadImageAsset(
      file,
      detectedMimeType,
      assetType,
      MEDIA_FILENAME_PREFIX_BY_TYPE[assetType],
      MEDIA_FOLDER_BY_TYPE[assetType]
    );
  }

  async deleteMediaImage(fileId: string): Promise<void> {
    if (this.useLocalUploads && fileId.startsWith('local:')) {
      await this.deleteLocalImage(fileId);
      return;
    }

    await this.client.files.delete(fileId);
  }
}
