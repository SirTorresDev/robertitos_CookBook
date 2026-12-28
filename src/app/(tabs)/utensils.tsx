import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOutUp,
  LinearTransition,
  useReducedMotion,
} from 'react-native-reanimated';
import { useCookBookStore } from '@/store/useCookBookStore';
import {
  KitchenUtensil,
  UtensilCategory,
  UtensilPriority,
} from '@/types/cookbook';
import { AppleTheme, AppleSprings } from '@/constants/appleTheme';
import { ApplePressable } from '@/components/ApplePressable';
import {
  AnimatedProgressBar,
  CrossfadeIcon,
  PulseConfirmView,
} from '@/components/InteractionCraft';
import { SegmentedControl } from '@/components/SegmentedControl';
import { AppleHaptics } from '@/core/haptics';

type FilterMode = 'pending' | 'acquired' | 'all';

const PRIORITIES: UtensilPriority[] = ['Necesito', 'Capricho Chef', 'Básico'];
const CATEGORIES: Exclude<UtensilCategory, 'Todos'>[] = [
  'Precisión y Sous-Vide',
  'Molecular y Sifones',
  'Sartenes y Cocción',
  'Cuchillería y Corte',
  'Repostería y Acabado',
];

export default function UtensilsScreen() {
  const reducedMotion = useReducedMotion();
  const utensils = useCookBookStore((s) => s.utensils);
  const toggleUtensilAcquired = useCookBookStore((s) => s.toggleUtensilAcquired);
  const addUtensil = useCookBookStore((s) => s.addUtensil);
  const deleteUtensil = useCookBookStore((s) => s.deleteUtensil);

  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [showAddForm, setShowAddForm] = useState(false);

  // Estado formulario rápido
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState(false);
  const [usedFor, setUsedFor] = useState('');
  const [estimatedPrice, setEstimatedPrice] = useState('');
  const [priority, setPriority] = useState<UtensilPriority>('Necesito');
  const [category, setCategory] = useState<Exclude<UtensilCategory, 'Todos'>>(
    'Precisión y Sous-Vide'
  );

  const handleDeleteUtensil = (item: KitchenUtensil) => {
    AppleHaptics.medium();

    const doDelete = async () => {
      AppleHaptics.success();
      await deleteUtensil(item.id);
    };

    if (Platform.OS === 'web') {
      const ok =
        typeof window !== 'undefined'
          ? window.confirm(
              `¿Estás seguro de que quieres eliminar "${item.name}" de tus utensilios?`
            )
          : true;
      if (ok) void doDelete();
    } else {
      Alert.alert(
        '¿Eliminar utensilio?',
        `¿Estás seguro de que quieres borrar "${item.name}" de tus utensilios?`,
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Sí, eliminar',
            style: 'destructive',
            onPress: () => void doDelete(),
          },
        ]
      );
    }
  };

  const stats = useMemo(() => {
    const total = utensils.length;
    const owned = utensils.filter((u) => u.acquired).length;
    const pending = total - owned;
    return { total, owned, pending };
  }, [utensils]);

  const filteredUtensils = useMemo(() => {
    return utensils.filter((u) => {
      if (filterMode === 'pending') return !u.acquired;
      if (filterMode === 'acquired') return u.acquired;
      return true;
    });
  }, [utensils, filterMode]);

  const handleCreateUtensil = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setNameError(true);
      AppleHaptics.medium();
      return;
    }
    AppleHaptics.success();
    const newItem: KitchenUtensil = {
      id: `ut-${Date.now()}`,
      name: trimmed,
      category,
      priority,
      usedFor: usedFor.trim() || 'Equipamiento para mi cocina técnica',
      estimatedPrice: estimatedPrice.trim() || undefined,
      acquired: false,
      createdAt: new Date().toISOString(),
    };
    await addUtensil(newItem);
    setName('');
    setNameError(false);
    setUsedFor('');
    setEstimatedPrice('');
    setShowAddForm(false);
  };

  const progressRatio = stats.total > 0 ? stats.owned / stats.total : 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        {/* Cabecera */}
        <Animated.View
          entering={reducedMotion ? FadeIn.duration(160) : FadeInDown.duration(280)}
          style={styles.header}>
          <View style={styles.headerTopRow}>
            <Text style={styles.eyebrow}>EQUIPAMIENTO TÉCNICO</Text>
            <ApplePressable
              scaleTo={0.94}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              accessibilityRole="button"
              accessibilityLabel={showAddForm ? 'Cerrar formulario' : 'Añadir utensilio'}
              onPress={() => {
                AppleHaptics.selection();
                setNameError(false);
                setShowAddForm((v) => !v);
              }}
              style={styles.newBtn}>
              <CrossfadeIcon
                name={showAddForm ? 'close' : 'add'}
                size={16}
                color="#FFFFFF"
              />
              <Text style={styles.newBtnText}>
                {showAddForm ? 'Cerrar' : 'Añadir Utensilio'}
              </Text>
            </ApplePressable>
          </View>

          <Text style={styles.title}>Checklist de Utensilios</Text>
          <Text style={styles.subtitle}>
            Marca lo que ya tienes en tu cocina y anota lo que necesitas o quieres comprar.
          </Text>
        </Animated.View>

        {/* Tarjeta de Resumen / Progreso */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryStatsRow}>
            <View>
              <Text style={styles.summaryBigNumber}>
                {stats.owned} <Text style={styles.summarySlash}>/ {stats.total}</Text>
              </Text>
              <Text style={styles.summaryLabel}>Utensilios en mi cocina</Text>
            </View>

            <View style={styles.pendingBadge}>
              <Text style={styles.pendingBadgeText}>
                {stats.pending} por conseguir
              </Text>
            </View>
          </View>

          <AnimatedProgressBar progress={progressRatio} />
        </View>

        {/* Formulario Rápido Desplegable */}
        {showAddForm && (
          <Animated.View
            entering={reducedMotion ? FadeIn.duration(150) : FadeInDown.duration(220)}
            exiting={reducedMotion ? undefined : FadeOutUp.duration(180)}
            style={styles.formCard}>
            <Text style={styles.formTitle}>Nuevo Utensilio que Quiero / Necesito</Text>

            <Text style={styles.miniLabel}>Nombre del utensilio *</Text>
            <TextInput
              value={name}
              onChangeText={(txt) => {
                setName(txt);
                if (txt.trim()) setNameError(false);
              }}
              placeholder="Ej. Mandolina Japonesa Benriner, Roner, Sifón..."
              placeholderTextColor={AppleTheme.colors.textTertiary}
              accessibilityLabel="Nombre del utensilio"
              style={[styles.input, nameError && styles.inputError]}
            />
            {nameError && (
              <Text style={styles.errorText}>
                Introduce el nombre del utensilio para guardarlo.
              </Text>
            )}

            <View style={styles.rowInputs}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.miniLabel}>Uso o receta</Text>
                <TextInput
                  value={usedFor}
                  onChangeText={setUsedFor}
                  placeholder="¿Para qué técnica?"
                  placeholderTextColor={AppleTheme.colors.textTertiary}
                  accessibilityLabel="Uso o técnica del utensilio"
                  style={styles.input}
                />
              </View>
              <View style={{ width: 118 }}>
                <Text style={styles.miniLabel}>Precio est.</Text>
                <TextInput
                  value={estimatedPrice}
                  onChangeText={setEstimatedPrice}
                  placeholder="Ej. 45 €"
                  placeholderTextColor={AppleTheme.colors.textTertiary}
                  accessibilityLabel="Precio estimado"
                  style={styles.input}
                />
              </View>
            </View>

            <Text style={styles.miniLabel}>Prioridad</Text>
            <View style={styles.chipsWrap}>
              {PRIORITIES.map((p) => {
                const active = priority === p;
                return (
                  <ApplePressable
                    key={p}
                    scaleTo={0.95}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                    onPress={() => {
                      AppleHaptics.selection();
                      setPriority(p);
                    }}
                    style={[styles.chip, active && styles.chipActive]}>
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {p}
                    </Text>
                  </ApplePressable>
                );
              })}
            </View>

            <Text style={styles.miniLabel}>Categoría</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
              {CATEGORIES.map((c) => {
                const active = category === c;
                return (
                  <ApplePressable
                    key={c}
                    scaleTo={0.95}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                    onPress={() => {
                      AppleHaptics.selection();
                      setCategory(c);
                    }}
                    style={[styles.chip, active && styles.chipActive]}>
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {c}
                    </Text>
                  </ApplePressable>
                );
              })}
            </ScrollView>

            <ApplePressable
              scaleTo={0.97}
              accessibilityRole="button"
              accessibilityLabel="Guardar utensilio en checklist"
              onPress={handleCreateUtensil}
              style={styles.saveBtn}>
              <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />
              <Text style={styles.saveBtnText}>Guardar en mi Checklist</Text>
            </ApplePressable>
          </Animated.View>
        )}

        {/* Selector Segmentado Unificado */}
        <SegmentedControl
          variant="rounded"
          options={[
            { key: 'all', label: 'Todos', badge: stats.total },
            { key: 'pending', label: 'Necesito', badge: stats.pending },
            { key: 'acquired', label: 'Ya tengo', badge: stats.owned },
          ]}
          value={filterMode}
          onChange={setFilterMode}
          style={styles.segmentWrap}
        />

        {/* Lista Interactiva de Utensilios */}
        <View style={styles.list}>
          {filteredUtensils.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons
                name="checkbox-outline"
                size={32}
                color={AppleTheme.colors.textTertiary}
              />
              <Text style={styles.emptyTitle}>
                {filterMode === 'pending'
                  ? '¡Ya tienes todo tu equipamiento!'
                  : 'No hay utensilios en esta vista'}
              </Text>
              <ApplePressable
                scaleTo={0.96}
                accessibilityRole="button"
                accessibilityLabel="Ver todos los utensilios"
                onPress={() => {
                  AppleHaptics.selection();
                  setFilterMode('all');
                }}
                style={styles.emptyBtn}>
                <Text style={styles.emptyBtnText}>Ver todos los utensilios</Text>
              </ApplePressable>
            </View>
          ) : (
            filteredUtensils.map((item, idx) => (
              <Animated.View
                key={item.id}
                entering={
                  reducedMotion
                    ? FadeIn.duration(150)
                    : FadeInDown.delay(Math.min(idx * 35, 180)).duration(240)
                }
                layout={
                  reducedMotion
                    ? undefined
                    : LinearTransition.springify()
                        .damping(AppleSprings.smooth.damping!)
                        .stiffness(AppleSprings.smooth.stiffness!)
                }>
                <View
                  style={[styles.itemCard, item.acquired && styles.itemCardOwned]}>
                  <ApplePressable
                    scaleTo={0.985}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: item.acquired }}
                    accessibilityLabel={`${item.name}, ${item.acquired ? 'adquirido' : 'pendiente'}`}
                    onPress={() => {
                      AppleHaptics.medium();
                      toggleUtensilAcquired(item.id);
                    }}
                    style={styles.itemMainTouchArea}>
                    <View style={styles.checkCol}>
                      <PulseConfirmView
                        active={item.acquired}
                        haloColor={AppleTheme.colors.successSoft}>
                        <Ionicons
                          name={item.acquired ? 'checkmark-circle' : 'ellipse-outline'}
                          size={26}
                          color={
                            item.acquired
                              ? AppleTheme.colors.success
                              : AppleTheme.colors.textTertiary
                          }
                        />
                      </PulseConfirmView>
                    </View>

                    <View style={styles.itemBody}>
                      <View style={styles.itemMetaRow}>
                        <View
                          style={[
                            styles.priorityPill,
                            !item.acquired && item.priority === 'Necesito' && styles.priorityNeed,
                            !item.acquired &&
                              item.priority === 'Capricho Chef' &&
                              styles.priorityWish,
                            item.acquired && styles.priorityOwned,
                          ]}>
                          <Text
                            style={[
                              styles.priorityText,
                              !item.acquired &&
                                item.priority === 'Necesito' && {
                                  color: AppleTheme.colors.accentWarmText,
                                },
                              !item.acquired &&
                                item.priority === 'Capricho Chef' && {
                                  color: AppleTheme.colors.warningText,
                                },
                              item.acquired && {
                                color: AppleTheme.colors.successText,
                              },
                            ]}>
                            {item.acquired ? 'En mi cocina' : item.priority}
                          </Text>
                        </View>

                        <Text style={styles.categoryText}>{item.category}</Text>
                        {item.estimatedPrice && (
                          <Text style={styles.priceText}>{item.estimatedPrice}</Text>
                        )}
                      </View>

                      <Text
                        style={[
                          styles.itemTitle,
                          item.acquired && styles.itemTitleOwned,
                        ]}>
                        {item.name}
                      </Text>
                      <Text style={styles.itemUsedFor}>{item.usedFor}</Text>
                    </View>
                  </ApplePressable>

                  <ApplePressable
                    scaleTo={0.88}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    accessibilityRole="button"
                    accessibilityLabel={`Eliminar ${item.name}`}
                    onPress={() => handleDeleteUtensil(item)}
                    style={styles.deleteBtn}>
                    <Ionicons
                      name="trash-outline"
                      size={18}
                      color={AppleTheme.colors.dangerText}
                    />
                  </ApplePressable>
                </View>
              </Animated.View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: AppleTheme.colors.background,
  },
  container: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: AppleTheme.layout.maxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: AppleTheme.spacing.xl,
    paddingTop: 14,
    paddingBottom: 42,
  },
  header: {
    marginBottom: 16,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    color: AppleTheme.colors.accentWarmText,
    letterSpacing: 0.8,
  },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: AppleTheme.colors.textPrimary,
    paddingHorizontal: 13,
    minHeight: 34,
    borderRadius: AppleTheme.radius.pill,
  },
  newBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '600',
  },
  title: {
    fontFamily: AppleTheme.fonts.displayBold,
    fontSize: 31,
    color: AppleTheme.colors.textPrimary,
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: 14.5,
    color: AppleTheme.colors.textSecondary,
    marginTop: 4,
    lineHeight: 21,
  },
  summaryCard: {
    backgroundColor: AppleTheme.colors.surface,
    borderRadius: AppleTheme.radius.lg,
    padding: 18,
    marginBottom: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: AppleTheme.colors.border,
    ...AppleTheme.shadow.card,
  },
  summaryStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  summaryBigNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: AppleTheme.colors.textPrimary,
    letterSpacing: -0.6,
    fontVariant: ['tabular-nums'],
  },
  summarySlash: {
    fontSize: 18,
    fontWeight: '500',
    color: AppleTheme.colors.textTertiary,
  },
  summaryLabel: {
    fontSize: 13,
    color: AppleTheme.colors.textSecondary,
    marginTop: 2,
  },
  pendingBadge: {
    backgroundColor: AppleTheme.colors.accentWarmSoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: AppleTheme.radius.pill,
  },
  pendingBadgeText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: AppleTheme.colors.accentWarmText,
    fontVariant: ['tabular-nums'],
  },
  formCard: {
    backgroundColor: AppleTheme.colors.surface,
    borderRadius: AppleTheme.radius.lg,
    padding: 18,
    marginBottom: 18,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: AppleTheme.colors.borderStrong,
    gap: 8,
    ...AppleTheme.shadow.card,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: AppleTheme.colors.textPrimary,
    marginBottom: 2,
  },
  input: {
    backgroundColor: AppleTheme.colors.background,
    borderRadius: AppleTheme.radius.sm,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 14.5,
    color: AppleTheme.colors.textPrimary,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: AppleTheme.colors.border,
    minWidth: 0,
    maxWidth: '100%',
  },
  inputError: {
    borderColor: AppleTheme.colors.danger,
    borderWidth: 1.5,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    color: AppleTheme.colors.dangerText,
    marginTop: -2,
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
    minWidth: 0,
  },
  miniLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: AppleTheme.colors.textSecondary,
    marginTop: 4,
    marginBottom: 3,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    minHeight: 34,
    justifyContent: 'center',
    borderRadius: AppleTheme.radius.pill,
    backgroundColor: AppleTheme.colors.pillBg,
  },
  chipActive: {
    backgroundColor: AppleTheme.colors.textPrimary,
  },
  chipText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: AppleTheme.colors.textSecondary,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  saveBtn: {
    marginTop: 8,
    backgroundColor: AppleTheme.colors.textPrimary,
    height: 46,
    borderRadius: AppleTheme.radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '700',
  },
  segmentWrap: {
    marginBottom: 16,
  },
  list: {
    gap: 12,
  },
  emptyCard: {
    backgroundColor: AppleTheme.colors.surface,
    borderRadius: AppleTheme.radius.lg,
    padding: 28,
    alignItems: 'center',
    gap: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: AppleTheme.colors.border,
    ...AppleTheme.shadow.card,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: AppleTheme.colors.textPrimary,
    textAlign: 'center',
  },
  emptyBtn: {
    marginTop: 4,
    paddingHorizontal: 18,
    minHeight: 40,
    justifyContent: 'center',
    borderRadius: AppleTheme.radius.pill,
    backgroundColor: AppleTheme.colors.textPrimary,
  },
  emptyBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  itemCard: {
    backgroundColor: AppleTheme.colors.surface,
    borderRadius: AppleTheme.radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: AppleTheme.colors.border,
    ...AppleTheme.shadow.card,
  },
  itemMainTouchArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  itemCardOwned: {
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
  },
  checkCol: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemBody: {
    flex: 1,
  },
  itemMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 7,
    marginBottom: 4,
  },
  priorityPill: {
    backgroundColor: AppleTheme.colors.pillBg,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: AppleTheme.radius.xs,
  },
  priorityNeed: {
    backgroundColor: AppleTheme.colors.accentWarmSoft,
  },
  priorityWish: {
    backgroundColor: AppleTheme.colors.warningSoft,
  },
  priorityOwned: {
    backgroundColor: AppleTheme.colors.successSoft,
  },
  priorityText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: AppleTheme.colors.textSecondary,
  },
  categoryText: {
    fontSize: 11.5,
    color: AppleTheme.colors.textTertiary,
    fontWeight: '500',
  },
  priceText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: AppleTheme.colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: AppleTheme.colors.textPrimary,
    letterSpacing: -0.3,
  },
  itemTitleOwned: {
    textDecorationLine: 'line-through',
    color: AppleTheme.colors.textTertiary,
  },
  itemUsedFor: {
    fontSize: 13,
    color: AppleTheme.colors.textSecondary,
    marginTop: 3,
    lineHeight: 18.5,
  },
  deleteBtn: {
    width: 40,
    height: 40,
    borderRadius: AppleTheme.radius.pill,
    backgroundColor: AppleTheme.colors.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: AppleTheme.colors.dangerBorder,
    marginLeft: 4,
  },
});
