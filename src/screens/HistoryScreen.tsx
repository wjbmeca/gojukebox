import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useLibraryStore } from '../stores/libraryStore';
import { usePlayerStore } from '../stores/playerStore';
import { colors } from '../theme/colors';

export default function HistoryScreen() {
  const { history, clearHistory } = useLibraryStore();
  const { setCurrentTrack, setIsPlaying } = usePlayerStore();

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.clearBtn} onPress={clearHistory}>
        <Text style={styles.clearText}>Limpar histórico</Text>
      </TouchableOpacity>

      <FlashList
        data={history}
        estimatedItemSize={56}
        keyExtractor={(item, i) => `${item.id}-h${i}`}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.row}
            onPress={() => {
              setCurrentTrack(item);
              setIsPlaying(true);
            }}
          >
            <View style={styles.meta}>
              <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
              <Text style={styles.artist} numberOfLines={1}>{item.artist}</Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={styles.empty}>Nenhum histórico</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 16 },
  clearBtn: { alignSelf: 'flex-end', marginBottom: 12 },
  clearText: { color: colors.primary, fontSize: 13 },
  row: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  meta: {},
  title: { color: colors.text, fontSize: 14, fontWeight: '600' },
  artist: { color: colors.textSecondary, fontSize: 12 },
  empty: { color: colors.textMuted, textAlign: 'center', marginTop: 40 },
});
