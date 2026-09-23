import React, { useRef } from 'react';
import { View, Text, StyleSheet, PanResponder, GestureResponderEvent, PanResponderGestureState } from 'react-native';
import { colors } from '../theme/colors';

interface Props {
  label: string;
  value: number;
  onChange: (v: number) => void;
  max?: number;
  min?: number;
  unit?: string;
  size?: number;
  onDragStart?: () => void;
  onDragEnd?: () => void;
}

export default function Knob({
  label,
  value,
  onChange,
  max = 100,
  min = 0,
  unit = '%',
  size = 90,
  onDragStart,
  onDragEnd,
}: Props) {
  const startValue = useRef(value);

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onShouldBlockNativeResponder: () => true,
      onPanResponderGrant: () => {
        startValue.current = value;
        onDragStart?.();
      },
      onPanResponderMove: (_: GestureResponderEvent, g: PanResponderGestureState) => {
        const range = max - min;
        const delta = (-g.dy / 120) * range;
        const next = Math.max(min, Math.min(max, startValue.current + delta));
        onChange(next);
      },
      onPanResponderRelease: () => {
        onDragEnd?.();
      },
      onPanResponderTerminate: () => {
        onDragEnd?.();
      },
    })
  ).current;

  const ratio = (value - min) / (max - min || 1);
  const angle = ratio * 270 - 135;

  const displayValue =
    unit === 'dB'
      ? `${value >= 0 ? '+' : ''}${value.toFixed(0)}${unit}`
      : unit === ''
        ? `${Math.round(value)}`
        : `${Math.round(value)}${unit}`;

  return (
    <View style={styles.wrap}>
      <View
        style={[
          styles.knob,
          { width: size, height: size, borderRadius: size / 2 },
        ]}
        {...pan.panHandlers}
      >
        <View
          style={[
            styles.knobInner,
            { width: size - 10, height: size - 10, borderRadius: (size - 10) / 2 },
          ]}
        >
          <View
            style={[
              styles.indicator,
              {
                transform: [{ rotate: `${angle}deg` }],
                height: size * 0.32,
              },
            ]}
          />
        </View>
      </View>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{displayValue}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  knob: {
    backgroundColor: colors.chromeDark,
    borderWidth: 2,
    borderColor: colors.chrome,
    alignItems: 'center',
    justifyContent: 'center',
  },
  knobInner: {
    backgroundColor: '#2A2A2C',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 6,
    borderWidth: 1,
    borderColor: colors.chromeDim,
  },
  indicator: {
    width: 2.5,
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  label: {
    color: colors.titanium,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginTop: 6,
  },
  value: {
    color: colors.chrome,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
});
