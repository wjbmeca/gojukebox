import { create } from 'zustand';
import { Track, RepeatMode, PlayerState } from '../types';

interface PlayerStore extends PlayerState {
  queue: Track[];
  repeatMode: RepeatMode;
  shuffle: boolean;
  currentIndex: number;

  setCurrentTrack: (track: Track | null) => void;
  setIsPlaying: (playing: boolean) => void;
  setPosition: (pos: number) => void;
  setDuration: (dur: number) => void;
  setVolume: (vol: number) => void;
  setIsBuffering: (buf: boolean) => void;

  addToQueue: (track: Track) => void;
  removeFromQueue: (id: string) => void;
  clearQueue: () => void;
  setQueue: (tracks: Track[]) => void;
  nextTrack: () => Track | null;
  prevTrack: () => Track | null;

  toggleRepeat: () => void;
  toggleShuffle: () => void;
  shuffleQueue: () => void;
}

export const usePlayerStore = create<PlayerStore>((set, get) => ({
  currentTrack: null,
  isPlaying: false,
  position: 0,
  duration: 0,
  volume: 0.8,
  isBuffering: false,
  queue: [],
  repeatMode: 0,
  shuffle: false,
  currentIndex: -1,

  setCurrentTrack: (track) => set({ currentTrack: track }),
  setIsPlaying: (playing) => set({ isPlaying: playing }),
  setPosition: (pos) => set({ position: pos }),
  setDuration: (dur) => set({ duration: dur }),
  setVolume: (vol) => set({ volume: Math.max(0, Math.min(1, vol)) }),
  setIsBuffering: (buf) => set({ isBuffering: buf }),

  addToQueue: (track) => set((s) => ({ queue: [...s.queue, track] })),
  removeFromQueue: (id) => set((s) => ({ queue: s.queue.filter((t) => t.id !== id) })),
  clearQueue: () => set({ queue: [], currentIndex: -1 }),
  setQueue: (tracks) => set({ queue: tracks, currentIndex: tracks.length > 0 ? 0 : -1 }),

  nextTrack: () => {
    const { queue, currentIndex, repeatMode, shuffle } = get();
    if (queue.length === 0) return null;

    let nextIdx = currentIndex + 1;
    if (nextIdx >= queue.length) {
      if (repeatMode === 2) nextIdx = 0;
      else return null;
    }
    if (repeatMode === 1) nextIdx = currentIndex;

    set({ currentIndex: nextIdx, currentTrack: queue[nextIdx] });
    return queue[nextIdx];
  },

  prevTrack: () => {
    const { queue, currentIndex } = get();
    if (queue.length === 0) return null;
    const prevIdx = currentIndex <= 0 ? queue.length - 1 : currentIndex - 1;
    set({ currentIndex: prevIdx, currentTrack: queue[prevIdx] });
    return queue[prevIdx];
  },

  toggleRepeat: () => set((s) => ({ repeatMode: ((s.repeatMode + 1) % 3) as RepeatMode })),
  toggleShuffle: () => set((s) => ({ shuffle: !s.shuffle })),
  shuffleQueue: () => {
    const { queue } = get();
    const shuffled = [...queue].sort(() => Math.random() - 0.5);
    set({ queue: shuffled, shuffle: true });
  },
}));
