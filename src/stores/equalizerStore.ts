import { create } from 'zustand';
import { DSP_PRESETS, FREQUENCY_BANDS } from '../utils/dspPresets';
import { DSPPreset } from '../types';

interface EqualizerStore {
  bands: number[];
  preamp: number;
  bassBoost: number;
  surround: number;
  volume: number;
  balance: number;
  stereo: boolean;
  currentPresetId: number;
  enabled: boolean;

  setBand: (index: number, gain: number) => void;
  setPreamp: (val: number) => void;
  setBassBoost: (val: number) => void;
  setSurround: (val: number) => void;
  setVolume: (val: number) => void;
  setBalance: (val: number) => void;
  setStereo: (val: boolean) => void;
  applyPreset: (presetId: number) => void;
  resetFlat: () => void;
  setEnabled: (val: boolean) => void;
  getCurrentPreset: () => DSPPreset | undefined;
}

const flat = new Array(FREQUENCY_BANDS.length).fill(0);

export const useEqualizerStore = create<EqualizerStore>((set, get) => ({
  bands: [...flat],
  preamp: 0,
  bassBoost: 0,
  surround: 0,
  volume: 0.8,
  balance: 0,
  stereo: true,
  currentPresetId: 1,
  enabled: true,

  setBand: (index, gain) =>
    set((s) => {
      const bands = [...s.bands];
      bands[index] = Math.max(-12, Math.min(12, gain));
      return { bands, currentPresetId: 0 };
    }),

  setPreamp: (val) => set({ preamp: Math.max(-12, Math.min(12, val)) }),
  setBassBoost: (val) => set({ bassBoost: Math.max(0, Math.min(100, val)) }),
  setSurround: (val) => set({ surround: Math.max(0, Math.min(100, val)) }),
  setVolume: (val) => set({ volume: Math.max(0, Math.min(1, val)) }),
  setBalance: (val) => set({ balance: Math.max(-1, Math.min(1, val)) }),
  setStereo: (val) => set({ stereo: val }),
  setEnabled: (val) => set({ enabled: val }),

  applyPreset: (presetId) => {
    const preset = DSP_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    set({
      bands: [...preset.gains],
      currentPresetId: presetId,
    });
  },

  resetFlat: () => set({ bands: [...flat], currentPresetId: 1 }),

  getCurrentPreset: () => {
    const { currentPresetId } = get();
    return DSP_PRESETS.find((p) => p.id === currentPresetId);
  },
}));
