import { create } from 'zustand';
import { Track } from '../types';

interface LibraryStore {
  tracks: Track[];
  history: Track[];
  isLoading: boolean;
  searchQuery: string;
  searchResults: Track[];

  setTracks: (tracks: Track[]) => void;
  addTrack: (track: Track) => void;
  removeTrack: (id: string) => void;
  setSearchQuery: (q: string) => void;
  setSearchResults: (results: Track[]) => void;
  addToHistory: (track: Track) => void;
  setIsLoading: (v: boolean) => void;
  clearHistory: () => void;
}

export const useLibraryStore = create<LibraryStore>((set) => ({
  tracks: [],
  history: [],
  isLoading: false,
  searchQuery: '',
  searchResults: [],

  setTracks: (tracks) => set({ tracks }),
  addTrack: (track) => set((s) => ({ tracks: [track, ...s.tracks.filter((t) => t.id !== track.id)] })),
  removeTrack: (id) => set((s) => ({ tracks: s.tracks.filter((t) => t.id !== id) })),
  setSearchQuery: (q) => set({ searchQuery: q }),
  setSearchResults: (results) => set({ searchResults: results }),
  addToHistory: (track) =>
    set((s) => ({
      history: [track, ...s.history.filter((t) => t.id !== track.id)].slice(0, 100),
    })),
  setIsLoading: (v) => set({ isLoading: v }),
  clearHistory: () => set({ history: [] }),
}));
