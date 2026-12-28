import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TextInput,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOutDown,
  FadeOutUp,
  useReducedMotion,
} from 'react-native-reanimated';
import { AppleTheme } from '@/constants/appleTheme';
import { ApplePressable } from '@/components/ApplePressable';
import { AnimatedChevron } from '@/components/InteractionCraft';
import { AppleHaptics } from '@/core/haptics';
import { RonerCategory, RonerEntry, RonerMeatFilter } from '@/types/roner';
import { RONER_ENTRIES, ROCOOK_RULES } from '@/data/ronerData';

const CATEGORIES: { label: string; value: RonerCategory; icon: keyof typeof Ionicons.glyphMap }[] = [
  { label: 'Todas', value: 'Todas', icon: 'grid-outline' },
  { label: 'Carnes', value: 'Carnes', icon: 'flame-outline' },
  { label: 'Pescado', value: 'Pescado', icon: 'fish-outline' },
  { label: 'Marisco', value: 'Marisco', icon: 'water-outline' },
  { label: 'Verduras', value: 'Verduras y Hortalizas', icon: 'leaf-outline' },
  { label: 'Legumbres', value: 'Legumbres y Cereales', icon: 'nutrition-outline' },
  { label: 'Fruta', value: 'Fruta', icon: 'nutrition-outline' },
];

interface RonerChartProps {
  onBack?: () => void;
  showHeaderBack?: boolean;
  /** Cabecera opcional que se inserta arriba del FlatList (ej. SegmentedControl de Técnicas). */
  topHeader?: React.ReactNode;
  contentPaddingHorizontal?: number;
}

export function RonerChart({
  onBack,
  showHeaderBack = false,
  topHeader,
  contentPaddingHorizontal = AppleTheme.spacing.xl,
}: RonerChartProps) {
  const reducedMotion = useReducedMotion();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<RonerCategory>('Todas');
  const [meatFilter, setMeatFilter] = useState<RonerMeatFilter>('Todas');
  const [showRules, setShowRules] = useState(false);
  const [copiedNotification, setCopiedNotification] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const toggleRules = useCallback(() => {
    setShowRules((prev) => !prev);
    AppleHaptics.selection();
  }, []);

  const handleSelectOption = useCallback((entryName: string, temp: number, time: string) => {
    AppleHaptics.success();
    setCopiedNotification(`${entryName}: ${temp} °C · ${time}`);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setCopiedNotification(null);
    }, 2800);
  }, []);

  const handleResetFilters = useCallback(() => {
    AppleHaptics.selection();
    setSearch('');
    setSelectedCategory('Todas');
    setMeatFilter('Todas');
  }, []);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { Todas: RONER_ENTRIES.length };
    RONER_ENTRIES.forEach((e) => {
      counts[e.category] = (counts[e.category] || 0) + 1;
    });
    return counts;
  }, []);

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return RONER_ENTRIES.filter((entry) => {
      if (selectedCategory !== 'Todas' && entry.category !== selectedCategory) {
        return false;
      }

      if (selectedCategory === 'Carnes' || (selectedCategory === 'Todas' && entry.category === 'Carnes')) {
        if (meatFilter === 'Directas' && entry.mode !== 'Directa') return false;
        if (meatFilter === 'Indirectas' && entry.mode !== 'Indirecta') return false;
      }

      if (!q) return true;

      const inName = entry.name.toLowerCase().includes(q);
      const inCategory = entry.category.toLowerCase().includes(q);
      const inNotes = entry.notes?.toLowerCase().includes(q) ?? false;
      const inPortion = entry.portionOrWeight?.toLowerCase().includes(q) ?? false;
      const inOptions = entry.options.some(
        (opt) =>
          String(opt.temperatureC).includes(q) ||
          opt.time.toLowerCase().includes(q) ||
          (opt.notes?.toLowerCase().includes(q) ?? false)
      );

      return inName || inCategory || inNotes || inPortion || inOptions;
    });
  }, [search, selectedCategory, meatFilter]);

  const hasActiveFilters =
    selectedCategory !== 'Todas' || meatFilter !== 'Todas' || search.trim().length > 0;

  const renderEntryCard = useCallback(
    ({ item: entry }: { item: RonerEntry }) => {
      const hasMultipleOptions = entry.options.length > 1;

      return (
        <View style={styles.card}>
          {/* Cabecera del alimento */}
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleCol}>
              <View style={styles.badgesRow}>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryBadgeText}>{entry.category}</Text>
                </View>
                {entry.portionOrWeight && (
                  <View style={styles.weightBadge}>
                    <Ionicons
                      name="scale-outline"
                      size={12}
                      color={AppleTheme.colors.textSecondary}
                    />
                    <Text style={styles.weightBadgeText}>{entry.portionOrWeight}</Text>
                  </View>
                )}
                {entry.mode && (
                  <View
                    style={[
                      styles.modeBadge,
                      entry.mode === 'Directa'
                        ? styles.modeBadgeDirecta
                        : styles.modeBadgeIndirecta,
                    ]}>
                    <Text
                      style={[
                        styles.modeBadgeText,
                        entry.mode === 'Directa'
                          ? styles.modeBadgeTextDirecta
                          : styles.modeBadgeTextIndirecta,
                      ]}>
                      {entry.mode === 'Directa'
                        ? 'Directa · Servir'
                        : 'Indirecta · Conservable'}
                    </Text>
                  </View>
                )}
                {entry.searRecommended && (
                  <View style={styles.searBadge}>
                    <Ionicons name="flame" size={11} color={AppleTheme.colors.tempMidText} />
                    <Text style={styles.searBadgeText}>Marcado Maillard</Text>
                  </View>
                )}
              </View>

              <Text style={styles.entryName}>{entry.name}</Text>
            </View>
          </View>

          {/* Opciones de Temperatura y Tiempo */}
          <View style={styles.optionsContainer}>
            {hasMultipleOptions && (
              <View style={styles.optionsHeaderRow}>
                <Ionicons
                  name="git-branch-outline"
                  size={13}
                  color={AppleTheme.colors.textSecondary}
                />
                <Text style={styles.optionsHeaderTitle}>
                  Alternativas de cocción equivalentes:
                </Text>
              </View>
            )}

            <View
              style={[
                styles.optionsGrid,
                hasMultipleOptions && styles.optionsGridMultiple,
              ]}>
              {entry.options.map((opt, oIdx) => {
                const isLowTemp = opt.temperatureC < 65;
                const isHighTemp = opt.temperatureC >= 85;

                return (
                  <ApplePressable
                    key={oIdx}
                    scaleTo={0.97}
                    accessibilityRole="button"
                    accessibilityLabel={`${entry.name}, ${opt.temperatureC} grados, ${opt.time}`}
                    onPress={() =>
                      handleSelectOption(entry.name, opt.temperatureC, opt.time)
                    }
                    style={[
                      styles.optionCard,
                      hasMultipleOptions && styles.optionCardMultiple,
                    ]}>
                    <View style={styles.optionTopRow}>
                      {hasMultipleOptions && (
                        <Text style={styles.optionLabel}>Opción {oIdx + 1}</Text>
                      )}
                      <View
                        style={[
                          styles.tempCircle,
                          isLowTemp
                            ? styles.tempCircleLow
                            : isHighTemp
                            ? styles.tempCircleHigh
                            : styles.tempCircleMid,
                        ]}>
                        <Ionicons
                          name="thermometer-outline"
                          size={13}
                          color={
                            isLowTemp
                              ? AppleTheme.colors.tempLowText
                              : isHighTemp
                              ? AppleTheme.colors.tempHighText
                              : AppleTheme.colors.tempMidText
                          }
                        />
                        <Text
                          style={[
                            styles.tempValue,
                            isLowTemp
                              ? styles.tempValueLow
                              : isHighTemp
                              ? styles.tempValueHigh
                              : styles.tempValueMid,
                          ]}>
                          {opt.temperatureC} °C
                        </Text>
                      </View>
                    </View>

                    <View style={styles.timeRow}>
                      <Ionicons
                        name="timer-outline"
                        size={15}
                        color={AppleTheme.colors.textPrimary}
                      />
                      <Text style={styles.timeValue}>{opt.time}</Text>
                    </View>

                    {opt.notes && <Text style={styles.optionNotes}>{opt.notes}</Text>}
                  </ApplePressable>
                );
              })}
            </View>
          </View>

          {/* Notas culinarias del chef */}
          {entry.notes && (
            <View style={styles.notesBox}>
              <Ionicons name="sparkles" size={13} color={AppleTheme.colors.accentWarm} />
              <Text style={styles.notesText}>{entry.notes}</Text>
            </View>
          )}
        </View>
      );
    },
    [handleSelectOption]
  );

  const listHeader = useMemo(
    () => (
      <View>
        {topHeader}

        {/* Header Rocook */}
        <View style={styles.header}>
          {showHeaderBack && onBack && (
            <ApplePressable
              onPress={onBack}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Volver atrás"
              style={styles.backBtn}
              scaleTo={0.94}>
              <Ionicons name="chevron-back" size={20} color={AppleTheme.colors.textPrimary} />
              <Text style={styles.backBtnText}>Volver</Text>
            </ApplePressable>
          )}

          <View style={styles.rocookBadgeRow}>
            <View style={styles.rocookBadge}>
              <Text style={styles.rocookBadgeText}>ROCOOK BY EL CELLER DE CAN ROCA</Text>
            </View>
            <View style={styles.itemsCountBadge}>
              <Text style={styles.itemsCountBadgeText}>{RONER_ENTRIES.length} Guías</Text>
            </View>
          </View>

          <Text style={styles.title}>Tabla Maestra de Tiempos y Cocciones</Text>
          <Text style={styles.subtitle}>
            Tiempos, temperaturas y técnicas de cocción al vacío calibradas por Joan Roca para resultados de tres estrellas Michelin.
          </Text>
        </View>

        {/* Banner 4 Reglas Fundamentales (Colapsable con Reanimated) */}
        <View>
          <ApplePressable
            onPress={toggleRules}
            scaleTo={0.99}
            accessibilityRole="button"
            accessibilityState={{ expanded: showRules }}
            accessibilityLabel="4 Reglas de Oro de Cocción Rocook"
            style={styles.rulesAccordionBtn}>
            <View style={styles.rulesBtnLeft}>
              <Ionicons name="sparkles" size={17} color={AppleTheme.colors.accentWarm} />
              <View style={{ flex: 1 }}>
                <Text style={styles.rulesBtnTitle}>4 Reglas de Oro de Cocción Rocook</Text>
                <Text style={styles.rulesBtnSubtitle}>
                  {showRules
                    ? 'Toca para contraer'
                    : '5 °C de partida, Maillard, medio líquido y opciones'}
                </Text>
              </View>
            </View>
            <AnimatedChevron expanded={showRules} size={18} color={AppleTheme.colors.textSecondary} />
          </ApplePressable>

          {showRules && (
            <Animated.View
              entering={reducedMotion ? FadeIn.duration(150) : FadeInDown.duration(220)}
              exiting={reducedMotion ? undefined : FadeOutUp.duration(160)}
              style={styles.rulesContentBox}>
              {ROCOOK_RULES.map((rule, idx) => (
                <View key={rule.id} style={[styles.ruleItem, idx > 0 && styles.ruleItemBorder]}>
                  <View style={styles.ruleIconCircle}>
                    <Ionicons
                      name={rule.iconName as keyof typeof Ionicons.glyphMap}
                      size={16}
                      color={AppleTheme.colors.accentWarm}
                    />
                  </View>
                  <View style={styles.ruleTextContainer}>
                    <Text style={styles.ruleItemTitle}>{rule.title}</Text>
                    <Text style={styles.ruleItemDetail}>{rule.detail}</Text>
                  </View>
                </View>
              ))}
            </Animated.View>
          )}
        </View>

        {/* Buscador */}
        <View style={styles.searchWrapper}>
          <Ionicons name="search-outline" size={18} color={AppleTheme.colors.textTertiary} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Buscar solomillo, pulpo, bacalao, 65 °C, alcachofa..."
            placeholderTextColor={AppleTheme.colors.textTertiary}
            accessibilityLabel="Buscar en tabla Roner"
            style={styles.searchInput}
          />
          {search.length > 0 && (
            <ApplePressable
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Limpiar búsqueda de tabla Roner"
              onPress={() => {
                AppleHaptics.light();
                setSearch('');
              }}>
              <Ionicons name="close-circle" size={18} color={AppleTheme.colors.textTertiary} />
            </ApplePressable>
          )}
        </View>

        {/* Selector de Categorías */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesRow}>
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.value;
            const count = categoryCounts[cat.value] || 0;
            return (
              <ApplePressable
                key={cat.value}
                scaleTo={0.95}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => {
                  AppleHaptics.selection();
                  setSelectedCategory(cat.value);
                  if (cat.value !== 'Carnes') {
                    setMeatFilter('Todas');
                  }
                }}
                style={[styles.categoryPill, active && styles.categoryPillActive]}>
                <View style={styles.categoryIconBox}>
                  <Ionicons
                    name={cat.icon}
                    size={14}
                    color={active ? '#FFFFFF' : AppleTheme.colors.textSecondary}
                  />
                </View>
                <Text style={[styles.categoryPillText, active && styles.categoryPillTextActive]}>
                  {cat.label}
                </Text>
                <View style={[styles.countTag, active && styles.countTagActive]}>
                  <Text style={[styles.countTagText, active && styles.countTagTextActive]}>
                    {count}
                  </Text>
                </View>
              </ApplePressable>
            );
          })}
        </ScrollView>

        {/* Subfiltro de Carnes */}
        {(selectedCategory === 'Carnes' || (selectedCategory === 'Todas' && !search)) && (
          <View style={styles.subfilterRow}>
            {(['Todas', 'Directas', 'Indirectas'] as RonerMeatFilter[]).map((filter) => {
              const active = meatFilter === filter;
              const label =
                filter === 'Todas'
                  ? 'Todas'
                  : filter === 'Directas'
                  ? 'Directas (Servir)'
                  : 'Indirectas (Conservar)';
              return (
                <ApplePressable
                  key={filter}
                  scaleTo={0.96}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  onPress={() => {
                    AppleHaptics.selection();
                    setMeatFilter(filter);
                  }}
                  style={[styles.subfilterPill, active && styles.subfilterPillActive]}>
                  <Text
                    numberOfLines={1}
                    style={[styles.subfilterText, active && styles.subfilterTextActive]}>
                    {label}
                  </Text>
                </ApplePressable>
              );
            })}
          </View>
        )}
      </View>
    ),
    [
      categoryCounts,
      meatFilter,
      onBack,
      reducedMotion,
      search,
      selectedCategory,
      showHeaderBack,
      showRules,
      toggleRules,
      topHeader,
    ]
  );

  const listEmpty = useMemo(
    () => (
      <View style={styles.emptyContainer}>
        <Ionicons name="water-outline" size={38} color={AppleTheme.colors.textTertiary} />
        <Text style={styles.emptyTitle}>Sin resultados en la tabla</Text>
        <Text style={styles.emptySubtitle}>
          {'Prueba con otro término como "pulpo", "55", "solomillo" o limpia los filtros.'}
        </Text>
        {hasActiveFilters && (
          <ApplePressable
            scaleTo={0.96}
            accessibilityRole="button"
            accessibilityLabel="Limpiar filtros de la tabla Roner"
            onPress={handleResetFilters}
            style={styles.emptyResetBtn}>
            <Text style={styles.emptyResetText}>Limpiar filtros</Text>
          </ApplePressable>
        )}
      </View>
    ),
    [handleResetFilters, hasActiveFilters]
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredEntries}
        keyExtractor={(item) => item.id}
        renderItem={renderEntryCard}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={listEmpty}
        contentContainerStyle={[
          styles.listContent,
          { paddingHorizontal: contentPaddingHorizontal },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={7}
        removeClippedSubviews={Platform.OS === 'android'}
      />

      {/* Toast flotante (sin layout shift) */}
      {copiedNotification && (
        <Animated.View
          pointerEvents="none"
          entering={reducedMotion ? FadeIn.duration(150) : FadeInDown.duration(220)}
          exiting={reducedMotion ? undefined : FadeOutDown.duration(180)}
          style={styles.floatingToastWrap}>
          <View style={styles.notificationToast}>
            <Ionicons name="checkmark-circle" size={18} color={AppleTheme.colors.successText} />
            <Text style={styles.notificationToastText} numberOfLines={2}>
              Parámetro Roner:{' '}
              <Text style={styles.notificationToastBold}>{copiedNotification}</Text>
            </Text>
          </View>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  listContent: {
    width: '100%',
    maxWidth: AppleTheme.layout.maxContentWidth,
    alignSelf: 'center',
    paddingTop: 14,
    paddingBottom: 68,
  },
  header: {
    marginBottom: 14,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    minHeight: 36,
    gap: 4,
    alignSelf: 'flex-start',
  },
  backBtnText: {
    fontSize: 14.5,
    fontWeight: '600',
    color: AppleTheme.colors.textPrimary,
  },
  rocookBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  rocookBadge: {
    backgroundColor: AppleTheme.colors.surfaceTint,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: AppleTheme.radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: AppleTheme.colors.borderTint,
  },
  rocookBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: AppleTheme.colors.goldText,
    letterSpacing: 0.6,
  },
  itemsCountBadge: {
    backgroundColor: AppleTheme.colors.surfaceSubtle,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: AppleTheme.radius.pill,
  },
  itemsCountBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: AppleTheme.colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  title: {
    fontFamily: AppleTheme.fonts.displayBold,
    fontSize: 28,
    color: AppleTheme.colors.textPrimary,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: AppleTheme.colors.textSecondary,
    marginTop: 4,
    lineHeight: 20,
  },
  rulesAccordionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: AppleTheme.colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: AppleTheme.radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: AppleTheme.colors.border,
    marginBottom: 12,
    ...AppleTheme.shadow.card,
  },
  rulesBtnLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  rulesBtnTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: AppleTheme.colors.textPrimary,
    letterSpacing: -0.2,
  },
  rulesBtnSubtitle: {
    fontSize: 12,
    color: AppleTheme.colors.textSecondary,
    marginTop: 1,
  },
  rulesContentBox: {
    backgroundColor: AppleTheme.colors.surface,
    borderRadius: AppleTheme.radius.md,
    padding: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: AppleTheme.colors.border,
    marginBottom: 14,
    ...AppleTheme.shadow.card,
  },
  ruleItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 10,
  },
  ruleItemBorder: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: AppleTheme.colors.border,
  },
  ruleIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: AppleTheme.colors.accentWarmSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ruleTextContainer: {
    flex: 1,
  },
  ruleItemTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: AppleTheme.colors.textPrimary,
    marginBottom: 2,
  },
  ruleItemDetail: {
    fontSize: 12.5,
    color: AppleTheme.colors.textSecondary,
    lineHeight: 17.5,
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppleTheme.colors.surface,
    borderRadius: AppleTheme.radius.md,
    paddingHorizontal: 14,
    height: 46,
    gap: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: AppleTheme.colors.border,
    marginBottom: 12,
    ...AppleTheme.shadow.card,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    fontSize: 14.5,
    color: AppleTheme.colors.textPrimary,
    paddingVertical: 0,
  },
  categoriesRow: {
    gap: 8,
    paddingBottom: 10,
    alignItems: 'center',
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppleTheme.colors.surface,
    paddingHorizontal: 12,
    minHeight: 36,
    borderRadius: AppleTheme.radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: AppleTheme.colors.border,
    gap: 6,
  },
  categoryPillActive: {
    backgroundColor: AppleTheme.colors.textPrimary,
    borderColor: AppleTheme.colors.textPrimary,
  },
  categoryIconBox: {
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryPillText: {
    fontSize: 12.5,
    lineHeight: 16,
    fontWeight: '600',
    color: AppleTheme.colors.textPrimary,
    textAlign: 'center',
  },
  categoryPillTextActive: {
    color: '#FFFFFF',
  },
  countTag: {
    backgroundColor: AppleTheme.colors.surfaceSubtle,
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countTagActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  countTagText: {
    fontSize: 10.5,
    lineHeight: 13,
    fontWeight: '700',
    color: AppleTheme.colors.textSecondary,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  countTagTextActive: {
    color: '#FFFFFF',
  },
  subfilterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
    marginTop: 2,
  },
  subfilterPill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    minHeight: 34,
    borderRadius: AppleTheme.radius.pill,
    backgroundColor: AppleTheme.colors.surfaceSubtle,
  },
  subfilterPillActive: {
    backgroundColor: AppleTheme.colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: AppleTheme.colors.borderStrong,
  },
  subfilterText: {
    fontSize: 11.5,
    lineHeight: 14,
    fontWeight: '600',
    color: AppleTheme.colors.textSecondary,
    textAlign: 'center',
  },
  subfilterTextActive: {
    color: AppleTheme.colors.textPrimary,
    fontWeight: '700',
  },
  floatingToastWrap: {
    position: 'absolute',
    left: AppleTheme.spacing.lg,
    right: AppleTheme.spacing.lg,
    bottom: 16,
    alignItems: 'center',
    zIndex: 100,
  },
  notificationToast: {
    width: '100%',
    maxWidth: 480,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: AppleTheme.colors.successSoft,
    borderWidth: 1,
    borderColor: AppleTheme.colors.successBorder,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: AppleTheme.radius.md,
    ...AppleTheme.shadow.floating,
  },
  notificationToastText: {
    fontSize: 13,
    color: AppleTheme.colors.successText,
    flex: 1,
    fontVariant: ['tabular-nums'],
  },
  notificationToastBold: {
    fontWeight: '700',
  },
  emptyContainer: {
    paddingVertical: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: AppleTheme.colors.textPrimary,
  },
  emptySubtitle: {
    fontSize: 13.5,
    color: AppleTheme.colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 24,
    lineHeight: 19,
  },
  emptyResetBtn: {
    marginTop: 6,
    paddingHorizontal: 18,
    minHeight: 40,
    justifyContent: 'center',
    borderRadius: AppleTheme.radius.pill,
    backgroundColor: AppleTheme.colors.textPrimary,
  },
  emptyResetText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  card: {
    backgroundColor: AppleTheme.colors.surface,
    borderRadius: AppleTheme.radius.lg,
    padding: 16,
    marginBottom: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: AppleTheme.colors.border,
    ...AppleTheme.shadow.card,
  },
  cardHeader: {
    marginBottom: 12,
  },
  cardTitleCol: {
    gap: 6,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    alignItems: 'center',
  },
  categoryBadge: {
    backgroundColor: AppleTheme.colors.surfaceSubtle,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: AppleTheme.radius.xs,
  },
  categoryBadgeText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: AppleTheme.colors.textSecondary,
  },
  weightBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: AppleTheme.colors.surfaceTint,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: AppleTheme.radius.xs,
  },
  weightBadgeText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: AppleTheme.colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  modeBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: AppleTheme.radius.xs,
  },
  modeBadgeDirecta: {
    backgroundColor: AppleTheme.colors.accentWarmSoft,
  },
  modeBadgeIndirecta: {
    backgroundColor: AppleTheme.colors.modeIndirectBg,
  },
  modeBadgeText: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  modeBadgeTextDirecta: {
    color: AppleTheme.colors.tempMidText,
  },
  modeBadgeTextIndirecta: {
    color: AppleTheme.colors.modeIndirectText,
  },
  searBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: AppleTheme.colors.tempMidBg,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: AppleTheme.radius.xs,
  },
  searBadgeText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: AppleTheme.colors.tempMidText,
  },
  entryName: {
    fontFamily: AppleTheme.fonts.display,
    fontSize: 18,
    color: AppleTheme.colors.textPrimary,
    letterSpacing: -0.3,
  },
  optionsContainer: {
    gap: 8,
  },
  optionsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  optionsHeaderTitle: {
    fontSize: 11.5,
    fontWeight: '600',
    color: AppleTheme.colors.textSecondary,
  },
  optionsGrid: {
    flexDirection: 'column',
    gap: 8,
  },
  optionsGridMultiple: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  optionCard: {
    backgroundColor: AppleTheme.colors.background,
    borderRadius: AppleTheme.radius.md,
    padding: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: AppleTheme.colors.border,
    gap: 6,
  },
  optionCardMultiple: {
    flex: 1,
    minWidth: '47%',
  },
  optionTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    color: AppleTheme.colors.textTertiary,
    textTransform: 'uppercase',
  },
  tempCircle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: AppleTheme.radius.pill,
  },
  tempCircleLow: {
    backgroundColor: AppleTheme.colors.tempLowBg,
  },
  tempCircleMid: {
    backgroundColor: AppleTheme.colors.tempMidBg,
  },
  tempCircleHigh: {
    backgroundColor: AppleTheme.colors.tempHighBg,
  },
  tempValue: {
    fontSize: 13.5,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  tempValueLow: {
    color: AppleTheme.colors.tempLowText,
  },
  tempValueMid: {
    color: AppleTheme.colors.tempMidText,
  },
  tempValueHigh: {
    color: AppleTheme.colors.tempHighText,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timeValue: {
    fontSize: 16,
    fontWeight: '700',
    color: AppleTheme.colors.textPrimary,
    letterSpacing: -0.2,
    fontVariant: ['tabular-nums'],
  },
  optionNotes: {
    fontSize: 11.5,
    color: AppleTheme.colors.textSecondary,
    lineHeight: 16,
  },
  notesBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: AppleTheme.colors.surfaceTint,
    padding: 10,
    borderRadius: AppleTheme.radius.sm,
    marginTop: 10,
  },
  notesText: {
    fontSize: 12.5,
    color: AppleTheme.colors.noteText,
    lineHeight: 17,
    flex: 1,
  },
});
