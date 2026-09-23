import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { usePlayerStore } from '../stores/playerStore';
import { colors } from '../theme/colors';

export default function QueueScreen() {
  const { queue, clearQueue, shuffleQueue, removeFromQueue, setCurrentTrack } = usePlayerStore();

  return (
    <View style={styles.container}>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.btn} onPress={shuffleQueue}>
          <Text style={styles.btnText}>Embaralhar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.btn, styles.danger]} onPress={clearQueue}>
          <Text style={styles.btnText}>Limpar</Text>
        </TouchableOpacity>
      </View>

      <FlashList
        data={queue}
        estimatedItemSize={56}
        keyExtractor={(item, i) => `${item.id}-${i}`}
        renderItem={({ item, index }) => (
          <TouchableOpacity
            style={styles.row}
            onPress={() => setCurrentTrack(item)}
            onLongPress={() => removeFromQueue(item.id)}
          >
            <Text style={styles.index}>{index + 1}</Text>
            <View style={styles.meta}>
              <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
              <Text style={styles.artist} numberOfLines={1}>{item.artist}</Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>Fila vazia</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 16 },
  actions: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  btn: {
    backgroundColor: colors.surfaceCard,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  danger: { borderColor: colors.primary },
  btnText: { color: colors.chrome, fontWeight: '600' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  index: { color: colors.textMuted, width: 28, fontSize: 14 },
  meta: { flex: 1 },
  title: { color: colors.text, fontSize: 14, fontWeight: '600' },
  artist: { color: colors.textSecondary, fontSize: 12 },
  empty: { color: colors.textMuted, textAlign: 'center', marginTop: 40 },
});
