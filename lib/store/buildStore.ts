import { create } from 'zustand';
import { DPSInput, getDefaultDPSInput } from '../calculator/dps';
import { DefenseInput, getDefaultDefenseInput } from '../calculator/defense';
import {
  createDefaultGearSlots,
  createDefaultGemSockets,
  encodeBuildState,
  sanitizeImportedBuild,
} from './buildSerialization';

export interface GemSocket {
  skillId: string | null;
  supportIds: (string | null)[];
  level: number;
  quality: number;
}

export interface GearSlot {
  slot: string;
  itemName: string;
  mods: string[];
}

export interface BuildState {
  buildName: string;
  characterClass: string;
  level: number;
  allocatedPassives: string[];
  gemSockets: GemSocket[];
  gearSlots: Record<string, GearSlot>;
  dpsInput: DPSInput;
  defenseInput: DefenseInput;
  activeTab: string;
  
  // Actions
  setBuildName: (name: string) => void;
  setCharacterClass: (cls: string) => void;
  setLevel: (level: number) => void;
  togglePassive: (nodeId: string) => void;
  updateGemSocket: (index: number, gem: Partial<GemSocket>) => void;
  updateGearSlot: (slot: string, gear: Partial<GearSlot>) => void;
  updateDPSInput: (input: Partial<DPSInput>) => void;
  updateDefenseInput: (input: Partial<DefenseInput>) => void;
  setActiveTab: (tab: string) => void;
  resetBuild: () => void;
  loadBuild: (state: Partial<BuildState>) => void;
  serializeBuild: () => string;
}

const getInitialBuildState = () => ({
  buildName: 'My Build',
  characterClass: 'Warrior',
  level: 1,
  allocatedPassives: [],
  gemSockets: createDefaultGemSockets(),
  gearSlots: createDefaultGearSlots(),
  dpsInput: getDefaultDPSInput(),
  defenseInput: getDefaultDefenseInput(),
  activeTab: 'dps',
});

export const useBuildStore = create<BuildState>((set, get) => ({
  ...getInitialBuildState(),

  setBuildName: (name) => set({ buildName: name }),
  setCharacterClass: (cls) => set({ characterClass: cls }),
  setLevel: (level) => set({ level: Math.max(1, Math.min(100, level)) }),
  
  togglePassive: (nodeId) => set((state) => {
    const allocated = state.allocatedPassives;
    if (allocated.includes(nodeId)) {
      return { allocatedPassives: allocated.filter(id => id !== nodeId) };
    } else {
      return { allocatedPassives: [...allocated, nodeId] };
    }
  }),

  updateGemSocket: (index, gem) => set((state) => {
    const sockets = [...state.gemSockets];
    sockets[index] = { ...sockets[index], ...gem };
    return { gemSockets: sockets };
  }),

  updateGearSlot: (slot, gear) => set((state) => ({
    gearSlots: {
      ...state.gearSlots,
      [slot]: { ...state.gearSlots[slot], ...gear },
    }
  })),

  updateDPSInput: (input) => set((state) => ({
    dpsInput: { ...state.dpsInput, ...input }
  })),

  updateDefenseInput: (input) => set((state) => ({
    defenseInput: { ...state.defenseInput, ...input }
  })),

  setActiveTab: (tab) => set({ activeTab: tab }),

  resetBuild: () => set(getInitialBuildState()),

  loadBuild: (state) => set((current) => ({ ...current, ...sanitizeImportedBuild(state) })),

  serializeBuild: () => {
    const state = get();
    const data = {
      buildName: state.buildName,
      characterClass: state.characterClass,
      level: state.level,
      allocatedPassives: state.allocatedPassives,
      gemSockets: state.gemSockets,
      gearSlots: state.gearSlots,
      dpsInput: state.dpsInput,
      defenseInput: state.defenseInput,
    };
    return encodeBuildState(data);
  },
}));
