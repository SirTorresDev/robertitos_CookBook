import React, { useEffect, useRef } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { AppleSprings, AppleTheme, MicroTiming } from '@/constants/appleTheme';

/**
 * Intercambia iconos con un crossfade suave + sutil escala (160ms)
 * evitando cortes bruscos. Permite ajuste óptico (`opticalOffsetX`) para
 * iconos asimétricos como el triángulo de Play.
 */
export function CrossfadeIcon({
  name,
  size,
  color,
  opticalOffsetX = 0,
}: {
  name: keyof typeof Ionicons.glyphMap;
  size: number;
  color: string;
  opticalOffsetX?: number;
}) {
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const prevName = useRef(name);

  useEffect(() => {
    if (prevName.current !== name) {
      prevName.current = name;
      if (!reducedMotion) {
        scale.value = 0.78;
        scale.value = withSpring(1, AppleSprings.snappy);
      }
    }
  }, [name, reducedMotion, scale]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: opticalOffsetX },
      { scale: reducedMotion ? 1 : scale.value },
    ],
  }));

  return (
    <Animated.View
      key={name}
      entering={FadeIn.duration(AppleTheme.motion.micro)}
      exiting={FadeOut.duration(110)}
      style={animStyle}>
      <Ionicons name={name} size={size} color={color} />
    </Animated.View>
  );
}

/**
 * Micro-interacción "Pulse to Confirm": al activarse (favorito, check, guardado)
 * produce un rebote táctil con un halo expansivo sutil.
 */
export function PulseConfirmView({
  active,
  haloColor = AppleTheme.colors.accentWarmSoft,
  children,
  style,
}: {
  active: boolean;
  haloColor?: string;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const haloScale = useSharedValue(0.8);
  const haloOpacity = useSharedValue(0);
  const didMount = useRef(false);

  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    if (reducedMotion) return;

    if (active) {
      scale.value = withSequence(
        withSpring(1.24, AppleSprings.bouncy),
        withSpring(1, AppleSprings.snappy)
      );
      haloScale.value = 0.7;
      haloOpacity.value = 0.85;
      haloScale.value = withTiming(1.65, { duration: 360, easing: Easing.out(Easing.cubic) });
      haloOpacity.value = withTiming(0, { duration: 360, easing: Easing.out(Easing.quad) });
    } else {
      scale.value = withSequence(
        withTiming(0.9, { duration: 80 }),
        withSpring(1, AppleSprings.snappy)
      );
    }
  }, [active, reducedMotion, scale, haloScale, haloOpacity]);

  const contentStyle = useAnimatedStyle(() => ({
    transform: [{ scale: reducedMotion ? 1 : scale.value }],
  }));

  const haloStyle = useAnimatedStyle(() => ({
    transform: [{ scale: haloScale.value }],
    opacity: haloOpacity.value,
  }));

  return (
    <View style={[styles.pulseWrap, style]}>
      {!reducedMotion && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.pulseHalo,
            { backgroundColor: haloColor },
            haloStyle,
          ]}
        />
      )}
      <Animated.View style={contentStyle}>{children}</Animated.View>
    </View>
  );
}

/**
 * Chevron con rotación física 0deg -> 180deg en lugar de intercambio brusco de iconos.
 */
export function AnimatedChevron({
  expanded,
  size = 16,
  color = AppleTheme.colors.textSecondary,
}: {
  expanded: boolean;
  size?: number;
  color?: string;
}) {
  const reducedMotion = useReducedMotion();
  const rotation = useSharedValue(expanded ? 180 : 0);

  useEffect(() => {
    const target = expanded ? 180 : 0;
    rotation.value = reducedMotion
      ? withTiming(target, MicroTiming)
      : withSpring(target, AppleSprings.snappy);
  }, [expanded, reducedMotion, rotation]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <Animated.View style={animStyle}>
      <Ionicons name="chevron-down" size={size} color={color} />
    </Animated.View>
  );
}

/**
 * Barra de progreso animada con física spring (sin saltos 0ms).
 */
export function AnimatedProgressBar({
  progress,
  trackColor = AppleTheme.colors.pillBg,
  fillColor = AppleTheme.colors.textPrimary,
  height = 7,
}: {
  progress: number; // 0..1
  trackColor?: string;
  fillColor?: string;
  height?: number;
}) {
  const reducedMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(1, progress));
  const widthPct = useSharedValue(clamped * 100);

  useEffect(() => {
    const target = clamped * 100;
    widthPct.value = reducedMotion
      ? withTiming(target, MicroTiming)
      : withSpring(target, AppleSprings.smooth);
  }, [clamped, reducedMotion, widthPct]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${widthPct.value}%`,
  }));

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
      style={[
        styles.progressTrack,
        { backgroundColor: trackColor, height, borderRadius: height / 2 },
      ]}>
      <Animated.View
        style={[
          styles.progressFill,
          { backgroundColor: fillColor, borderRadius: height / 2 },
          fillStyle,
        ]}
      />
    </View>
  );
}

/**
 * Punto de grabación de voz con anillo expansivo suave (respeta reduced-motion).
 */
export function RecordingPulseIndicator({
  color = AppleTheme.colors.danger,
}: {
  color?: string;
}) {
  const reducedMotion = useReducedMotion();
  const ringScale = useSharedValue(1);
  const ringOpacity = useSharedValue(0.65);

  useEffect(() => {
    if (reducedMotion) return;
    ringScale.value = withRepeat(
      withTiming(2.2, { duration: 1100, easing: Easing.out(Easing.quad) }),
      -1,
      false
    );
    ringOpacity.value = withRepeat(
      withTiming(0, { duration: 1100, easing: Easing.out(Easing.quad) }),
      -1,
      false
    );
  }, [reducedMotion, ringScale, ringOpacity]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: ringOpacity.value,
  }));

  return (
    <View style={styles.recWrap}>
      {!reducedMotion && (
        <Animated.View
          pointerEvents="none"
          style={[styles.recRing, { backgroundColor: color }, ringStyle]}
        />
      )}
      <View style={[styles.recCore, { backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  pulseWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  pulseHalo: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  progressTrack: {
    width: '100%',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  recWrap: {
    width: 14,
    height: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recRing: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  recCore: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
});
