import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const catalogPath = path.join(root, 'lib/data/generated/poe2-builds.json');
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://poe2calculator.com';
const maxCatalogAgeMs = Number(process.env.POE_DATA_MAX_AGE_MS ?? 7 * 24 * 60 * 60 * 1000);

type Catalog = {
  generatedAt?: string;
  league?: {
    name?: string;
    totalCharacters?: number;
  };
  builds?: Array<{
    id?: string;
    name?: string;
    poe2dbLink?: string;
    author?: string;
    observedSkillUsage?: {
      count?: number;
      percentage?: number;
    };
    sources?: {
      poeNinjaSearch?: string;
      officialForum?: string;
    };
  }>;
  sourceStatus?: {
    poe2dbSkillCount?: number;
    poeNinjaClassCount?: number;
    poeNinjaSkillUsageCount?: number;
    officialForumGuideCount?: number;
    warnings?: string[];
  };
};

const errors: string[] = [];

function assert(condition: boolean, message: string) {
  if (!condition) errors.push(message);
}

async function main() {
  try {
    const url = new URL(siteUrl);
    assert(url.protocol === 'https:', 'NEXT_PUBLIC_SITE_URL must use https for production.');
    assert(!url.hostname.includes('localhost'), 'NEXT_PUBLIC_SITE_URL must not point at localhost.');
  } catch {
    errors.push('NEXT_PUBLIC_SITE_URL must be a valid absolute URL.');
  }

  assert(existsSync(catalogPath), 'Missing lib/data/generated/poe2-builds.json. Run npm run sync:poe-data -- --force.');

  if (existsSync(catalogPath)) {
    const catalog = JSON.parse(await readFile(catalogPath, 'utf8')) as Catalog;
    const generatedAt = catalog.generatedAt ? new Date(catalog.generatedAt) : null;
    const age = generatedAt ? Date.now() - generatedAt.getTime() : Number.POSITIVE_INFINITY;

    assert(Boolean(generatedAt) && Number.isFinite(generatedAt?.getTime()), 'Generated catalog has an invalid generatedAt timestamp.');
    assert(age <= maxCatalogAgeMs, `Generated catalog is stale. Run npm run sync:poe-data -- --force. Age: ${Math.round(age / 36e5)}h.`);
    assert((catalog.builds?.length ?? 0) >= 10, 'Generated catalog should contain at least 10 build archetypes.');
    assert((catalog.sourceStatus?.poe2dbSkillCount ?? 0) >= 100, 'poe2db sync count is unexpectedly low.');
    assert((catalog.sourceStatus?.poeNinjaClassCount ?? 0) >= 5, 'poe.ninja class sync count is unexpectedly low.');
    assert((catalog.sourceStatus?.poeNinjaSkillUsageCount ?? 0) >= 10, 'poe.ninja skill usage aggregation is unexpectedly low.');
    assert((catalog.sourceStatus?.officialForumGuideCount ?? 0) >= 1, 'Official forum build guide sync is unexpectedly low.');
    assert((catalog.league?.totalCharacters ?? 0) >= 1000, 'poe.ninja indexed character count is unexpectedly low.');
    assert(catalog.builds?.every((build) => build.id && build.name && build.poe2dbLink?.startsWith('https://poe2db.tw/us/')) ?? false, 'Every generated build must include id, name, and poe2dbLink.');
    assert(catalog.builds?.some((build) => (build.observedSkillUsage?.count ?? 0) > 0 && build.sources?.poeNinjaSearch?.includes('/search?overview=')) ?? false, 'At least one generated build must include real poe.ninja skill usage from the search endpoint.');
  }

  if (errors.length > 0) {
    console.error('Production verification failed:');
    for (const error of errors) console.error(`- ${error}`);
    process.exitCode = 1;
  } else {
    console.log('Production verification passed.');
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
