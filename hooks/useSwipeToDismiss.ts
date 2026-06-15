import { useRef } from 'react';
import { Animated, Easing, PanResponder } from 'react-native';

export function useSwipeToDismiss(onClose: () => void) {
  const translateY = useRef(new Animated.Value(600)).current;

  function slideIn() {
    translateY.setValue(600);
    Animated.spring(translateY, {
      toValue: 0,
      useNativeDriver: true,
      tension: 65,
      friction: 11,
    }).start();
  }

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, { dy }) => dy > 0,
      onPanResponderMove: (_, { dy }) => {
        if (dy > 0) translateY.setValue(dy);
      },
      onPanResponderRelease: (_, { dy, vy }) => {
        if (dy > 80 || vy > 0.5) {
          Animated.timing(translateY, {
            toValue: 800,
            duration: 220,
            easing: Easing.in(Easing.ease),
            useNativeDriver: true,
          }).start(() => {
            onClose();
            setTimeout(() => translateY.setValue(600), 50);
          });
        } else {
          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: true,
            tension: 110,
            friction: 12,
          }).start();
        }
      },
    })
  ).current;

  return { translateY, panHandlers: panResponder.panHandlers, slideIn };
}
