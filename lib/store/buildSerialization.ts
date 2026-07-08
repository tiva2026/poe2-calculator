import LZString from 'lz-string';
import type { DefenseInput } from '../calculator/defense';
import { getDefaultDefenseInput } from '../calculator/defense';
import type { DPSInput } from '../calculator/dps';
import { getDefaultDPSInput } from '../calculator/dps';

export interface SerializedGemSocket {
  skillId: string | null;
  supportIds: (string | null)[];
  level: number;
  quality: number;
}

export interface SerializedGearSlot {
  slot: string;
  itemName: string;
  mods: string[];
}

export interface SerializedBuild {
  buildName: string;
  characterClass: string;
  level: number;
  allocatedPassives: string[];
  gemSockets: SerializedGemSocket[];
  gearSlots: Record<string, SerializedGearSlot>;
  dpsInput: DPSInput;
  defenseInput: DefenseInput;
}

export const GEAR_SLOT_NAMES = [
  'MainHand',
  'OffHand',
  'Helmet',
  'Body',
  'Gloves',
  'Boots',
  'Amulet',
  'Ring1',
  'Ring2',
  'Belt',
  'Flask1',
] as const;

const SUPPORT_SOCKET_COUNT = 5;
const GEM_SOCKET_COUNT = 6;

export function createDefaultGemSockets(): SerializedGemSocket[] {
  return Array.from({ length: GEM_SOCKET_COUNT }, () => ({
    skillId: null,
    supportIds: Array.from({ length: SUPPORT_SOCKET_COUNT }, () => null),
    level: 1,
    quality: 0,
  }));
}

export function createDefaultGearSlots(): Record<string, SerializedGearSlot> {
  return Object.fromEntries(
    GEAR_SLOT_NAMES.map((slot) => [slot, { slot, itemName: '', mods: [] }])
  );
}

export function encodeBuildState(build: SerializedBuild): string {
  return encodeURIComponent(LZString.compressToEncodedURIComponent(JSON.stringify(build)));
}

export function decodeBuildCode(code: string): Partial<SerializedBuild> | null {
  const normalizedCode = decodeURIComponent(code.trim());
  const decompressed = LZString.decompressFromEncodedURIComponent(normalizedCode);
  if (!decompressed) return null;

  try {
    const parsed: unknown = JSON.parse(decompressed);
    return isRecord(parsed) ? sanitizeImportedBuild(parsed) : null;
  } catch {
    return null;
  }
}

export function sanitizeImportedBuild(value: unknown): Partial<SerializedBuild> {
  if (!isRecord(value)) return {};

  return {
    ...(typeof value.buildName === 'string' ? { buildName: value.buildName } : {}),
    ...(typeof value.characterClass === 'string' ? { characterClass: value.characterClass } : {}),
    ...(typeof value.level === 'number' ? { level: clamp(Math.trunc(value.level), 1, 100) } : {}),
    ...(Array.isArray(value.allocatedPassives)
      ? { allocatedPassives: value.allocatedPassives.filter(isString) }
      : {}),
    ...(Array.isArray(value.gemSockets) ? { gemSockets: sanitizeGemSockets(value.gemSockets) } : {}),
    ...(isRecord(value.gearSlots) ? { gearSlots: sanitizeGearSlots(value.gearSlots) } : {}),
    ...(isRecord(value.dpsInput) ? { dpsInput: sanitizeNumberMap(getDefaultDPSInput(), value.dpsInput) } : {}),
    ...(isRecord(value.defenseInput)
      ? { defenseInput: sanitizeNumberMap(getDefaultDefenseInput(), value.defenseInput) }
      : {}),
  };
}

function sanitizeGemSockets(sockets: unknown[]): SerializedGemSocket[] {
  const defaults = createDefaultGemSockets();

  return defaults.map((fallback, index) => {
    const socket = sockets[index];
    if (!isRecord(socket)) return fallback;

    return {
      skillId: typeof socket.skillId === 'string' ? socket.skillId : null,
      supportIds: sanitizeSupportIds(socket.supportIds),
      level: typeof socket.level === 'number' ? clamp(Math.trunc(socket.level), 1, 20) : fallback.level,
      quality: typeof socket.quality === 'number' ? clamp(Math.trunc(socket.quality), 0, 20) : fallback.quality,
    };
  });
}

function sanitizeSupportIds(value: unknown): (string | null)[] {
  const raw = Array.isArray(value) ? value : [];
  return Array.from({ length: SUPPORT_SOCKET_COUNT }, (_, index) => {
    const supportId = raw[index];
    return typeof supportId === 'string' ? supportId : null;
  });
}

function sanitizeGearSlots(value: Record<string, unknown>): Record<string, SerializedGearSlot> {
  const defaults = createDefaultGearSlots();

  return Object.fromEntries(
    Object.entries(defaults).map(([slot, fallback]) => {
      const gear = value[slot];
      if (!isRecord(gear)) return [slot, fallback];

      return [
        slot,
        {
          slot,
          itemName: typeof gear.itemName === 'string' ? gear.itemName : '',
          mods: Array.isArray(gear.mods) ? gear.mods.filter(isString) : [],
        },
      ];
    })
  );
}

function sanitizeNumberMap<T extends object>(defaults: T, value: Record<string, unknown>): T {
  return Object.fromEntries(
    Object.entries(defaults as Record<string, unknown>).map(([key, fallback]) => {
      const candidate = value[key];

      if (Array.isArray(fallback)) {
        return [key, Array.isArray(candidate) ? candidate.filter(isFiniteNumber) : fallback];
      }

      return [key, isFiniteNumber(candidate) ? candidate : fallback];
    })
  ) as T;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
