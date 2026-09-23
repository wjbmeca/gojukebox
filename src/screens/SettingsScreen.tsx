import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch } from 'react-native';
import { useEqualizerStore } from '../stores/equalizerStore';
import { usePlayerStore } from '../stores/playerStore';
import { colors } from '../theme/colors';

export default function SettingsScreen() {
  const { enabled, setEnabled, volume, setVolume } = useEqualizerStore();
  const { volume: playerVol, setVolume: setPlayerVol } = usePlayerStore();

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={styles.label}>Equalizador ativo</Text>
        <Switch
          value={enabled}
          onValueChange={setEnabled}
          trackColor={{ false: colors.border, true: colors.chameleon }}
          thumbColor={colors.chrome}
        />
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Volume do player</Text>
        <Text style={styles.value}>{Math.round(playerVol * 100)}%</Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Versão</Text>
        <Text style={styles.value}>GoJukebox 1.0.0</Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Stack</Text>
        <Text style={styles.value}>Expo + Rust/WASM</Text>
      </View>

      <TouchableOpacity style={styles.infoBox}>
        <Text style={styles.infoTitle}>Sobre o download</Text>
        <Text style={styles.infoText}>
          Os downloads são feitos via Cobalt. Use apenas conteúdo que você tem direito de baixar.
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 16 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  label: { color: colors.text, fontSize: 15 },
  value: { color: colors.textSecondary, fontSize: 14 },
  infoBox: {
    marginTop: 24,
    backgroundColor: colors.surfaceCard,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoTitle: { color: colors.titanium, fontWeight: '700', marginBottom: 6 },
  infoText: { color: colors.textMuted, fontSize: 13, lineHeight: 18 },
});
