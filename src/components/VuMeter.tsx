import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { colors } from '../theme/colors';

interface Props {
  label: string;
  value: number;
  color: string;
  glowColor: string;
}

export default function VuMeter({ label, value, color, glowColor }: Props) {
  const needle = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(needle, {
      toValue: Math.max(0, Math.min(1, value)),
      useNativeDriver: true,
      friction: 8,
      tension: 40,
    }).start();
  }, [value]);

  const rotate = needle.interpolate({
    inputRange: [0, 1],
    outputRange: ['-40deg', '40deg'],
  });

  return (
    <View style={styles.wrap}>
      <View style={[styles.meter, { shadowColor: color }]}>
        <View style={[styles.scaleGlow, { backgroundColor: glowColor }]} />
        <View style={styles.scale}>
          <View style={styles.scaleLine} />
          <View style={[styles.scaleLine, styles.scaleMid]} />
          <View style={[styles.scaleLine, styles.scaleEnd]} />
        </View>
        <Animated.View
          style={[
            styles.needle,
            { backgroundColor: color, transform: [{ rotate }] },
          ]}
        />
        <View style={styles.hub} />
      </View>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  meter: {
    width: 110,
    height: 70,
    backgroundColor: '#0D0D0D',
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.chromeDark,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  scaleGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.35,
  },
  scale: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    height: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  scaleLine: {
    width: 1.5,
    height: 8,
    backgroundColor: colors.chromeDim,
  },
  scaleMid: { height: 12 },
  scaleEnd: { height: 8 },
  needle: {
    position: 'absolute',
    bottom: 12,
    width: 2,
    height: 42,
    borderRadius: 1,
  },
  hub: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.chrome,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: colors.chromeDark,
  },
  label: {
    marginTop: 6,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: colors.titanium,
  },
});
