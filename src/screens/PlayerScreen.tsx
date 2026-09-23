import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Image,
} from 'react-native';
import { Audio } from 'expo-av';
import { usePlayerStore } from '../stores/playerStore';
import { useEqualizerStore } from '../stores/equalizerStore';
import { useLibraryStore } from '../stores/libraryStore';
import { colors } from '../theme/colors';
import SpectrumVisualizer from '../components/SpectrumVisualizer';

const { width } = Dimensions.get('window');

export default function PlayerScreen() {
  const {
    currentTrack,
    isPlaying,
    position,
    duration,
    volume,
    setIsPlaying,
    setPosition,
    setDuration,
    nextTrack,
    prevTrack,
    toggleRepeat,
    toggleShuffle,
    repeatMode,
    shuffle,
  } = usePlayerStore();

  const { volume: eqVolume } = useEqualizerStore();
  const { addToHistory } = useLibraryStore();
  const soundRef = useRef<Audio.Sound | null>(null);

  useEffect(() => {
    return () => {
      soundRef.current?.unloadAsync();
    };
  }, []);

  useEffect(() => {
    if (currentTrack) {
      loadAndPlay(currentTrack.uri);
      addToHistory(currentTrack);
    }
  }, [currentTrack?.id]);

  async function loadAndPlay(uri: string) {
    try {
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
      }
      const { sound } = await Audio.Sound.createAsync(
        { uri },
        { shouldPlay: true, volume: volume * eqVolume },
        onPlaybackStatusUpdate
      );
      soundRef.current = sound;
      setIsPlaying(true);
    } catch (e) {
      console.warn('Playback error', e);
    }
  }

  function onPlaybackStatusUpdate(status: any) {
    if (!status.isLoaded) return;
    setPosition(status.positionMillis / 1000);
    setDuration(status.durationMillis ? status.durationMillis / 1000 : 0);
    if (status.didJustFinish) {
      const next = nextTrack();
      if (!next) setIsPlaying(false);
    }
  }

  async function togglePlay() {
    if (!soundRef.current) return;
    if (isPlaying) {
      await soundRef.current.pauseAsync();
      setIsPlaying(false);
    } else {
      await soundRef.current.playAsync();
      setIsPlaying(true);
    }
  }

  function formatTime(sec: number) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  const progress = duration > 0 ? position / duration : 0;

  return (
    <View style={styles.container}>
      <View style={styles.artContainer}>
        {currentTrack?.coverUri ? (
          <Image source={{ uri: currentTrack.coverUri }} style={styles.art} />
        ) : (
          <View style={[styles.art, styles.artPlaceholder]}>
            <Text style={styles.artPlaceholderText}>♫</Text>
          </View>
        )}
      </View>

      <SpectrumVisualizer height={80} />

      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>
          {currentTrack?.title || 'Nenhuma faixa'}
        </Text>
        <Text style={styles.artist} numberOfLines={1}>
          {currentTrack?.artist || '—'}
        </Text>
        <Text style={styles.album} numberOfLines={1}>
          {currentTrack?.album || ''}
        </Text>
      </View>

      <View style={styles.progressRow}>
        <Text style={styles.time}>{formatTime(position)}</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>
        <Text style={styles.time}>{formatTime(duration)}</Text>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity onPress={toggleShuffle}>
          <Text style={[styles.ctrlIcon, shuffle && styles.active]}>{'⇄'}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={prevTrack}>
          <Text style={styles.ctrlIcon}>⏮</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.playBtn} onPress={togglePlay}>
          <Text style={styles.playIcon}>{isPlaying ? '⏸' : '▶'}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={nextTrack}>
          <Text style={styles.ctrlIcon}>⏭</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={toggleRepeat}>
          <Text style={[styles.ctrlIcon, repeatMode > 0 && styles.active]}>
            {repeatMode === 1 ? '🔂' : '🔁'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  artContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  art: {
    width: width * 0.7,
    height: width * 0.7,
    borderRadius: 12,
  },
  artPlaceholder: {
    backgroundColor: colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  artPlaceholderText: {
    fontSize: 64,
    color: colors.chromeDim,
  },
  info: {
    alignItems: 'center',
    marginVertical: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  artist: {
    fontSize: 15,
    color: colors.textSecondary,
    marginTop: 4,
  },
  album: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
  },
  time: {
    fontSize: 12,
    color: colors.textMuted,
    width: 40,
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
    marginHorizontal: 8,
  },
  progressFill: {
    height: 4,
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginTop: 16,
  },
  ctrlIcon: {
    fontSize: 24,
    color: colors.chrome,
  },
  active: {
    color: colors.primary,
  },
  playBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: {
    fontSize: 28,
    color: colors.text,
  },
});
