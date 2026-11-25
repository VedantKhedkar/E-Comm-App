import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { COLORS } from '../constants/colors';
import { RADIUS } from '../constants/radius';

/**
 * Pulsing placeholder skeleton loader matching Stitch UI component bounds.
 */
export function Skeleton({
  width = '100%',
  height = 16,
  borderRadius = RADIUS.sm,
  circle = false,
  style,
}) {
  const opacityAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacityAnim, {
          toValue: 0.8,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0.3,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();

    return () => pulse.stop();
  }, [opacityAnim]);

  const computedRadius = circle ? RADIUS.full : borderRadius;
  const computedHeight = circle && typeof width === 'number' ? width : height;

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width,
          height: computedHeight,
          borderRadius: computedRadius,
          opacity: opacityAnim,
        },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: COLORS.borderMedium,
  },
});
