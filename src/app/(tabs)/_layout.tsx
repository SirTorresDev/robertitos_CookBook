import React, { useEffect, useState } from 'react';
import { Tabs, useRouter, Href } from 'expo-router';
import { LayoutChangeEvent, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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

type TabKey = 'index' | 'tips' | 'utensils' | 'places' | 'studio';

const TAB_ITEMS: {
  name: TabKey;
  href: Href;
  title: string;
  iconFocused: keyof typeof Ionicons.glyphMap;
  iconOutline: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    name: 'index',
    href: '/(tabs)',
    title: 'Recetas',
    iconFocused: 'restaurant',
    iconOutline: 'restaurant-outline',
  },
  {
    name: 'tips',
    href: '/(tabs)/tips',
    title: 'Técnicas',
    iconFocused: 'sparkles',
    iconOutline: 'sparkles-outline',
  },
  {
    name: 'utensils',
    href: '/(tabs)/utensils',
    title: 'Utensilios',
    iconFocused: 'checkbox',
    iconOutline: 'checkbox-outline',
  },
  {
    name: 'places',
    href: '/(tabs)/places',
    title: 'Sitios',
    iconFocused: 'location',
    iconOutline: 'location-outline',
  },
  {
    name: 'studio',
    href: '/(tabs)/studio',
    title: 'Crear',
    iconFocused: 'add-circle',
    iconOutline: 'add-circle-outline',
  },
];

/**
 * Iconos vectoriales consistentes: en web usan SVG con disciplina outline/filled uniforme
 * (relleno sutil cuando está activo + trazo coherente); en nativo usan Ionicons.
 */
function FooterTabIcon({
  tab,
  focused,
  color,
  iconFocused,
  iconOutline,
}: {
  tab: TabKey;
  focused: boolean;
  color: string;
  iconFocused: keyof typeof Ionicons.glyphMap;
  iconOutline: keyof typeof Ionicons.glyphMap;
}) {
  if (Platform.OS !== 'web') {
    return (
      <Ionicons
        name={focused ? iconFocused : iconOutline}
        size={22}
        color={color}
      />
    );
  }

  const strokeWidth = focused ? 2.2 : 1.8;
  const activeFill = focused ? 'rgba(196, 83, 43, 0.14)' : 'none';

  switch (tab) {
    case 'index':
      return (
        <svg
          width={22}
          height={22}
          viewBox="0 0 24 24"
          fill={activeFill}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          style={{ display: 'block' }}>
          <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
          <path d="M7 2v20" />
          <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
        </svg>
      );
    case 'tips':
      return (
        <svg
          width={22}
          height={22}
          viewBox="0 0 24 24"
          fill={activeFill}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          style={{ display: 'block' }}>
          <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
          <path d="M20 3v4" />
          <path d="M22 5h-4" />
        </svg>
      );
    case 'utensils':
      return (
        <svg
          width={22}
          height={22}
          viewBox="0 0 24 24"
          fill={activeFill}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          style={{ display: 'block' }}>
          <rect width="18" height="18" x="3" y="3" rx="4" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case 'places':
      return (
        <svg
          width={22}
          height={22}
          viewBox="0 0 24 24"
          fill={activeFill}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          style={{ display: 'block' }}>
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      );
    case 'studio':
      return (
        <svg
          width={22}
          height={22}
          viewBox="0 0 24 24"
          fill={activeFill}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          style={{ display: 'block' }}>
          <circle cx="12" cy="12" r="10" />
          <path d="M8 12h8" />
          <path d="M12 8v8" />
        </svg>
      );
  }
}

function CustomTabBar({
  activeTabIndex,
  onSelectTab,
  bottomPadding,
}: {
  activeTabIndex: number;
  onSelectTab: (item: (typeof TAB_ITEMS)[number], focused: boolean) => void;
  bottomPadding: number;
}) {
  const reducedMotion = useReducedMotion();
  const [rowWidth, setRowWidth] = useState(0);
  const indicatorX = useSharedValue(0);

  const tabWidth = rowWidth > 0 ? rowWidth / TAB_ITEMS.length : 0;

  useEffect(() => {
    if (tabWidth <= 0) return;
    const targetX = activeTabIndex * tabWidth;
    indicatorX.value = reducedMotion
      ? withTiming(targetX, MicroTiming)
      : withSpring(targetX, AppleSprings.snappy);
  }, [activeTabIndex, tabWidth, reducedMotion, indicatorX]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
  }));

  const handleRowLayout = (e: LayoutChangeEvent) => {
    const width = e.nativeEvent.layout.width;
    if (width !== rowWidth) {
      setRowWidth(width);
      indicatorX.value = activeTabIndex * (width / TAB_ITEMS.length);
    }
  };

  return (
    <View style={[styles.tabBarContainer, { paddingBottom: bottomPadding }]}>
      <View style={styles.tabBarInner}>
        <View style={styles.tabBarRow} onLayout={handleRowLayout}>
          {/* Indicador activo deslizante (Shared Element con física spring) */}
          {tabWidth > 0 && (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.activePillWrap,
                { width: tabWidth },
                indicatorStyle,
              ]}>
              <View style={styles.activePill} />
            </Animated.View>
          )}

          {TAB_ITEMS.map((item, idx) => {
            const focused = idx === activeTabIndex;
            const color = focused
              ? AppleTheme.colors.accentWarmText
              : AppleTheme.colors.textSecondary;

            return (
              <ApplePressable
                key={item.name}
                scaleTo={0.93}
                accessibilityRole="tab"
                accessibilityLabel={item.title}
                accessibilityState={{ selected: focused }}
                onPress={() => onSelectTab(item, focused)}
                style={styles.tabButton}>
                <View style={styles.iconBox}>
                  <FooterTabIcon
                    tab={item.name}
                    focused={focused}
                    color={color}
                    iconFocused={item.iconFocused}
                    iconOutline={item.iconOutline}
                  />
                </View>
                <Text
                  numberOfLines={1}
                  style={[
                    styles.tabLabel,
                    {
                      color: focused
                        ? AppleTheme.colors.textPrimary
                        : AppleTheme.colors.textSecondary,
                      fontWeight: focused ? '700' : '600',
                    },
                  ]}>
                  {item.title}
                </Text>
              </ApplePressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

export default function TabsLayout() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const isIOS =
    Platform.OS === 'ios' ||
    (Platform.OS === 'web' &&
      typeof window !== 'undefined' &&
      (/iPad|iPhone|iPod/.test(window.navigator.userAgent) ||
        (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1)));

  const bottomPadding = Math.max(insets.bottom, isIOS ? 20 : 10);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'fade',
      }}
      tabBar={({ state }) => {
        const currentRouteName = state.routes[state.index]?.name;
        const activeIdx = Math.max(
          0,
          TAB_ITEMS.findIndex((item) => item.name === currentRouteName)
        );
        return (
          <CustomTabBar
            activeTabIndex={activeIdx}
            bottomPadding={bottomPadding}
            onSelectTab={(item, focused) => {
              AppleHaptics.selection();
              if (!focused) {
                router.navigate(item.href);
              }
            }}
          />
        );
      }}>
      <Tabs.Screen name="index" options={{ title: 'Recetas' }} />
      <Tabs.Screen name="tips" options={{ title: 'Técnicas' }} />
      <Tabs.Screen name="utensils" options={{ title: 'Utensilios' }} />
      <Tabs.Screen name="places" options={{ title: 'Sitios' }} />
      <Tabs.Screen name="studio" options={{ title: 'Crear' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarContainer: {
    backgroundColor: AppleTheme.colors.surfaceElevated,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: AppleTheme.colors.borderWarm,
    paddingTop: 6,
    paddingHorizontal: 8,
    ...Platform.select({
      web: {
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
      } as any,
    }),
  },
  tabBarInner: {
    width: '100%',
    maxWidth: AppleTheme.layout.maxContentWidth,
    alignSelf: 'center',
  },
  tabBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    position: 'relative',
  },
  activePillWrap: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 1,
  },
  activePill: {
    width: 52,
    height: 30,
    borderRadius: AppleTheme.radius.pill,
    backgroundColor: AppleTheme.colors.accentWarmSoft,
  },
  tabButton: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    gap: 3,
  },
  iconBox: {
    width: 26,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 11.5,
    lineHeight: 15,
    letterSpacing: -0.1,
    textAlign: 'center',
    paddingBottom: 2,
  },
});
