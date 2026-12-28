import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TextInput,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  FadeIn,
  FadeInDown,
  useReducedMotion,
} from 'react-native-reanimated';
import { useCookBookStore } from '@/store/useCookBookStore';
import { Recipe, RecipeCategory } from '@/types/cookbook';
import { AppleTheme } from '@/constants/appleTheme';
import { ApplePressable } from '@/components/ApplePressable';
import { PulseConfirmView } from '@/components/InteractionCraft';
import { AppleHaptics } from '@/core/haptics';
import { getRecipeImageSource } from '@/constants/recipeImages';

const CATEGORIES: RecipeCategory[] = [
  'Todos',
  'Pescados y Mariscos',
  'Carnes y Sous-Vide',
  'Arroces y Cremas',
  'Tapas y Croquetas',
  'Salsas',
  'Molecular y Espumas',
  'Postres y Dulces',
];

export default function RecipesScreen() {
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const recipes = useCookBookStore((s) => s.recipes);
  const toggleFavoriteRecipe = useCookBookStore((s) => s.toggleFavoriteRecipe);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<RecipeCategory>('Todos');
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const filteredRecipes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return recipes.filter((r) => {
      if (onlyFavorites && !r.isFavorite) return false;
      if (selectedCategory !== 'Todos' && r.category !== selectedCategory) return false;
      if (!q) return true;
      const inTitle = r.title.toLowerCase().includes(q);
      const inSub = r.subtitle.toLowerCase().includes(q);
      const inNote = r.chefNote.toLowerCase().includes(q);
      const inIng = r.ingredients.some((i) => i.name.toLowerCase().includes(q));
      return inTitle || inSub || inNote || inIng;
    });
  }, [recipes, search, selectedCategory, onlyFavorites]);

  const hasActiveFilters =
    onlyFavorites || selectedCategory !== 'Todos' || search.trim().length > 0;

  const handleResetFilters = useCallback(() => {
    AppleHaptics.selection();
    setSearch('');
    setSelectedCategory('Todos');
    setOnlyFavorites(false);
  }, []);

  const renderRecipeCard = useCallback(
    ({ item: recipe, index }: { item: Recipe; index: number }) => {
      const entering = reducedMotion
        ? FadeIn.duration(160)
        : FadeInDown.delay(Math.min(index * 40, 200)).duration(280);

      return (
        <Animated.View entering={entering} style={styles.cardOuter}>
          <ApplePressable
            scaleTo={0.98}
            accessibilityRole="button"
            accessibilityLabel={`${recipe.title}, ${recipe.category}, ${recipe.prepTimeMinutes} minutos`}
            onPress={() => {
              AppleHaptics.light();
              router.push(`/recipe/${recipe.id}`);
            }}
            style={styles.card}>
            <View style={styles.cardImageContainer}>
              <Image
                source={getRecipeImageSource(recipe)}
                style={styles.cardImage}
                contentFit="cover"
                transition={260}
              />
              <LinearGradient
                colors={['rgba(20, 14, 10, 0.36)', 'rgba(20, 14, 10, 0)']}
                style={styles.imageTopScrim}
                pointerEvents="none"
              />
              <View style={styles.imageTopBadges}>
                <View />

                <ApplePressable
                  scaleTo={0.88}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  accessibilityRole="button"
                  accessibilityLabel={
                    recipe.isFavorite
                      ? `Quitar ${recipe.title} de favoritas`
                      : `Añadir ${recipe.title} a favoritas`
                  }
                  accessibilityState={{ selected: recipe.isFavorite }}
                  onPress={(e) => {
                    e.stopPropagation();
                    AppleHaptics.medium();
                    toggleFavoriteRecipe(recipe.id);
                  }}
                  style={styles.heartButton}>
                  <PulseConfirmView
                    active={recipe.isFavorite}
                    haloColor={AppleTheme.colors.dangerSoft}>
                    <Ionicons
                      name={recipe.isFavorite ? 'heart' : 'heart-outline'}
                      size={18}
                      color={
                        recipe.isFavorite
                          ? AppleTheme.colors.danger
                          : AppleTheme.colors.textPrimary
                      }
                    />
                  </PulseConfirmView>
                </ApplePressable>
              </View>
            </View>

            <View style={styles.cardBody}>
              <View style={styles.metaTagsRow}>
                <Text style={styles.categoryTag}>{recipe.category.toUpperCase()}</Text>
                <View style={styles.dotSeparator} />
                <Text style={styles.difficultyTag}>{recipe.difficulty}</Text>
              </View>

              <Text style={styles.cardTitle}>{recipe.title}</Text>
              <Text style={styles.cardSubtitle} numberOfLines={2}>
                {recipe.subtitle}
              </Text>

              <View style={styles.cardFooter}>
                <View style={styles.footerItem}>
                  <Ionicons
                    name="time-outline"
                    size={15}
                    color={AppleTheme.colors.textSecondary}
                  />
                  <Text style={styles.footerText}>{recipe.prepTimeMinutes} min</Text>
                </View>

                <View style={styles.footerItem}>
                  <Ionicons
                    name="people-outline"
                    size={15}
                    color={AppleTheme.colors.textSecondary}
                  />
                  <Text style={styles.footerText}>{recipe.baseServings} pax</Text>
                </View>
              </View>
            </View>
          </ApplePressable>
        </Animated.View>
      );
    },
    [reducedMotion, router, toggleFavoriteRecipe]
  );

  const listHeader = useMemo(
    () => (
      <View>
        {/* Cabecera Editorial */}
        <Animated.View
          entering={reducedMotion ? FadeIn.duration(160) : FadeInDown.duration(280)}
          style={styles.header}>
          <View style={styles.headerTopRow}>
            <Text style={styles.headerEyebrow}>RECETARIO DE AUTOR</Text>

            <ApplePressable
              scaleTo={0.94}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              accessibilityRole="button"
              accessibilityLabel="Filtrar recetas favoritas"
              accessibilityState={{ selected: onlyFavorites }}
              onPress={() => {
                AppleHaptics.selection();
                setOnlyFavorites((v) => !v);
              }}
              style={[
                styles.favFilterBtn,
                onlyFavorites && styles.favFilterBtnActive,
              ]}>
              <Ionicons
                name={onlyFavorites ? 'heart' : 'heart-outline'}
                size={15}
                color={onlyFavorites ? '#FFFFFF' : AppleTheme.colors.textPrimary}
              />
              <Text
                style={[
                  styles.favFilterText,
                  onlyFavorites && styles.favFilterTextActive,
                ]}>
                Favoritas
              </Text>
            </ApplePressable>
          </View>

          <Text style={styles.brandTitle}>Recetas</Text>
          <Text style={styles.brandSubtitle}>
            Fundamentos, texturas, tiempos exactos y recetario paso a paso.
          </Text>
        </Animated.View>

        {/* Buscador */}
        <View style={styles.searchWrapper}>
          <Ionicons
            name="search-outline"
            size={18}
            color={AppleTheme.colors.textTertiary}
          />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Buscar plato, ingrediente, Roner, sifón..."
            placeholderTextColor={AppleTheme.colors.textTertiary}
            accessibilityLabel="Buscar recetas"
            style={styles.searchInput}
          />
          {search.length > 0 && (
            <ApplePressable
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Limpiar búsqueda"
              onPress={() => {
                AppleHaptics.light();
                setSearch('');
              }}>
              <Ionicons
                name="close-circle"
                size={18}
                color={AppleTheme.colors.textTertiary}
              />
            </ApplePressable>
          )}
        </View>

        {/* Categorías Deslizables */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesRow}>
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <ApplePressable
                key={cat}
                scaleTo={0.95}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => {
                  AppleHaptics.selection();
                  setSelectedCategory(cat);
                }}
                style={[styles.categoryPill, active && styles.categoryPillActive]}>
                <Text
                  style={[
                    styles.categoryPillText,
                    active && styles.categoryPillTextActive,
                  ]}>
                  {cat}
                </Text>
              </ApplePressable>
            );
          })}
        </ScrollView>

        {/* Contador */}
        <View style={styles.sectionMetaRow}>
          <Text style={styles.sectionCount}>
            {filteredRecipes.length}{' '}
            {filteredRecipes.length === 1 ? 'receta técnica' : 'recetas técnicas'}
          </Text>
          {hasActiveFilters && (
            <ApplePressable
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Limpiar todos los filtros"
              onPress={handleResetFilters}>
              <Text style={styles.clearFiltersLink}>Limpiar filtros</Text>
            </ApplePressable>
          )}
        </View>
      </View>
    ),
    [
      filteredRecipes.length,
      handleResetFilters,
      hasActiveFilters,
      onlyFavorites,
      reducedMotion,
      search,
      selectedCategory,
    ]
  );

  const listEmpty = useMemo(
    () => (
      <View style={styles.emptyCard}>
        <Ionicons
          name={onlyFavorites ? 'heart-outline' : 'search-outline'}
          size={30}
          color={AppleTheme.colors.accentWarm}
        />
        <Text style={styles.emptyTitle}>
          {onlyFavorites
            ? 'No hay recetas favoritas en esta selección'
            : 'No se encontraron recetas'}
        </Text>
        <Text style={styles.emptySubtitle}>
          Prueba con otro ingrediente, técnica o limpia los filtros activos.
        </Text>
        {hasActiveFilters && (
          <ApplePressable
            scaleTo={0.96}
            accessibilityRole="button"
            accessibilityLabel="Ver todas las recetas"
            onPress={handleResetFilters}
            style={styles.emptyActionBtn}>
            <Text style={styles.emptyActionText}>Ver todas las recetas</Text>
          </ApplePressable>
        )}
      </View>
    ),
    [handleResetFilters, hasActiveFilters, onlyFavorites]
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      <FlatList
        data={filteredRecipes}
        keyExtractor={(item) => item.id}
        renderItem={renderRecipeCard}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={listEmpty}
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={7}
        removeClippedSubviews={Platform.OS === 'android'}
      />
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
    marginBottom: 18,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  headerEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    color: AppleTheme.colors.accentWarmText,
    letterSpacing: 0.8,
  },
  favFilterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    minHeight: 34,
    borderRadius: AppleTheme.radius.pill,
    backgroundColor: AppleTheme.colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: AppleTheme.colors.borderStrong,
  },
  favFilterBtnActive: {
    backgroundColor: AppleTheme.colors.textPrimary,
    borderColor: AppleTheme.colors.textPrimary,
  },
  favFilterText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: AppleTheme.colors.textPrimary,
  },
  favFilterTextActive: {
    color: '#FFFFFF',
  },
  brandTitle: {
    fontFamily: AppleTheme.fonts.displayBold,
    fontSize: 32,
    color: AppleTheme.colors.textPrimary,
    letterSpacing: -0.6,
  },
  brandSubtitle: {
    fontSize: 14.5,
    color: AppleTheme.colors.textSecondary,
    marginTop: 4,
    lineHeight: 21,
    letterSpacing: -0.1,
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
    ...AppleTheme.shadow.card,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: AppleTheme.colors.textPrimary,
    letterSpacing: -0.2,
  },
  categoriesRow: {
    paddingVertical: 16,
    gap: 8,
  },
  categoryPill: {
    paddingHorizontal: 15,
    minHeight: 36,
    justifyContent: 'center',
    borderRadius: AppleTheme.radius.pill,
    backgroundColor: AppleTheme.colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: AppleTheme.colors.border,
  },
  categoryPillActive: {
    backgroundColor: AppleTheme.colors.textPrimary,
    borderColor: AppleTheme.colors.textPrimary,
  },
  categoryPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: AppleTheme.colors.textSecondary,
    letterSpacing: -0.1,
  },
  categoryPillTextActive: {
    color: '#FFFFFF',
  },
  sectionMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionCount: {
    fontSize: 13,
    fontWeight: '600',
    color: AppleTheme.colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  clearFiltersLink: {
    fontSize: 12.5,
    fontWeight: '700',
    color: AppleTheme.colors.accentWarmText,
  },
  cardOuter: {
    marginBottom: 18,
  },
  card: {
    backgroundColor: AppleTheme.colors.surface,
    borderRadius: AppleTheme.radius.lg,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: AppleTheme.colors.border,
    ...AppleTheme.shadow.card,
  },
  cardImageContainer: {
    height: 205,
    width: '100%',
    backgroundColor: AppleTheme.colors.surfaceSubtle,
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  imageTopScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 76,
  },
  imageTopBadges: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heartButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    alignItems: 'center',
    justifyContent: 'center',
    ...AppleTheme.shadow.card,
  },
  cardBody: {
    padding: 18,
  },
  metaTagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  categoryTag: {
    fontSize: 11,
    fontWeight: '700',
    color: AppleTheme.colors.accentWarmText,
    letterSpacing: 0.6,
  },
  dotSeparator: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: AppleTheme.colors.textTertiary,
  },
  difficultyTag: {
    fontSize: 11.5,
    fontWeight: '500',
    color: AppleTheme.colors.textSecondary,
  },
  cardTitle: {
    fontFamily: AppleTheme.fonts.display,
    fontSize: 20,
    color: AppleTheme.colors.textPrimary,
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 13.5,
    color: AppleTheme.colors.textSecondary,
    lineHeight: 19.5,
    marginBottom: 14,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: AppleTheme.colors.border,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  footerText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: AppleTheme.colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  emptyCard: {
    backgroundColor: AppleTheme.colors.surface,
    borderRadius: AppleTheme.radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: AppleTheme.colors.border,
    padding: 28,
    alignItems: 'center',
    gap: 8,
    ...AppleTheme.shadow.card,
  },
  emptyTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    color: AppleTheme.colors.textPrimary,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 13.5,
    color: AppleTheme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
  },
  emptyActionBtn: {
    marginTop: 6,
    paddingHorizontal: 18,
    minHeight: 42,
    justifyContent: 'center',
    borderRadius: AppleTheme.radius.pill,
    backgroundColor: AppleTheme.colors.textPrimary,
  },
  emptyActionText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
