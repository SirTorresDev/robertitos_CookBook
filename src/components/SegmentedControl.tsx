import React, { useEffect, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { AppleSprings, AppleTheme, MicroTiming } from '@/constants/appleTheme';
import { ApplePressable } from '@/components/ApplePressable';
import { AppleHaptics } from '@/core/haptics';

export interface SegmentOption<T extends string> {
  key: T;
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  activeIconColor?: string;
  badge?: number | string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (key: T) => void;
  variant?: 'pill' | 'rounded';
  style?: object;
}

const TRACK_PADDING = 4;

/**
 * Selector segmentado unificado con indicador deslizante físico (Shared Element)
 * impulsado por Reanimated y soporte de `prefers-reduced-motion`.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  variant = 'pill',
  style,
}: SegmentedControlProps<T>) {
  const reducedMotion = useReducedMotion();
  const [trackWidth, setTrackWidth] = useState(0);
  const activeIndex = Math.max(
    0,
    options.findIndex((o) => o.key === value)
  );
  const translateX = useSharedValue(0);

  const innerWidth = Math.max(0, trackWidth - TRACK_PADDING * 2);
  const segmentWidth = options.length > 0 ? innerWidth / options.length : 0;

  useEffect(() => {
    if (segmentWidth <= 0) return;
    const target = activeIndex * segmentWidth;
    translateX.value = reducedMotion
      ? withTiming(target, MicroTiming)
      : withSpring(target, AppleSprings.snappy);
  }, [activeIndex, segmentWidth, reducedMotion, translateX]);

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w !== trackWidth) {
      setTrackWidth(w);
      const segW = Math.max(0, w - TRACK_PADDING * 2) / Math.max(1, options.length);
      translateX.value = activeIndex * segW;
    }
  };

  const radius = variant === 'pill' ? AppleTheme.radius.pill : AppleTheme.radius.sm;
  const thumbRadius = variant === 'pill' ? AppleTheme.radius.pill : AppleTheme.radius.xs + 2;

  return (
    <View
      accessibilityRole="tablist"
      onLayout={handleLayout}
      style={[
        styles.container,
        { borderRadius: radius },
        style,
      ]}>
      {segmentWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.thumb,
            {
              width: segmentWidth,
              borderRadius: thumbRadius,
            },
            thumbStyle,
          ]}
        />
      )}

      {options.map((opt) => {
        const active = opt.key === value;
        const iconColor = active
          ? opt.activeIconColor || AppleTheme.colors.textPrimary
          : AppleTheme.colors.textSecondary;

        return (
          <ApplePressable
            key={opt.key}
            scaleTo={0.97}
            accessibilityRole="tab"
            accessibilityLabel={
              opt.badge !== undefined ? `${opt.label}, ${opt.badge}` : opt.label
            }
            accessibilityState={{ selected: active }}
            onPress={() => {
              if (!active) {
                AppleHaptics.selection();
                onChange(opt.key);
              }
            }}
            style={[styles.segmentBtn, { borderRadius: thumbRadius }]}>
            {opt.icon && (
              <View style={styles.iconWrap}>
                <Ionicons name={opt.icon} size={15} color={iconColor} />
              </View>
            )}
            <Text
              numberOfLines={1}
              style={[
                styles.segmentText,
                active && styles.segmentTextActive,
              ]}>
              {opt.label}
            </Text>
            {opt.badge !== undefined && (
              <View style={[styles.badge, active && styles.badgeActive]}>
                <Text style={[styles.badgeText, active && styles.badgeTextActive]}>
                  {opt.badge}
                </Text>
              </View>
            )}
          </ApplePressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppleTheme.colors.surfaceSubtle,
    padding: TRACK_PADDING,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: AppleTheme.colors.borderStrong,
    position: 'relative',
  },
  thumb: {
    position: 'absolute',
    top: TRACK_PADDING,
    bottom: TRACK_PADDING,
    left: TRACK_PADDING,
    backgroundColor: AppleTheme.colors.surface,
    ...AppleTheme.shadow.card,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    minHeight: 40,
    paddingVertical: 7,
    paddingHorizontal: 8,
    zIndex: 1,
  },
  iconWrap: {
    width: 17,
    height: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentText: {
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '600',
    color: AppleTheme.colors.textSecondary,
    textAlign: 'center',
    flexShrink: 1,
  },
  segmentTextActive: {
    color: AppleTheme.colors.textPrimary,
    fontWeight: '700',
  },
  badge: {
    backgroundColor: AppleTheme.colors.surfaceTint,
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 9,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: AppleTheme.colors.borderTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeActive: {
    backgroundColor: AppleTheme.colors.accentWarmSoft,
    borderColor: AppleTheme.colors.accentWarmBorder,
  },
  badgeText: {
    fontSize: 10.5,
    lineHeight: 13,
    fontWeight: '700',
    color: AppleTheme.colors.goldText,
    fontVariant: ['tabular-nums'],
  },
  badgeTextActive: {
    color: AppleTheme.colors.accentWarmText,
  },
});
