import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { COLORS } from '../constants/colors';

/**
 * ScreenContainer — full-bleed background + safe-area insets + StatusBar.
 *
 * Props:
 *   backgroundColor  — fills screen behind status bar / gesture bar
 *   statusBarStyle   — 'dark' | 'light' | 'auto'
 *   edges            — array of edges to inset: ['top','bottom','left','right']
 *   style            — additional style for the inner content view
 */
export function ScreenContainer({
  children,
  backgroundColor = COLORS.background,
  statusBarStyle = 'dark',
  edges = ['top', 'bottom'],
  style,
}) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { backgroundColor }]}>
      <StatusBar style={statusBarStyle} backgroundColor={backgroundColor} />
      <View
        style={[
          styles.inner,
          {
            paddingTop: edges.includes('top') ? insets.top : 0,
            paddingBottom: edges.includes('bottom') ? Math.max(insets.bottom, 0) : 0,
            paddingLeft: edges.includes('left') ? insets.left : 0,
            paddingRight: edges.includes('right') ? insets.right : 0,
          },
          style,
        ]}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  inner: {
    flex: 1,
  },
});
