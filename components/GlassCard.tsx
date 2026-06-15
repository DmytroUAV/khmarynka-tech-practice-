import React from 'react';
import { Platform, StyleSheet, View, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTheme } from '../contexts/ThemeContext';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  intensity?: number;
  noPadding?: boolean;
}

export function GlassCard({ children, style, intensity, noPadding }: GlassCardProps) {
  const { theme } = useTheme();
  const blurIntensity = intensity ?? theme.glassIntensity;

  const base: ViewStyle = {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: theme.surfaceBorder,
    overflow: 'hidden',
  };

  const inner: ViewStyle = {
    padding: noPadding ? 0 : 16,
  };

  if (Platform.OS === 'ios') {
    return (
      <BlurView
        intensity={blurIntensity}
        tint={theme.glassTint}
        style={[base, style]}
      >
        <View style={inner}>{children}</View>
      </BlurView>
    );
  }

  return (
    <View style={[base, { backgroundColor: theme.surfaceAndroid }, style]}>
      <View style={inner}>{children}</View>
    </View>
  );
}
