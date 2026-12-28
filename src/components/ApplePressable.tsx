import React from 'react';
import { Pressable, PressableProps, StyleProp, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { AppleSprings, MicroTiming } from '@/constants/appleTheme';

interface ApplePressableProps extends PressableProps {
  style?: StyleProp<ViewStyle>;
  scaleTo?: number;
  children: React.ReactNode;
}

const AnimatedPressableBase = Animated.createAnimatedComponent(Pressable);

/**
 * Botón táctil con física de muelle interrumpible (<100ms de feedback percibido),
 * soporte automático de `prefers-reduced-motion` y estado `disabled` claro.
 */
export function ApplePressable({
  children,
  style,
  scaleTo = 0.97,
  disabled,
  onPressIn,
  onPressOut,
  ...rest
}: ApplePressableProps) {
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: reducedMotion ? 1 : scale.value }],
    opacity: disabled ? 0.45 : opacity.value,
  }));

  return (
    <AnimatedPressableBase
      {...rest}
      disabled={disabled}
      accessibilityState={{
        ...rest.accessibilityState,
        disabled: Boolean(disabled),
      }}
      onPressIn={(e) => {
        if (!disabled) {
          if (!reducedMotion) {
            scale.value = withSpring(scaleTo, AppleSprings.snappy);
          }
          opacity.value = withTiming(0.88, { duration: 90 });
        }
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        if (!reducedMotion) {
          scale.value = withSpring(1, AppleSprings.smooth);
        }
        opacity.value = withTiming(1, MicroTiming);
        onPressOut?.(e);
      }}
      style={[style, animatedStyle]}>
      {children}
    </AnimatedPressableBase>
  );
}
