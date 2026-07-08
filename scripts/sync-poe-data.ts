import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import type {
  DamageType,
  DefenseType,
  Poe2DbSkillGem,
  PoeNinjaClassStatistic,
  PoeNinjaLeagueBuild,
  PoeNinjaSearchUsage,
  PoeNinjaSnapshotVersion,
  OfficialForumBuildGuide,
  SyncedBuildCatalog,
  SyncedBuildEntry,
} from '../lib/data/sync/types';

const ROOT = process.cwd();
const CACHE_DIR = path.join(ROOT, 'lib/data/cache');
const GENERATED_DIR = path.join(ROOT, 'lib/data/generated');

const POE2DB_SKILLS_URL = 'https://poe2db.tw/us/Skill_Gems';
const POE_NINJA_INDEX_URL = 'https://poe.ninja/poe2/api/data/index-state';
const POE_NINJA_BUILD_INDEX_URL = 'https://poe.ninja/poe2/api/data/build-index-state';
const POE_NINJA_BUILDS_URL = 'https://poe.ninja/poe2/builds';
const POE_FORUM_BUILDS_URL = 'https://www.pathofexile.com/forum/view-forum/2216';
const DEFAULT_LEAGUE_URL = process.env.POE2_LEAGUE_URL ?? 'runesofaldur';
const CACHE_TTL_MS = Number(process.env.POE_DATA_CACHE_TTL_MS ?? 6 * 60 * 60 * 1000);

type CacheEnvelope<T> = {
  fetchedAt: string;
  sourceUrl: string;
  data: T;
};

type PoeNinjaIndexState = {
  snapshotVersions?: PoeNinjaSnapshotVersion[];
};

type PoeNinjaBuildIndexState = {
  leagueBuilds?: PoeNinjaLeagueBuild[];
};

type BinaryCacheEnvelope = {
  fetchedAt: string;
  sourceUrl: string;
  dataBase64: string;
};

type DecodedPoeNinjaSearch = {
  total: number;
  classUsage: PoeNinjaSearchUsage[];
  skillUsage: PoeNinjaSearchUsage[];
};

type ProtoReader = {
  buffer: Uint8Array;
  position: number;
  end: number;
};

const CLASS_PROFILES: Record<string, {
  preferredTags: string[];
  defenseType: DefenseType;
  extraTags: string[];
}> = {
  'Martial Artist': { preferredTags: ['Melee', 'Attack'], defenseType: 'Evasion', extraTags: ['Melee'] },
  'Spirit Walker': { preferredTags: ['Persistent', 'Buff', 'Spirit', 'Minion'], defenseType: 'Hybrid', extraTags: ['Spirit'] },
  'Gemling Legionnaire': { preferredTags: ['Projectile', 'Attack', 'Ammunition'], defenseType: 'Life', extraTags: ['Projectile'] },
  Deadeye: { preferredTags: ['Projectile', 'Attack', 'Bow'], defenseType: 'Evasion', extraTags: ['Projectile'] },
  Oracle: { preferredTags: ['Spell', 'Lightning', 'Cold'], defenseType: 'ES', extraTags: ['Spell'] },
  Stormweaver: { preferredTags: ['Spell', 'Lightning', 'Cold'], defenseType: 'ES', extraTags: ['Spell'] },
  'Blood Mage': { preferredTags: ['Spell', 'Physical', 'Chaos'], defenseType: 'Life', extraTags: ['Spell'] },
  Infernalist: { preferredTags: ['Fire', 'Minion', 'Spell'], defenseType: 'ES', extraTags: ['Fire'] },
  'Disciple of Varashta': { preferredTags: ['Chaos', 'Poison', 'Projectile'], defenseType: 'Evasion', extraTags: ['Chaos'] },
  Titan: { preferredTags: ['Melee', 'Slam', 'Physical'], defenseType: 'Life', extraTags: ['Tank'] },
  Lich: { preferredTags: ['Minion', 'Chaos', 'Spell'], defenseType: 'ES', extraTags: ['Minion'] },
  Witchhunter: { preferredTags: ['Crossbow', 'Ammunition', 'Projectile'], defenseType: 'Evasion', extraTags: ['Projectile'] },
  Chronomancer: { preferredTags: ['Spell', 'Cold', 'Lightning'], defenseType: 'ES', extraTags: ['Spell'] },
};

async function main() {
  const force = process.argv.includes('--force');
  await mkdir(CACHE_DIR, { recursive: true });
  await mkdir(GENERATED_DIR, { recursive: true });

  const warnings: string[] = [];
  const [skills, indexState, buildIndexState] = await Promise.all([
    readThroughCache<string>('poe2db-skill-gems.html', POE2DB_SKILLS_URL, force, (body) => body),
    readThroughCache<PoeNinjaIndexState>('poe-ninja-index-state.json', POE_NINJA_INDEX_URL, force, JSON.parse),
    readThroughCache<PoeNinjaBuildIndexState>('poe-ninja-build-index-state.json', POE_NINJA_BUILD_INDEX_URL, force, JSON.parse),
  ]);

  const skillGems = parsePoe2DbSkillGems(skills.data);
  if (skillGems.length < 100) {
    warnings.push(`poe2db skill parser returned only ${skillGems.length} skills; expected 100+`);
  }

  const league = buildIndexState.data.leagueBuilds?.find((item) => item.leagueUrl === DEFAULT_LEAGUE_URL)
    ?? buildIndexState.data.leagueBuilds?.[0];
  if (!league) {
    throw new Error('poe.ninja build index did not contain any leagueBuilds entries');
  }

  const snapshot = indexState.data.snapshotVersions?.find((item) => item.url === league.leagueUrl);
  if (!snapshot) {
    warnings.push(`poe.ninja index-state did not include a snapshot for ${league.leagueUrl}`);
  }

  const poeNinjaSearchUrl = snapshot
    ? `https://poe.ninja/poe2/api/builds/${snapshot.version}/search?overview=${snapshot.snapshotName}`
    : undefined;
  const [searchData, forumGuides] = await Promise.all([
    snapshot
      ? fetchAndDecodePoeNinjaSearch(snapshot, force).catch((err) => {
        warnings.push(`poe.ninja search decode failed: ${err instanceof Error ? err.message : String(err)}`);
        return undefined;
      })
      : Promise.resolve(undefined),
    fetchOfficialForumBuildGuides(force).catch((err) => {
      warnings.push(`official forum build guide sync failed: ${err instanceof Error ? err.message : String(err)}`);
      return [] as OfficialForumBuildGuide[];
    }),
  ]);

  const sourceRankedSkillUsage = matchPoeNinjaSkillsToPoe2Db(searchData?.skillUsage ?? [], skillGems);
  if (snapshot && sourceRankedSkillUsage.length < 10) {
    warnings.push(`poe.ninja search skill aggregation returned only ${sourceRankedSkillUsage.length} poe2db-matched skills`);
  }
  const skillClassUsage = snapshot
    ? await fetchSkillClassUsage(snapshot, sourceRankedSkillUsage.slice(0, 36).map((item) => item.skill.name), force).catch((err) => {
      warnings.push(`poe.ninja per-skill class aggregation failed: ${err instanceof Error ? err.message : String(err)}`);
      return new Map<string, PoeNinjaSearchUsage[]>();
    })
    : new Map<string, PoeNinjaSearchUsage[]>();

  const builds = generateBuildsFromSources(skillGems, league, snapshot, sourceRankedSkillUsage, skillClassUsage, forumGuides, poeNinjaSearchUrl);
  const catalog: SyncedBuildCatalog = {
    generatedAt: new Date().toISOString(),
    sourceVersion: 1,
    league: {
      name: league.leagueName,
      url: league.leagueUrl,
      totalCharacters: league.total,
      snapshotVersion: snapshot?.version,
    },
    builds,
    sourceStatus: {
      poe2dbSkillCount: skillGems.length,
      poeNinjaClassCount: searchData?.classUsage.length || league.statistics.length,
      poeNinjaSkillUsageCount: sourceRankedSkillUsage.length,
      officialForumGuideCount: forumGuides.length,
      warnings,
    },
  };

  await writeJson(path.join(GENERATED_DIR, 'poe2-builds.json'), catalog);
  await writeJson(path.join(CACHE_DIR, 'poe2db-skill-gems.json'), {
    fetchedAt: skills.fetchedAt,
    sourceUrl: POE2DB_SKILLS_URL,
    count: skillGems.length,
    skills: skillGems,
  });

  console.log(`Synced ${builds.length} build archetypes from ${skillGems.length} poe2db skills, ${sourceRankedSkillUsage.length} poe.ninja skill usage rows, and ${forumGuides.length} official forum guides.`);
  console.log(`League: ${league.leagueName} (${league.total.toLocaleString()} characters), snapshot: ${snapshot?.version ?? 'unknown'}`);
  if (warnings.length > 0) {
    console.warn(`Warnings: ${warnings.join('; ')}`);
  }
}

async function readThroughCache<T>(
  fileName: string,
  sourceUrl: string,
  force: boolean,
  parse: (body: string) => T
): Promise<CacheEnvelope<T>> {
  const cachePath = path.join(CACHE_DIR, fileName);
  if (!force && existsSync(cachePath)) {
    const cached = JSON.parse(await readFile(cachePath, 'utf8')) as CacheEnvelope<T>;
    const age = Date.now() - new Date(cached.fetchedAt).getTime();
    if (age < CACHE_TTL_MS) return cached;
  }

  try {
    const res = await fetch(sourceUrl, {
      headers: {
        'User-Agent': 'poe2-calculator-data-sync/1.0 (+local cache; contact: fan-made tool)',
        Accept: sourceUrl.endsWith('.json') ? 'application/json,text/plain,*/*' : 'text/html,application/json,*/*',
      },
    });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    const body = await res.text();
    const envelope = {
      fetchedAt: new Date().toISOString(),
      sourceUrl,
      data: parse(body),
    };
    await writeJson(cachePath, envelope);
    return envelope;
  } catch (err) {
    if (existsSync(cachePath)) {
      console.warn(`[sync-poe-data] ${sourceUrl} failed, using stale cache: ${err instanceof Error ? err.message : String(err)}`);
      return JSON.parse(await readFile(cachePath, 'utf8')) as CacheEnvelope<T>;
    }
    throw err;
  }
}

async function readThroughBinaryCache(
  fileName: string,
  sourceUrl: string,
  force: boolean
): Promise<CacheEnvelope<Uint8Array>> {
  const cachePath = path.join(CACHE_DIR, fileName);
  if (!force && existsSync(cachePath)) {
    const cached = JSON.parse(await readFile(cachePath, 'utf8')) as BinaryCacheEnvelope;
    const age = Date.now() - new Date(cached.fetchedAt).getTime();
    if (age < CACHE_TTL_MS) {
      return {
        fetchedAt: cached.fetchedAt,
        sourceUrl: cached.sourceUrl,
        data: Uint8Array.from(Buffer.from(cached.dataBase64, 'base64')),
      };
    }
  }

  try {
    const res = await fetch(sourceUrl, {
      headers: {
        'User-Agent': 'poe2-calculator-data-sync/1.0 (+local cache; contact: fan-made tool)',
        Accept: 'application/x-protobuf,application/octet-stream,*/*',
      },
    });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    const data = new Uint8Array(await res.arrayBuffer());
    const envelope: BinaryCacheEnvelope = {
      fetchedAt: new Date().toISOString(),
      sourceUrl,
      dataBase64: Buffer.from(data).toString('base64'),
    };
    await writeJson(cachePath, envelope);
    return { fetchedAt: envelope.fetchedAt, sourceUrl, data };
  } catch (err) {
    if (existsSync(cachePath)) {
      console.warn(`[sync-poe-data] ${sourceUrl} failed, using stale binary cache: ${err instanceof Error ? err.message : String(err)}`);
      const cached = JSON.parse(await readFile(cachePath, 'utf8')) as BinaryCacheEnvelope;
      return {
        fetchedAt: cached.fetchedAt,
        sourceUrl: cached.sourceUrl,
        data: Uint8Array.from(Buffer.from(cached.dataBase64, 'base64')),
      };
    }
    throw err;
  }
}

function parsePoe2DbSkillGems(html: string): Poe2DbSkillGem[] {
  const rows = html.match(/<tr data-filters="[^"]+"[\s\S]*?(?=<tr data-filters=|<\/tbody><\/table>)/g) ?? [];
  const seen = new Set<string>();
  const skills: Poe2DbSkillGem[] = [];

  for (const row of rows) {
    const linkMatch = row.match(/<td><a[^>]+href="\/us\/([^"]+)"[^>]*>[\s\S]*?<\/a><td><a[^>]+href="\/us\/[^"]+"[^>]*>([^<]+)<\/a>\s*\((\d+)\)/);
    if (!linkMatch) continue;

    const [, slug, encodedName, tierText] = linkMatch;
    const name = decodeHtml(encodedName).trim();
    if (!name || seen.has(name)) continue;

    const tagBlock = row.match(/<div class="gem_tags small">([\s\S]*?)<\/div>/)?.[1] ?? '';
    const tags = Array.from(tagBlock.matchAll(/>([^<>]+)<\/a>/g))
      .map((match) => decodeHtml(match[1]).trim())
      .filter(Boolean);

    seen.add(name);
    skills.push({
      name,
      slug,
      url: `https://poe2db.tw/us/${slug}`,
      tier: Number(tierText),
      tags,
      source: 'poe2db',
    });
  }

  return skills;
}

async function fetchAndDecodePoeNinjaSearch(snapshot: PoeNinjaSnapshotVersion, force: boolean): Promise<DecodedPoeNinjaSearch> {
  const searchUrl = `https://poe.ninja/poe2/api/builds/${snapshot.version}/search?overview=${snapshot.snapshotName}`;
  const search = await readThroughBinaryCache(
    `poe-ninja-build-search-${snapshot.version}-${snapshot.snapshotName}.bin.json`,
    searchUrl,
    force
  );
  const result = decodePoeNinjaSearchResult(search.data);
  const dictionaryById = new Map<string, string[]>();

  await Promise.all(result.dictionaryRefs.map(async (ref) => {
    const dictionary = await readThroughBinaryCache(
      `poe-ninja-dictionary-${ref.id}-${ref.hash}.bin.json`,
      `https://poe.ninja/poe2/api/builds/dictionary/${ref.hash}`,
      force
    );
    dictionaryById.set(ref.id, decodePoeNinjaDictionary(dictionary.data).values);
  }));

  return {
    total: result.total,
    classUsage: dimensionToUsage(result.dimensions.find((dimension) => dimension.id === 'class'), dictionaryById, result.total, 'class'),
    skillUsage: [
      ...dimensionToUsage(result.dimensions.find((dimension) => dimension.id === 'skills'), dictionaryById, result.total, 'skills'),
      ...dimensionToUsage(result.dimensions.find((dimension) => dimension.id === 'allskills'), dictionaryById, result.total, 'allskills'),
    ],
  };
}

async function fetchSkillClassUsage(
  snapshot: PoeNinjaSnapshotVersion,
  skillNames: string[],
  force: boolean
): Promise<Map<string, PoeNinjaSearchUsage[]>> {
  const entries = await Promise.all(skillNames.map(async (skillName) => {
    const querySkill = encodeURIComponent(skillName).replaceAll('%20', '+');
    const searchUrl = `https://poe.ninja/poe2/api/builds/${snapshot.version}/search?overview=${snapshot.snapshotName}&skills=${querySkill}`;
    const search = await readThroughBinaryCache(
      `poe-ninja-build-search-${snapshot.version}-${snapshot.snapshotName}-skill-${slugify(skillName)}.bin.json`,
      searchUrl,
      force
    );
    const result = decodePoeNinjaSearchResult(search.data);
    const classRef = result.dictionaryRefs.find((ref) => ref.id === 'class');
    if (!classRef) return [skillName, [] as PoeNinjaSearchUsage[]] as const;

    const dictionary = await readThroughBinaryCache(
      `poe-ninja-dictionary-${classRef.id}-${classRef.hash}.bin.json`,
      `https://poe.ninja/poe2/api/builds/dictionary/${classRef.hash}`,
      force
    );
    const dictionaryById = new Map([[classRef.id, decodePoeNinjaDictionary(dictionary.data).values]]);
    const classUsage = dimensionToUsage(
      result.dimensions.find((dimension) => dimension.id === 'class'),
      dictionaryById,
      result.total,
      'class'
    );
    return [skillName, classUsage] as const;
  }));

  return new Map(entries);
}

async function fetchOfficialForumBuildGuides(force: boolean): Promise<OfficialForumBuildGuide[]> {
  const pages = await Promise.all([1, 2, 3].map((page) => {
    const url = page === 1 ? POE_FORUM_BUILDS_URL : `${POE_FORUM_BUILDS_URL}/page/${page}`;
    return readThroughCache<string>(`poe-official-forum-builds-page-${page}.html`, url, force, (body) => body);
  }));

  const guides = pages.flatMap((page) => parseOfficialForumBuildGuides(page.data));
  const unique = new Map<string, OfficialForumBuildGuide>();
  for (const guide of guides) unique.set(guide.url, guide);
  return Array.from(unique.values())
    .filter((guide) => /\b(build|guide|0\.5|runes|starter|endgame)\b/i.test(guide.title))
    .sort((a, b) => b.views - a.views || b.replies - a.replies)
    .slice(0, 80);
}

function parseOfficialForumBuildGuides(html: string): OfficialForumBuildGuide[] {
  const rows = html.match(/<tr(?: class="even")?>[\s\S]*?<\/tr>/g) ?? [];
  return rows.flatMap((row) => {
    const titleMatch = row.match(/<div class="title">\s*<a href="([^"]+)">\s*([\s\S]*?)\s*<\/a>/);
    if (!titleMatch) return [];

    const [, pathName, rawTitle] = titleMatch;
    const title = decodeHtml(stripTags(rawTitle)).replace(/\s+/g, ' ').trim();
    if (!title) return [];

    const author = row.match(/post_by_account[^>]*>\s*<a[^>]*>([^<]+)<\/a>/)?.[1];
    const postedAt = row.match(/<span class="post_date">,\s*([^<]+)<\/span>/)?.[1]?.trim();
    const replies = Number((row.match(/<strong>Replies:<\/strong>&nbsp;<span>([\d,]+)<\/span>/)?.[1] ?? '0').replace(/,/g, ''));
    const views = Number((row.match(/Views:&nbsp;<span>([\d,]+)<\/span>/)?.[1] ?? '0').replace(/,/g, ''));

    return [{
      title,
      url: `https://www.pathofexile.com${pathName}`,
      author: author ? decodeHtml(author) : undefined,
      postedAt,
      replies,
      views,
      matchedSkills: [],
      matchedClasses: [],
    }];
  });
}

function matchPoeNinjaSkillsToPoe2Db(
  usage: PoeNinjaSearchUsage[],
  skills: Poe2DbSkillGem[]
): Array<{ skill: Poe2DbSkillGem; usage: PoeNinjaSearchUsage }> {
  const byName = new Map(skills.map((skill) => [normalizeName(skill.name), skill]));
  const merged = new Map<string, PoeNinjaSearchUsage>();

  for (const item of usage) {
    const skill = byName.get(normalizeName(item.name));
    if (!skill) continue;
    if (!isBuildDefiningSkill(skill)) continue;

    const previous = merged.get(skill.name);
    if (!previous || item.count > previous.count) {
      merged.set(skill.name, item);
    }
  }

  return Array.from(merged.entries())
    .map(([name, item]) => ({ skill: byName.get(normalizeName(name))!, usage: item }))
    .sort((a, b) => b.usage.count - a.usage.count || a.skill.name.localeCompare(b.skill.name));
}

function isBuildDefiningSkill(skill: Poe2DbSkillGem): boolean {
  const tags = new Set(skill.tags.map((tag) => tag.toLowerCase()));
  const hasActiveTag = tags.has('attack') || tags.has('spell') || tags.has('minion');
  if (!hasActiveTag) return false;

  const isAlwaysOnUtility = tags.has('persistent') && (
    tags.has('buff') ||
    tags.has('aura') ||
    tags.has('herald') ||
    tags.has('trigger') ||
    tags.has('meta')
  );
  if (isAlwaysOnUtility && !tags.has('minion')) return false;

  if (['aura', 'curse', 'herald', 'mark'].some((tag) => tags.has(tag))) return false;
  if (tags.has('buff') && !tags.has('attack') && !tags.has('minion') && !tags.has('projectile')) return false;
  if (tags.has('meta') && !tags.has('melee') && !tags.has('projectile')) return false;

  const supportNamePattern = /\b(i|ii|iii|iv|v)\b$/i;
  return !supportNamePattern.test(skill.name);
}

function decodePoeNinjaSearchResult(data: Uint8Array): {
  total: number;
  dimensions: Array<{ id: string; dictionaryId: string; counts: Array<{ key: number; count: number }> }>;
  dictionaryRefs: Array<{ id: string; hash: string }>;
} {
  const reader = createProtoReader(data);
  let result: Uint8Array | undefined;

  while (reader.position < reader.end) {
    const { fieldNumber, wireType } = readProtoTag(reader);
    if (fieldNumber === 1 && wireType === 2) {
      result = readProtoBytes(reader);
    } else {
      skipProtoField(reader, wireType);
    }
  }

  if (!result) throw new Error('Search result wrapper did not contain field 1');

  const resultReader = createProtoReader(result);
  const dimensions: Array<{ id: string; dictionaryId: string; counts: Array<{ key: number; count: number }> }> = [];
  const dictionaryRefs: Array<{ id: string; hash: string }> = [];
  let total = 0;

  while (resultReader.position < resultReader.end) {
    const { fieldNumber, wireType } = readProtoTag(resultReader);
    if (fieldNumber === 1 && wireType === 0) {
      total = readProtoVarint(resultReader);
    } else if (fieldNumber === 2 && wireType === 2) {
      dimensions.push(decodeSearchDimension(readProtoBytes(resultReader)));
    } else if (fieldNumber === 6 && wireType === 2) {
      dictionaryRefs.push(decodeDictionaryRef(readProtoBytes(resultReader)));
    } else {
      skipProtoField(resultReader, wireType);
    }
  }

  return { total, dimensions, dictionaryRefs };
}

function decodeSearchDimension(data: Uint8Array): { id: string; dictionaryId: string; counts: Array<{ key: number; count: number }> } {
  const reader = createProtoReader(data);
  const counts: Array<{ key: number; count: number }> = [];
  let id = '';
  let dictionaryId = '';

  while (reader.position < reader.end) {
    const { fieldNumber, wireType } = readProtoTag(reader);
    if (fieldNumber === 1 && wireType === 2) {
      id = readProtoString(reader);
    } else if (fieldNumber === 2 && wireType === 2) {
      dictionaryId = readProtoString(reader);
    } else if (fieldNumber === 3 && wireType === 2) {
      counts.push(decodeDimensionCount(readProtoBytes(reader)));
    } else {
      skipProtoField(reader, wireType);
    }
  }

  return { id, dictionaryId, counts };
}

function decodeDimensionCount(data: Uint8Array): { key: number; count: number } {
  const reader = createProtoReader(data);
  let key = 0;
  let count = 0;

  while (reader.position < reader.end) {
    const { fieldNumber, wireType } = readProtoTag(reader);
    if (fieldNumber === 1 && wireType === 0) {
      key = readProtoVarint(reader);
    } else if (fieldNumber === 2 && wireType === 0) {
      count = readProtoVarint(reader);
    } else {
      skipProtoField(reader, wireType);
    }
  }

  return { key, count };
}

function decodeDictionaryRef(data: Uint8Array): { id: string; hash: string } {
  const reader = createProtoReader(data);
  let id = '';
  let hash = '';

  while (reader.position < reader.end) {
    const { fieldNumber, wireType } = readProtoTag(reader);
    if (fieldNumber === 1 && wireType === 2) {
      id = readProtoString(reader);
    } else if (fieldNumber === 2 && wireType === 2) {
      hash = readProtoString(reader);
    } else {
      skipProtoField(reader, wireType);
    }
  }

  return { id, hash };
}

function decodePoeNinjaDictionary(data: Uint8Array): { id: string; values: string[] } {
  const reader = createProtoReader(data);
  const values: string[] = [];
  let id = '';

  while (reader.position < reader.end) {
    const { fieldNumber, wireType } = readProtoTag(reader);
    if (fieldNumber === 1 && wireType === 2) {
      id = readProtoString(reader);
    } else if (fieldNumber === 2 && wireType === 2) {
      values.push(readProtoString(reader));
    } else {
      skipProtoField(reader, wireType);
    }
  }

  return { id, values };
}

function dimensionToUsage(
  dimension: { id: string; dictionaryId: string; counts: Array<{ key: number; count: number }> } | undefined,
  dictionaryById: Map<string, string[]>,
  total: number,
  sourceDimension: PoeNinjaSearchUsage['sourceDimension']
): PoeNinjaSearchUsage[] {
  if (!dimension) return [];
  const values = dictionaryById.get(dimension.dictionaryId) ?? [];
  return dimension.counts
    .map((item) => ({
      name: values[item.key] ?? values[item.key - 1] ?? '',
      count: item.count,
      percentage: total > 0 ? (item.count / total) * 100 : 0,
      sourceDimension,
    }))
    .filter((item) => item.name && item.count > 0)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

function createProtoReader(buffer: Uint8Array): ProtoReader {
  return { buffer, position: 0, end: buffer.length };
}

function readProtoTag(reader: ProtoReader): { fieldNumber: number; wireType: number } {
  const tag = readProtoVarint(reader);
  return { fieldNumber: Math.floor(tag / 8), wireType: tag % 8 };
}

function readProtoVarint(reader: ProtoReader): number {
  let result = 0;
  let shift = 0;

  while (reader.position < reader.end) {
    const byte = reader.buffer[reader.position++];
    result += (byte & 0x7f) * (2 ** shift);
    if ((byte & 0x80) === 0) return result;
    shift += 7;
  }

  throw new Error('Unexpected end of protobuf varint');
}

function readProtoBytes(reader: ProtoReader): Uint8Array {
  const length = readProtoVarint(reader);
  const start = reader.position;
  const end = start + length;
  if (end > reader.end) throw new Error('Unexpected end of protobuf bytes field');
  reader.position = end;
  return reader.buffer.subarray(start, end);
}

function readProtoString(reader: ProtoReader): string {
  return Buffer.from(readProtoBytes(reader)).toString('utf8');
}

function skipProtoField(reader: ProtoReader, wireType: number) {
  if (wireType === 0) {
    readProtoVarint(reader);
  } else if (wireType === 1) {
    reader.position += 8;
  } else if (wireType === 2) {
    readProtoBytes(reader);
  } else if (wireType === 5) {
    reader.position += 4;
  } else {
    throw new Error(`Unsupported protobuf wire type ${wireType}`);
  }

  if (reader.position > reader.end) throw new Error('Skipped beyond protobuf buffer');
}

function generateBuildsFromSources(
  skills: Poe2DbSkillGem[],
  league: PoeNinjaLeagueBuild,
  snapshot: PoeNinjaSnapshotVersion | undefined,
  observedSkills: Array<{ skill: Poe2DbSkillGem; usage: PoeNinjaSearchUsage }>,
  skillClassUsage: Map<string, PoeNinjaSearchUsage[]>,
  forumGuides: OfficialForumBuildGuide[],
  poeNinjaSearchUrl?: string
): SyncedBuildEntry[] {
  const usedSkills = new Set<string>();
  const topStats = league.statistics.slice(0, 18);
  const rankedSkills = observedSkills.length > 0
    ? observedSkills.slice(0, 36)
    : [];

  if (rankedSkills.length > 0) {
    return rankedSkills.map(({ skill, usage }, index) => {
      const stat = pickClassForSkill(skill, topStats, index, skillClassUsage.get(skill.name));
      usedSkills.add(skill.name);
      const guide = pickForumGuide(skill, stat.class, forumGuides);
      return toBuildEntry(skill, stat, league, snapshot, index % 3, usage, guide, poeNinjaSearchUrl);
    });
  }

  return topStats.flatMap((stat) => {
    const perClass: SyncedBuildEntry[] = [];
    for (let variant = 0; variant < 3; variant += 1) {
      const skill = pickSkillForClass(stat, skills, usedSkills);
      usedSkills.add(skill.name);
      const guide = pickForumGuide(skill, stat.class, forumGuides);
      perClass.push(toBuildEntry(skill, stat, league, snapshot, variant, undefined, guide, poeNinjaSearchUrl));
    }
    return perClass;
  });
}

function pickClassForSkill(
  skill: Poe2DbSkillGem,
  stats: PoeNinjaClassStatistic[],
  index: number,
  observedClassUsage?: PoeNinjaSearchUsage[]
): PoeNinjaClassStatistic {
  const observedClass = observedClassUsage?.find((item) => stats.some((stat) => stat.class === item.name));
  if (observedClass) {
    return {
      class: observedClass.name,
      percentage: observedClass.percentage,
      trend: stats.find((stat) => stat.class === observedClass.name)?.trend ?? 0,
    };
  }

  const ranked = stats
    .map((stat) => {
      const profile = CLASS_PROFILES[stat.class] ?? { preferredTags: ['Attack', 'Spell'], defenseType: 'Hybrid' as const, extraTags: [] };
      return {
        stat,
        score: scoreSkill(skill, profile.preferredTags) + stat.percentage / 5,
      };
    })
    .sort((a, b) => b.score - a.score || b.stat.percentage - a.stat.percentage);

  return ranked[0]?.stat ?? stats[index % Math.max(1, stats.length)];
}

function pickForumGuide(
  skill: Poe2DbSkillGem,
  className: string,
  forumGuides: OfficialForumBuildGuide[]
): OfficialForumBuildGuide | undefined {
  const normalizedSkill = normalizeName(skill.name);
  const normalizedClass = normalizeName(className);
  const guide = forumGuides.find((item) => {
    const title = normalizeName(item.title);
    return title.includes(normalizedSkill) || title.includes(normalizedClass);
  });

  if (!guide) return undefined;
  return {
    ...guide,
    matchedSkills: normalizeName(guide.title).includes(normalizedSkill) ? [skill.name] : [],
    matchedClasses: normalizeName(guide.title).includes(normalizedClass) ? [className] : [],
  };
}

function pickSkillForClass(
  stat: PoeNinjaClassStatistic,
  skills: Poe2DbSkillGem[],
  usedSkills: Set<string>
): Poe2DbSkillGem {
  const profile = CLASS_PROFILES[stat.class] ?? {
    preferredTags: ['Attack', 'Spell'],
    defenseType: 'Hybrid' as const,
    extraTags: [],
  };

  const candidates = skills
    .filter((skill) => !usedSkills.has(skill.name))
    .map((skill) => ({
      skill,
      score: scoreSkill(skill, profile.preferredTags),
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.skill.tier - b.skill.tier || a.skill.name.localeCompare(b.skill.name));

  return candidates[0]?.skill ?? skills.find((skill) => !usedSkills.has(skill.name)) ?? skills[0];
}

function scoreSkill(skill: Poe2DbSkillGem, preferredTags: string[]): number {
  const tagSet = new Set(skill.tags.map((tag) => tag.toLowerCase()));
  const tagScore = preferredTags.reduce((score, tag) => score + (tagSet.has(tag.toLowerCase()) ? 10 : 0), 0);
  const tierScore = Math.max(0, 14 - skill.tier);
  return tagScore + tierScore;
}

function toBuildEntry(
  skill: Poe2DbSkillGem,
  stat: PoeNinjaClassStatistic,
  league: PoeNinjaLeagueBuild,
  snapshot: PoeNinjaSnapshotVersion | undefined,
  variant: number,
  observedUsage?: PoeNinjaSearchUsage,
  communityGuide?: OfficialForumBuildGuide,
  poeNinjaSearchUrl?: string
): SyncedBuildEntry {
  const profile = CLASS_PROFILES[stat.class] ?? { preferredTags: [], defenseType: 'Hybrid' as DefenseType, extraTags: [] };
  const damageType = inferDamageType(skill.tags);
  const defenseType = inferBuildDefenseType(skill, profile.defenseType);
  const tags = Array.from(new Set([damageType, ...skill.tags, ...profile.extraTags])).slice(0, 8);
  const sampleCount = observedUsage?.count ?? Math.round((league.total * stat.percentage / 100) / (variant + 1));
  const difficulty = inferDifficulty(skill, stat.percentage);
  const usageSummary = observedUsage
    ? `${observedUsage.percentage.toFixed(2)}% skill usage across ${observedUsage.count.toLocaleString()} indexed characters`
    : `${stat.percentage.toFixed(2)}% class usage`;

  return {
    id: `${slugify(stat.class)}-${skill.slug.toLowerCase()}`,
    name: `${skill.name} ${stat.class}`,
    class: stat.class,
    version: snapshot?.passiveTree ?? 'PoE2 current',
    season: league.leagueName,
    difficulty,
    tags,
    gameStage: ['Campaign', 'Mapping', 'Endgame'],
    damageType,
    defenseType,
    dpsEstimate: observedUsage ? `${observedUsage.percentage.toFixed(1)}% skill usage` : `${stat.percentage.toFixed(1)}% class usage`,
    likes: sampleCount,
    author: 'poe.ninja + poe2db sync',
    lastUpdated: new Date().toISOString().slice(0, 10),
    whyThisBuild: `${skill.name} is a poe2db-listed skill gem tagged ${skill.tags.slice(0, 5).join(', ')}. poe.ninja ${league.leagueName} search currently reports ${usageSummary}; ${stat.class} is selected from the poe.ninja class dimension after filtering for this skill. This is source-ranked observed data, not a hand-written build.`,
    coreSkills: [skill.name, ...suggestSupportSkills(skill)].slice(0, 5),
    keyNodes: [
      `poe.ninja class share for ${skill.name}: ${stat.percentage.toFixed(2)}%`,
      ...(observedUsage ? [`poe.ninja skill usage: ${observedUsage.percentage.toFixed(2)}%`] : []),
      `Indexed sample estimate: ${sampleCount.toLocaleString()} characters`,
      `poe2db gem tier: ${skill.tier}`,
      `${damageType} scaling cluster`,
    ],
    gearKeywords: suggestGearKeywords(damageType, defenseType, skill.tags),
    levelingPath: [
      `Start with ${skill.name} once available from gem tier ${skill.tier}.`,
      `Use poe2db tags (${skill.tags.slice(0, 4).join(', ')}) to choose compatible supports.`,
      `Prioritize ${damageType} damage, resistances, and ${defenseType} defense gear before maps.`,
      communityGuide
        ? `Cross-check the linked official forum guide for practical gearing and rotation notes.`
        : `Use poe.ninja trends as popularity context, not as a complete build guide.`,
    ],
    poe2dbLink: skill.url,
    observedSkillUsage: observedUsage ? {
      count: observedUsage.count,
      percentage: observedUsage.percentage,
    } : undefined,
    communityGuide,
    sources: {
      poe2db: skill.url,
      poeNinja: POE_NINJA_BUILDS_URL,
      poeNinjaSnapshot: snapshot ? `${POE_NINJA_BUILDS_URL}/${league.leagueUrl}` : undefined,
      poeNinjaSearch: poeNinjaSearchUrl,
      officialForum: communityGuide?.url,
    },
  };
}

function inferDamageType(tags: string[]): DamageType {
  const isPhysicalAttack = tags.includes('Physical') && (
    tags.includes('Attack') ||
    tags.includes('Melee') ||
    tags.includes('Slam') ||
    tags.includes('Projectile')
  );
  if (isPhysicalAttack) return 'Physical';
  if (tags.includes('Fire')) return 'Fire';
  if (tags.includes('Cold')) return 'Cold';
  if (tags.includes('Lightning')) return 'Lightning';
  if (tags.includes('Chaos') || tags.includes('Poison')) return 'Chaos';
  return 'Physical';
}

function inferDifficulty(skill: Poe2DbSkillGem, usagePercentage: number): 1 | 2 | 3 | 4 | 5 {
  if (skill.tags.includes('Minion') || skill.tags.includes('Persistent')) return 2;
  if (skill.tier <= 3 && usagePercentage >= 8) return 1;
  if (skill.tier <= 7) return 2;
  if (skill.tags.includes('Conditional') || skill.tags.includes('Meta')) return 4;
  return 3;
}

function inferBuildDefenseType(skill: Poe2DbSkillGem, defaultDefenseType: DefenseType): DefenseType {
  const tags = new Set(skill.tags);
  if (tags.has('Melee') && tags.has('Attack') && tags.has('Physical')) return 'Life';
  return defaultDefenseType;
}

function suggestSupportSkills(skill: Poe2DbSkillGem): string[] {
  if (skill.tags.includes('Melee')) return ['Martial Tempo Support', 'Brutality Support', 'Close Combat Support'];
  if (skill.tags.includes('Projectile')) return ['Pierce Support', 'Scattershot Support', 'Acceleration Support'];
  if (skill.tags.includes('Spell')) return ['Arcane Tempo Support', 'Controlled Destruction Support', 'Elemental Focus Support'];
  if (skill.tags.includes('Minion')) return ['Minion Damage Support', 'Meat Shield Support', 'Feeding Frenzy Support'];
  return ['Persistence Support', 'Inspiration Support'];
}

function suggestGearKeywords(damageType: DamageType, defenseType: DefenseType, tags: string[]): string[] {
  const damageKeyword = damageType === 'Physical' ? '% increased Physical Damage' : `% increased ${damageType} Damage`;
  const weaponKeyword = tags.includes('Spell') ? 'Spell Damage / Cast Speed' : 'Weapon DPS / Attack Speed';
  return [
    damageKeyword,
    weaponKeyword,
    `${defenseType} base gear`,
    'Elemental Resistances',
    'Movement Speed',
    '+ Level to relevant Skill Gems',
  ];
}

function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function normalizeName(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
}

function stripTags(value: string): string {
  return value.replace(/<[^>]+>/g, ' ');
}

function decodeHtml(value: string): string {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

async function writeJson(filePath: string, data: unknown) {
  await writeFile(filePath, `${JSON.stringify(data, null, 2)}\n`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
