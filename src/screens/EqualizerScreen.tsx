import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useEqualizerStore } from '../stores/equalizerStore';
import { usePlayerStore } from '../stores/playerStore';
import { FREQUENCY_BANDS, DSP_PRESETS } from '../utils/dspPresets';
import { colors } from '../theme/colors';
import EqSlider from '../components/EqSlider';
import Knob from '../components/Knob';
import VuMeter from '../components/VuMeter';

export default function EqualizerScreen() {
  const {
    bands,
    preamp,
    bassBoost,
    surround,
    volume,
    balance,
    stereo,
    currentPresetId,
    enabled,
    setBand,
    setPreamp,
    setBassBoost,
    setSurround,
    setVolume,
    setBalance,
    setStereo,
    applyPreset,
    setEnabled,
  } = useEqualizerStore();

  const { isPlaying } = usePlayerStore();
  const [showPresets, setShowPresets] = useState(false);
  const [scrollEnabled, setScrollEnabled] = useState(true);
  const [leftLevel, setLeftLevel] = useState(0.15);
  const [rightLevel, setRightLevel] = useState(0.15);

  useEffect(() => {
    if (!isPlaying) {
      setLeftLevel(0.08);
      setRightLevel(0.08);
      return;
    }
    const id = setInterval(() => {
      const base = 0.25 + Math.random() * 0.55;
      setLeftLevel(base * (1 - balance * 0.4));
      setRightLevel(base * (1 + balance * 0.4));
    }, 120);
    return () => clearInterval(id);
  }, [isPlaying, balance]);

  const lockScroll = () => setScrollEnabled(false);
  const unlockScroll = () => setScrollEnabled(true);

  const currentPreset = DSP_PRESETS.find((p) => p.id === currentPresetId);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      scrollEnabled={scrollEnabled}
    >
      <View style={styles.faceplate}>
        <View style={styles.faceplateHeader}>
          <Text style={styles.brand}>GOJUKEBOX</Text>
          <TouchableOpacity
            style={[styles.powerBtn, enabled && styles.powerOn]}
            onPress={() => setEnabled(!enabled)}
          >
            <View style={[styles.powerLed, enabled && styles.powerLedOn]} />
            <Text style={styles.powerText}>POWER</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.metersRow}>
          <VuMeter
            label="LEFT"
            value={leftLevel}
            color={colors.neonBlue}
            glowColor={colors.neonBlueGlow}
          />
          <VuMeter
            label="RIGHT"
            value={rightLevel}
            color={colors.neonGreen}
            glowColor={colors.neonGreenGlow}
          />
        </View>

        <View style={styles.knobsRow}>
          <Knob
            label="BASS"
            value={bassBoost}
            onChange={setBassBoost}
            min={0}
            max={100}
            unit="%"
            size={78}
            onDragStart={lockScroll}
            onDragEnd={unlockScroll}
          />
          <Knob
            label="SURROUND"
            value={surround}
            onChange={setSurround}
            min={0}
            max={100}
            unit="%"
            size={78}
            onDragStart={lockScroll}
            onDragEnd={unlockScroll}
          />
          <Knob
            label="PREAMP"
            value={preamp}
            onChange={setPreamp}
            min={-12}
            max={12}
            unit="dB"
            size={78}
            onDragStart={lockScroll}
            onDragEnd={unlockScroll}
          />
          <Knob
            label="VOLUME"
            value={volume * 100}
            onChange={(v) => setVolume(v / 100)}
            min={0}
            max={100}
            unit="%"
            size={78}
            onDragStart={lockScroll}
            onDragEnd={unlockScroll}
          />
        </View>

        <View style={styles.bottomRow}>
          <View style={styles.modeGroup}>
            <TouchableOpacity
              style={[styles.modeBtn, stereo && styles.modeBtnActive]}
              onPress={() => setStereo(true)}
            >
              <Text style={[styles.modeText, stereo && styles.modeTextActive]}>STEREO</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modeBtn, !stereo && styles.modeBtnActive]}
              onPress={() => setStereo(false)}
            >
              <Text style={[styles.modeText, !stereo && styles.modeTextActive]}>MONO</Text>
            </TouchableOpacity>
          </View>

          <Knob
            label="BALANCE"
            value={balance}
            onChange={setBalance}
            min={-1}
            max={1}
            unit=""
            size={64}
            onDragStart={lockScroll}
            onDragEnd={unlockScroll}
          />
        </View>
      </View>

      <TouchableOpacity style={styles.presetChip} onPress={() => setShowPresets(!showPresets)}>
        <Text style={styles.presetLabel}>PRESET</Text>
        <Text style={styles.presetName}>{currentPreset?.name || 'Custom'}</Text>
      </TouchableOpacity>

      {showPresets && (
        <View style={styles.dropdown}>
          {DSP_PRESETS.map((p) => (
            <TouchableOpacity
              key={p.id}
              style={styles.dropdownItem}
              onPress={() => {
                applyPreset(p.id);
                setShowPresets(false);
              }}
            >
              <Text
                style={[
                  styles.dropdownText,
                  p.id === currentPresetId && { color: colors.primary },
                ]}
              >
                {p.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <Text style={styles.sectionTitle}>EQUALIZER</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bandsScroll}>
        <View style={styles.bandsContainer}>
          {FREQUENCY_BANDS.map((freq, i) => (
            <View key={freq} style={styles.bandCol}>
              <Text style={styles.bandGain}>
                {bands[i] > 0 ? `+${bands[i].toFixed(0)}` : bands[i].toFixed(0)}
              </Text>
              <EqSlider
                value={((bands[i] + 12) / 24) * 100}
                onChange={(v) => setBand(i, (v / 100) * 24 - 12)}
                vertical
                color={colors.chrome}
                height={140}
              />
              <Text style={styles.bandFreq}>{freq < 1000 ? freq : `${freq / 1000}k`}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 14, paddingBottom: 40 },

  faceplate: {
    backgroundColor: colors.faceplate,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.faceplateBorder,
    padding: 16,
    marginBottom: 16,
  },
  faceplateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  brand: {
    color: colors.titanium,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 2,
  },
  powerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  powerOn: { borderColor: colors.primary },
  powerLed: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.textMuted,
  },
  powerLedOn: {
    backgroundColor: colors.primary,
  },
  powerText: {
    color: colors.textSecondary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },

  metersRow: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    marginBottom: 18,
  },

  knobsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },

  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modeGroup: {
    flexDirection: 'row',
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  modeBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    backgroundColor: colors.surfaceCard,
  },
  modeBtnActive: {
    backgroundColor: colors.primaryGlow,
  },
  modeText: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  modeTextActive: {
    color: colors.primary,
  },

  presetChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.surfaceCard,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.titaniumDim,
    marginBottom: 10,
    gap: 8,
  },
  presetLabel: {
    color: colors.titanium,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  presetName: {
    color: colors.chrome,
    fontSize: 13,
    fontWeight: '600',
  },

  dropdown: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  dropdownItem: { paddingVertical: 11, paddingHorizontal: 16 },
  dropdownText: { color: colors.text, fontSize: 14 },

  sectionTitle: {
    color: colors.titanium,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginTop: 8,
    marginBottom: 10,
  },
  bandsScroll: { marginTop: 4 },
  bandsContainer: { flexDirection: 'row', paddingBottom: 16 },
  bandCol: { alignItems: 'center', width: 34, marginHorizontal: 2 },
  bandGain: { color: colors.chromeDim, fontSize: 9, marginBottom: 4 },
  bandFreq: { color: colors.textMuted, fontSize: 8, marginTop: 4 },
});
