import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { colors } from '../theme/colors';

const BARS = 48;
const { width } = Dimensions.get('window');

interface Props {
  height?: number;
}

export default function SpectrumVisualizer({ height = 60 }: Props) {
  const [bars, setBars] = useState<number[]>(() => new Array(BARS).fill(0.1));

  useEffect(() => {
    const id = setInterval(() => {
      setBars((prev) =>
        prev.map((v, i) => {
          const target = 0.15 + Math.random() * 0.7 * (0.5 + 0.5 * Math.sin(Date.now() / 200 + i * 0.3));
          return v * 0.7 + target * 0.3;
        })
      );
    }, 50);
    return () => clearInterval(id);
  }, []);

  return (
    <View style={[styles.container, { height }]}>
      {bars.map((h, i) => (
        <View
          key={i}
          style={[
            styles.bar,
            {
              height: Math.max(2, h * height),
              backgroundColor: colors.chrome,
              opacity: 0.7 + h * 0.3,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 2,
    marginVertical: 8,
  },
  bar: {
    width: Math.max(2, (width - 80) / BARS - 2),
    borderRadius: 1,
  },
});
