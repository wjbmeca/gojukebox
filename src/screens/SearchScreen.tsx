import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { searchYouTube, downloadWithCobalt } from '../utils/cobalt';
import { useLibraryStore } from '../stores/libraryStore';
import { usePlayerStore } from '../stores/playerStore';
import { colors } from '../theme/colors';
import { Track } from '../types';
import * as FileSystem from 'expo-file-system';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState<string | null>(null);

  const { addTrack } = useLibraryStore();
  const { setCurrentTrack, setIsPlaying } = usePlayerStore();

  async function handleSearch() {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const items = await searchYouTube(query.trim());
      setResults(items);
    } catch {
      Alert.alert('Erro', 'Falha na busca');
    } finally {
      setLoading(false);
    }
  }

  async function handleDownload(track: Track) {
    setDownloading(track.id);
    try {
      const result = await downloadWithCobalt(track.uri, { audioOnly: true });
      if (result.status !== 'success' || !result.url) {
        Alert.alert('Erro', result.error || 'Download falhou');
        return;
      }

      const filename = result.filename || `${track.title}.mp3`;
      const dest = `${FileSystem.documentDirectory}${filename}`;

      const download = FileSystem.createDownloadResumable(result.url, dest);
      const file = await download.downloadAsync();

      if (file?.uri) {
        const localTrack: Track = {
          ...track,
          id: `local-${Date.now()}`,
          uri: file.uri,
          source: 'local',
          addedAt: Date.now(),
        };
        addTrack(localTrack);
        Alert.alert('Sucesso', 'Música baixada e adicionada à biblioteca');
      }
    } catch (e: any) {
      Alert.alert('Erro', e.message || 'Falha no download');
    } finally {
      setDownloading(null);
    }
  }

  function handlePlay(track: Track) {
    setCurrentTrack(track);
    setIsPlaying(true);
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <TextInput
          style={styles.input}
          placeholder="Buscar música..."
          placeholderTextColor={colors.textMuted}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
        <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
          <Text style={styles.searchBtnText}>Buscar</Text>
        </TouchableOpacity>
      </View>

      {loading && <ActivityIndicator color={colors.primary} style={{ marginTop: 20 }} />}

      <FlashList
        data={results}
        estimatedItemSize={72}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.meta}>
              <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
              <Text style={styles.artist} numberOfLines={1}>{item.artist}</Text>
            </View>
            <View style={styles.actions}>
              <TouchableOpacity style={styles.actionBtn} onPress={() => handlePlay(item)}>
                <Text style={styles.actionText}>▶</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, styles.downloadBtn]}
                onPress={() => handleDownload(item)}
                disabled={downloading === item.id}
              >
                {downloading === item.id ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <Text style={styles.actionText}>↓</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>Digite e busque músicas</Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 16 },
  searchRow: { flexDirection: 'row', marginBottom: 16 },
  input: {
    flex: 1,
    backgroundColor: colors.surfaceCard,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 8,
  },
  searchBtn: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  searchBtnText: { color: colors.text, fontWeight: '700' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  meta: { flex: 1 },
  title: { color: colors.text, fontSize: 15, fontWeight: '600' },
  artist: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  actions: { flexDirection: 'row', gap: 8 },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  downloadBtn: { borderWidth: 1, borderColor: colors.primary },
  actionText: { color: colors.chrome, fontSize: 16 },
  empty: { alignItems: 'center', marginTop: 40 },
  emptyText: { color: colors.textMuted },
});
