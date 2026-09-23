import React from 'react';
import { View, StyleSheet, PanResponder, GestureResponderEvent } from 'react-native';
import { colors } from '../theme/colors';

interface Props {
  value: number;
  onChange: (v: number) => void;
  vertical?: boolean;
  color?: string;
  height?: number;
}

export default function EqSlider({
  value,
  onChange,
  vertical = false,
  color = colors.primary,
  height = 40,
}: Props) {
  const trackSize = vertical ? height : 200;

  const pan = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderMove: (_: GestureResponderEvent, g) => {
      if (vertical) {
        const ratio = 1 - Math.max(0, Math.min(1, (g.moveY - 50) / trackSize));
        onChange(ratio * 100);
      } else {
        const ratio = Math.max(0, Math.min(1, g.moveX / trackSize));
        onChange(ratio * 100);
      }
    },
  });

  if (vertical) {
    const fillH = (value / 100) * height;
    return (
      <View style={[styles.verticalTrack, { height }]} {...pan.panHandlers}>
        <View style={[styles.verticalFill, { height: fillH, backgroundColor: color }]} />
        <View style={[styles.thumbV, { bottom: fillH - 8, borderColor: color }]} />
      </View>
    );
  }

  return (
    <View style={styles.horizontalTrack} {...pan.panHandlers}>
      <View style={[styles.horizontalFill, { width: `${value}%`, backgroundColor: color }]} />
      <View style={[styles.thumbH, { left: `${value}%`, borderColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  horizontalTrack: {
    height: 6,
    backgroundColor: colors.border,
    borderRadius: 3,
    justifyContent: 'center',
  },
  horizontalFill: {
    height: 6,
    borderRadius: 3,
    position: 'absolute',
    left: 0,
  },
  thumbH: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.chrome,
    borderWidth: 2,
    position: 'absolute',
    marginLeft: -9,
  },
  verticalTrack: {
    width: 8,
    backgroundColor: colors.border,
    borderRadius: 4,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  verticalFill: {
    width: 8,
    borderRadius: 4,
    position: 'absolute',
    bottom: 0,
  },
  thumbV: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.chrome,
    borderWidth: 2,
    position: 'absolute',
  },
});
