import {
  normalizeHomePromiseBarPayload,
  repairLegacyHomePromiseBarImageUrl as repair,
} from '../src/home-promise-bar/home-promise-bar.service';
import { normalizeImageKitUrlEndpoint as normalize } from '../src/imagekit/imagekit.service';

const endpoint = 'https://ik.imagekit.io/ce1winhi0/helix/';
const legacy = 'https://ik.imagekit.io/ce1winhi0/helix/home-promise/strip.webp';
const canonical = 'https://ik.imagekit.io/ce1winhi0/helix/helix/home-promise/strip.webp';

const cases: Array<[string, string, string]> = [
  ['repairs the URL omitted by the old upload builder', repair(legacy, endpoint), canonical],
  ['leaves an already repaired URL unchanged', repair(canonical, endpoint), canonical],
  ['leaves site-relative paths unchanged', repair('/uploads/strip.webp', endpoint), '/uploads/strip.webp'],
  ['leaves other hosts unchanged', repair('https://example.com/strip.webp', endpoint), 'https://example.com/strip.webp'],
  ['leaves an empty URL unchanged', repair('', endpoint), ''],
  ['repairs when the deployment only configured the account root', repair(legacy, normalize('https://ik.imagekit.io/ce1winhi0/')), canonical],
  ['normalizing an endpoint that already has the library path is a no-op', normalize(endpoint), 'https://ik.imagekit.io/ce1winhi0/helix'],
];

let failed = false;
for (const [label, actual, expected] of cases) {
  const passed = actual === expected;
  failed ||= !passed;
  console.log(`${passed ? 'OK  ' : 'FAIL'} ${label}${passed ? '' : ` — got ${actual}`}`);
}

const previousEndpoint = process.env.IMAGEKIT_URL_ENDPOINT;
process.env.IMAGEKIT_URL_ENDPOINT = endpoint;
try {
  const both = normalizeHomePromiseBarPayload({
    enabled: true,
    imageUrl: legacy,
    mobileImageUrl: legacy,
    altText: 'Offers and promises',
  });
  const checks: Array<[string, boolean]> = [
    ['desktop and mobile legacy URLs are both repaired', both.imageUrl === canonical && both.mobileImageUrl === canonical],
    ['alt text is still trimmed', both.altText === 'Offers and promises'],
  ];

  const desktopOnly = normalizeHomePromiseBarPayload({ enabled: true, imageUrl: canonical });
  checks.push(['a missing mobile image is stored empty so the desktop artwork is reused', desktopOnly.mobileImageUrl === '']);

  let missingDesktopRejected = false;
  try {
    normalizeHomePromiseBarPayload({ enabled: true, imageUrl: '', mobileImageUrl: canonical });
  } catch (error) {
    missingDesktopRejected = (error as { code?: string }).code === 'missing_home_promise_image';
  }
  checks.push(['enabling still requires a desktop image even when a mobile image is set', missingDesktopRejected]);

  let unsafeMobileRejected = false;
  try {
    normalizeHomePromiseBarPayload({ enabled: false, imageUrl: '', mobileImageUrl: 'javascript:alert(1)' });
  } catch (error) {
    unsafeMobileRejected = (error as { statusCode?: number }).statusCode === 400;
  }
  checks.push(['an unsafe mobile image URL is rejected', unsafeMobileRejected]);

  for (const [label, passed] of checks) {
    failed ||= !passed;
    console.log(`${passed ? 'OK  ' : 'FAIL'} ${label}`);
  }
} finally {
  if (previousEndpoint === undefined) delete process.env.IMAGEKIT_URL_ENDPOINT;
  else process.env.IMAGEKIT_URL_ENDPOINT = previousEndpoint;
}

if (failed) process.exitCode = 1;
else console.log('All home promise bar checks passed.');
