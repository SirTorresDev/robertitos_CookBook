import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, usePathname } from 'expo-router';
import { ApplePressable } from '@/components/ApplePressable';
import { AppleTheme } from '@/constants/appleTheme';
import { AppleHaptics } from '@/core/haptics';

const chefEmblem = require('../../assets/images/chef-emblem.png');
const chefWordmark = require('../../assets/images/chef-wordmark.png');

export function AppHeader() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();

  // En pantallas de detalle (receta o tabla roner dedicada) ocultamos la cabecera
  // global para evitar doble navegación y dar aire al hero editorial.
  const isDetailRoute = pathname?.startsWith('/recipe/') || pathname === '/roner';
  if (isDetailRoute) {
    return null;
  }

  const isIOS =
    Platform.OS === 'ios' ||
    (Platform.OS === 'web' &&
      typeof window !== 'undefined' &&
      (/iPad|iPhone|iPod/.test(window.navigator.userAgent) ||
        (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1)));

  // Respetamos el safe area completo (incluyendo Dynamic Island en iOS) sin recortarlo.
  const topPadding = insets.top > 0 ? insets.top + 4 : isIOS ? 16 : 10;

  return (
    <View style={[styles.bannerWrapper, { paddingTop: topPadding }]}>
      <ApplePressable
        scaleTo={0.985}
        hitSlop={{ top: 6, bottom: 6, left: 12, right: 12 }}
        accessibilityRole="button"
        accessibilityLabel="Robertito's CookBook, volver a Recetas"
        onPress={() => {
          AppleHaptics.selection();
          if (pathname !== '/' && pathname !== '/(tabs)') {
            router.navigate('/(tabs)');
          }
        }}
        style={styles.bannerLockup}>
        <Image
          source={chefEmblem}
          style={styles.emblemImage}
          contentFit="contain"
          transition={150}
          accessibilityIgnoresInvertColors
        />
        <Image
          source={chefWordmark}
          style={styles.wordmarkImage}
          contentFit="contain"
          transition={150}
          accessibilityIgnoresInvertColors
        />
      </ApplePressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bannerWrapper: {
    width: '100%',
    backgroundColor: AppleTheme.colors.surfaceWarm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: AppleTheme.colors.borderWarm,
    paddingHorizontal: AppleTheme.spacing.lg,
    paddingBottom: 10,
    zIndex: 50,
    shadowColor: '#2A1E11',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  bannerLockup: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    minHeight: 50,
  },
  emblemImage: {
    width: 60,
    height: 48,
  },
  wordmarkImage: {
    width: 188,
    height: 50,
  },
});
