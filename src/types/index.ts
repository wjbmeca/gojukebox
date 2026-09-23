export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  uri: string;
  coverUri?: string;
  source: 'local' | 'youtube' | 'soundcloud' | 'bandcamp';
  quality?: string;
  addedAt: number;
}

export interface QueueItem extends Track {
  queueId: string;
}

export type RepeatMode = 0 | 1 | 2;

export interface DSPPreset {
  id: number;
  name: string;
  gains: number[];
  description?: string;
}

export interface EqualizerBand {
  frequency: number;
  gain: number;
}

export interface PlayerState {
  currentTrack: Track | null;
  isPlaying: boolean;
  position: number;
  duration: number;
  volume: number;
  isBuffering: boolean;
}

export interface LibraryState {
  tracks: Track[];
  isLoading: boolean;
  searchQuery: string;
}

export interface CobaltResponse {
  status: string;
  url?: string;
  filename?: string;
  error?: string;
}
