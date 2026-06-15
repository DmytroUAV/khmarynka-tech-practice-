import React from 'react';
import { View, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTheme } from '../contexts/ThemeContext';

interface BarBtn {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  onPress: () => void;
  active?: boolean;
  ref?: React.RefObject<View>;
}

interface Props {
  buttons: BarBtn[];
}

export function BottomBar({ buttons }: Props) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const pb = insets.bottom > 0 ? insets.bottom : 12;

  const inner = (
    <View style={[s.row, { paddingBottom: pb + 2 }]}>
      {buttons.map((btn, i) => (
        <TouchableOpacity
          key={i}
          ref={btn.ref}
          onPress={btn.onPress}
          style={[
            s.btn,
            btn.active && { backgroundColor: theme.primary + '28' },
          ]}
          activeOpacity={0.65}
        >
          <Ionicons
            name={btn.icon}
            size={26}
            color={btn.active ? theme.primary : theme.textSec}
          />
        </TouchableOpacity>
      ))}
    </View>
  );

  if (Platform.OS === 'ios') {
    return (
      <BlurView
        intensity={theme.glassIntensity + 10}
        tint={theme.glassTint}
        style={[s.bar, { borderColor: theme.surfaceBorder }]}
      >
        {inner}
      </BlurView>
    );
  }

  return (
    <View style={[s.bar, { backgroundColor: theme.surfaceAndroid, borderColor: theme.surfaceBorder }]}>
      {inner}
    </View>
  );
}

const s = StyleSheet.create({
  bar: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: 10,
    paddingHorizontal: 16,
  },

  btn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 14,
  },
});
