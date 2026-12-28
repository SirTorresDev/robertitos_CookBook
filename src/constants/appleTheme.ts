import { Easing, WithSpringConfig, WithTimingConfig } from 'react-native-reanimated';

/**
 * Sistema de diseño "Editorial Culinario".
 * Paleta cálida (marfil, espresso, pimentón y azafrán) inspirada en los
 * recetarios de alta cocina, calibrada para contraste WCAG AA (≥4.5:1).
 */
export const AppleTheme = {
  colors: {
    background: '#F7F3EE', // Marfil cálido
    surface: '#FFFFFF',
    surfaceWarm: '#FAF7F0',
    surfaceElevated: 'rgba(250, 247, 240, 0.94)',
    surfaceSubtle: '#EFE8DF',
    surfaceTint: '#FAF5EF',
    surfaceDark: '#1E1915', // Espresso (tarjetas destacadas)

    // Texto (todos ≥4.5:1 sobre fondos claros asignados)
    textPrimary: '#1E1915', // 15.77:1 sobre marfil
    textSecondary: '#645A52', // 5.95:1 sobre marfil
    textTertiary: '#74685E', // 4.78:1 sobre marfil, 5.28:1 sobre blanco
    textOnDark: '#FFF9F2',
    noteText: '#5C4A3B',

    // Acentos y estados semánticos
    accent: '#1E1915',
    accentWarm: '#C4532B', // Pimentón de la Vera (rellenos e iconos grandes, 4.55:1 con blanco)
    accentWarmText: '#A33E1B', // ≥5.6:1 sobre marfil y accentWarmSoft
    accentWarmSoft: '#FBEDE5',
    accentWarmBorder: '#F3C6B4',

    gold: '#C08A3E', // Azafrán tostado (iconos/acentos)
    goldText: '#8A5E1F', // ≥5.6:1 sobre blanco y goldSoft
    goldSoft: '#F7EEDD',
    goldBorder: '#E6D7B8',

    olive: '#5E6B3A',

    success: '#3F8F5B',
    successText: '#246B3E', // ≥5.6:1 sobre blanco y successSoft
    successSoft: '#E6F2E9',
    successBorder: '#B7E1C4',

    warning: '#E08A1E',
    warningText: '#8C520A',
    warningSoft: '#FCF1E1',

    danger: '#D2412F',
    dangerText: '#B42E1E', // ≥5.5:1 sobre dangerSoft
    dangerSoft: '#FCEDEA',
    dangerBorder: 'rgba(180, 46, 30, 0.22)',

    googleBlue: '#1A73E8',
    googleBlueSoft: '#EBF3FE',

    // Temperaturas Roner y modos de cocción (WCAG AA)
    tempLowBg: '#E6F5F3',
    tempLowText: '#1F565A',
    tempMidBg: '#FFF4EE',
    tempMidText: '#9C3E18',
    tempHighBg: '#FDECEC',
    tempHighText: '#9B2626',
    modeIndirectBg: '#EBF3FE',
    modeIndirectText: '#244A8F',

    // Bordes y capas
    border: 'rgba(62, 42, 24, 0.09)',
    borderStrong: 'rgba(62, 42, 24, 0.16)',
    borderWarm: '#E6DEC8',
    borderTint: '#E6D7C3',
    pillBg: '#EFE8DF',
    overlay: 'rgba(20, 14, 10, 0.58)',
    scrimStrong: 'rgba(16, 12, 8, 0.72)',
  },
  fonts: {
    /** Serif editorial para titulares. Se carga en el layout raíz. */
    display: 'Fraunces_600SemiBold',
    displayBold: 'Fraunces_700Bold',
    displayItalic: 'Fraunces_500Medium_Italic',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },
  layout: {
    maxContentWidth: 760,
  },
  radius: {
    xs: 8,
    sm: 12,
    md: 18,
    lg: 24,
    xl: 32,
    pill: 999,
  },
  motion: {
    micro: 160,
    standard: 260,
    enter: 280,
    exit: 200,
  },
  shadow: {
    card: {
      shadowColor: '#3B2716',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.07,
      shadowRadius: 20,
      elevation: 3,
    },
    floating: {
      shadowColor: '#2A1B0F',
      shadowOffset: { width: 0, height: 14 },
      shadowOpacity: 0.18,
      shadowRadius: 28,
      elevation: 8,
    },
  },
};

/**
 * Muelles físicos calibrados (ui-ux-interaction-craft):
 * respuesta inmediata, interrumpible y sin rebote excesivo.
 */
export const AppleSprings: Record<'smooth' | 'snappy' | 'gentle' | 'bouncy', WithSpringConfig> = {
  snappy: {
    damping: 30,
    stiffness: 420,
    mass: 0.8,
  },
  smooth: {
    damping: 32,
    stiffness: 360,
    mass: 0.9,
  },
  gentle: {
    damping: 34,
    stiffness: 260,
    mass: 1,
  },
  bouncy: {
    damping: 16,
    stiffness: 380,
    mass: 0.7,
  },
};

/** Curva exponencial ease-out usada en entradas y transiciones de contenido. */
export const SmoothEasing = Easing.bezier(0.22, 1, 0.36, 1);

export const SmoothTiming: WithTimingConfig = {
  duration: AppleTheme.motion.enter,
  easing: SmoothEasing,
};

export const MicroTiming: WithTimingConfig = {
  duration: AppleTheme.motion.micro,
  easing: SmoothEasing,
};

export const ExitTiming: WithTimingConfig = {
  duration: AppleTheme.motion.exit,
  easing: SmoothEasing,
};
