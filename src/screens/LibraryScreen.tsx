import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useLibraryStore } from '../stores/libraryStore';
import { usePlayerStore } from '../stores/playerStore';
import { colors } from '../theme/colors';
import { Track } from '../types';

export default function LibraryScreen() {
  const { tracks } = useLibraryStore();
  const { setCurrentTrack, setQueue, setIsPlaying } = usePlayerStore();

  function playTrack(track: Track, index: number) {
    setQueue(tracks);
    setCurrentTrack(track);
    setIsPlaying(true);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.count}>{tracks.length} faixas</Text>
      <FlashList
        data={tracks}
        estimatedItemSize={64}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <TouchableOpacity style={styles.row} onPress={() => playTrack(item, index)}>
            <View style={styles.cover}>
              <Text style={styles.coverText}>♫</Text>
            </View>
            <View style={styles.meta}>
              <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
              <Text style={styles.artist} numberOfLines={1}>{item.artist}</Text>
            </View>
            <Text style={styles.source}>{item.source}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Biblioteca vazia</Text>
            <Text style={styles.emptyHint}>Use a busca para baixar músicas</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 16 },
  count: { color: colors.textMuted, fontSize: 13, marginBottom: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  cover: {
    width: 44,
    height: 44,
    borderRadius: 6,
    backgroundColor: colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  coverText: { color: colors.chromeDim, fontSize: 18 },
  meta: { flex: 1 },
  title: { color: colors.text, fontSize: 15, fontWeight: '600' },
  artist: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  source: { color: colors.titanium, fontSize: 11, textTransform: 'uppercase' },
  empty: { alignItems: 'center', marginTop: 60 },
  emptyText: { color: colors.textSecondary, fontSize: 16 },
  emptyHint: { color: colors.textMuted, fontSize: 13, marginTop: 6 },
});
