import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Dimensions, Animated, Modal, Easing,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';

const { width: SW, height: SH } = Dimensions.get('window');

export interface TutorialTarget {
  key: string;
  ref?: React.RefObject<View | null>;
  label: string;
}

interface Rect { x: number; y: number; w: number; h: number }

interface Props {
  visible: boolean;
  targets: TutorialTarget[];
  onDone: () => void;
}

export function TutorialOverlay({ visible, targets, onDone }: Props) {
  const { t } = useLanguage();
  const { theme, fs } = useTheme();
  const [step, setStep] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);

  const overlayOp = useRef(new Animated.Value(0)).current;
  const bubbleOp = useRef(new Animated.Value(0)).current;
  const bubbleScale = useRef(new Animated.Value(0.88)).current;
  const isFirst = useRef(true);

  function animateIn() {
    Animated.parallel([
      Animated.timing(overlayOp, {
        toValue: 1, duration: 320,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(bubbleOp, {
        toValue: 1, duration: 280,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.spring(bubbleScale, {
        toValue: 1, useNativeDriver: true,
        tension: 65, friction: 7,
      }),
    ]).start();
  }

  function animateOut(cb: () => void) {
    Animated.parallel([
      Animated.timing(overlayOp, {
        toValue: 0, duration: 180,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(bubbleOp, {
        toValue: 0, duration: 150,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(bubbleScale, {
        toValue: 0.88, duration: 150,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start(() => cb());
  }

  useEffect(() => {
    if (!visible) {
      overlayOp.setValue(0);
      bubbleOp.setValue(0);
      return;
    }
    isFirst.current = true;
    setStep(0);
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    const target = targets[step];

    const measureAndShow = () => {
      if (!target?.ref?.current) {
        setRect(null);
        animateIn();
        return;
      }
      target.ref.current.measure((_x, _y, w, h, px, py) => {
        setRect({ x: px - 6, y: py - 6, w: w + 12, h: h + 12 });
        animateIn();
      });
    };

    if (isFirst.current) {
      isFirst.current = false;
      overlayOp.setValue(0);
      bubbleOp.setValue(0);
      bubbleScale.setValue(0.88);
      measureAndShow();
    } else {
      animateOut(measureAndShow);
    }
  }, [step, visible]);

  function next() {
    if (step < targets.length - 1) {
      setStep(s => s + 1);
    } else {
      animateOut(onDone);
    }
  }

  if (!visible) return null;

  const isLast = step >= targets.length - 1;
  const label = targets[step]?.label ?? '';
  const hasRef = !!targets[step]?.ref;

  const PAD = 8;
  const r = rect ?? { x: SW / 2 - 30, y: SH / 2 - 30, w: 60, h: 60 };
  const topH = Math.max(0, r.y - PAD);
  const midH = r.h + PAD * 2;
  const botH = Math.max(0, SH - (r.y + r.h + PAD));
  const tipBelow = r.y + midH + 240 < SH;
  const bubbleLeft = Math.max(16, Math.min(r.x - 10, SW - 268));
  const bubbleStyle = { backgroundColor: theme.surfaceAndroid, borderColor: theme.primary };

  const bubbleContent = (
    <>
      <Text style={[s.bubbleText, { color: theme.text, fontSize: fs(14) }]}>{label}</Text>
      <View style={s.bubbleFooter}>
        <Text style={[s.stepCount, { color: theme.textMuted, fontSize: fs(12) }]}>
          {step + 1} / {targets.length}
        </Text>
        <TouchableOpacity style={[s.nextBtn, { backgroundColor: theme.primary }]} onPress={next}>
          {isLast
            ? <Ionicons name="checkmark-outline" size={fs(16)} color="#fff" />
            : <Ionicons name="arrow-forward-outline" size={fs(16)} color="#fff" />
          }
          <Text style={[s.nextText, { fontSize: fs(14) }]}>
            {isLast ? t('onboardTutorialDone') : t('onboardTutorialNext')}
          </Text>
        </TouchableOpacity>
      </View>
    </>
  );

  return (
    <Modal visible={visible} transparent animationType="none">
      <Animated.View
        style={[StyleSheet.absoluteFill, { opacity: overlayOp }]}
        pointerEvents="none"
      >
        {hasRef ? (
          <>
            <View style={[s.overlay, { height: topH }]} />
            <View style={{ flexDirection: 'row', height: midH }}>
              <View style={[s.overlay, { width: Math.max(0, r.x - PAD) }]} />
              <View style={{
                width: r.w + PAD * 2, height: midH,
                borderRadius: 14, borderWidth: 2, borderColor: theme.primary,
              }} />
              <View style={[s.overlay, { flex: 1 }]} />
            </View>
            <View style={[s.overlay, { height: botH }]} />
          </>
        ) : (
          <View style={[StyleSheet.absoluteFill, s.overlay]} />
        )}
      </Animated.View>

      {hasRef ? (
        <Animated.View style={[
          s.bubble, bubbleStyle,
          tipBelow
            ? { position: 'absolute', top: r.y + midH + 40, left: bubbleLeft }
            : { position: 'absolute', bottom: SH - r.y + 120, left: bubbleLeft },
          { opacity: bubbleOp, transform: [{ scale: bubbleScale }] },
        ]}>
          {bubbleContent}
        </Animated.View>
      ) : (
        <Animated.View
          pointerEvents="box-none"
          style={[
            StyleSheet.absoluteFill,
            { justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 },
            { opacity: bubbleOp, transform: [{ scale: bubbleScale }] },
          ]}
        >
          <View style={[s.bubble, bubbleStyle, { width: SW - 48 }]}>
            {bubbleContent}
          </View>
        </Animated.View>
      )}
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: { backgroundColor: 'rgba(0,0,0,0.75)' },
  bubble: {
    width: 252, padding: 16, borderRadius: 16, borderWidth: 1.5,
    elevation: 12,
    shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
  },
  bubbleText: { fontWeight: '500', lineHeight: 21, marginBottom: 12 },
  bubbleFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stepCount: { fontWeight: '500' },
  nextBtn: {
    paddingVertical: 8, paddingHorizontal: 14, borderRadius: 10,
    flexDirection: 'row', alignItems: 'center', gap: 5,
  },
  nextText: { color: '#fff', fontWeight: '700' },
});
