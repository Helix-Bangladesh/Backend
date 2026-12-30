import { repairLegacyHomePromiseBarImageUrl as repair } from '../src/home-promise-bar/home-promise-bar.service';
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

if (failed) process.exitCode = 1;
else console.log('All home promise bar checks passed.');
