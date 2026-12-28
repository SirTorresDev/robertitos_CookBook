import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Dimensions,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, ZoomIn, useReducedMotion } from 'react-native-reanimated';
import { AppleTheme } from '@/constants/appleTheme';
import { ApplePressable } from '@/components/ApplePressable';
import { CrossfadeIcon } from '@/components/InteractionCraft';
import { AppleHaptics } from '@/core/haptics';
import {
  RecipePdfData,
  sharePdfData,
  downloadPdfData,
} from '@/core/pdfExporter';

interface RecipePdfModalProps {
  visible: boolean;
  onClose: () => void;
  data: RecipePdfData | null;
  recipeTitle: string;
  servings: number;
}

export function RecipePdfModal({
  visible,
  onClose,
  data,
  recipeTitle,
  servings,
}: RecipePdfModalProps) {
  const reducedMotion = useReducedMotion();
  const [sharing, setSharing] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  if (!visible || !data) return null;

  const handleShare = async () => {
    if (sharing) return;
    AppleHaptics.medium();
    setSharing(true);
    try {
      await sharePdfData(data);
    } finally {
      setSharing(false);
    }
  };

  const handleDownload = () => {
    AppleHaptics.success();
    downloadPdfData(data);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 3000);
  };

  const handleClose = () => {
    AppleHaptics.light();
    onClose();
  };

  const windowHeight = Dimensions.get('window').height;
  const isSmallScreen = windowHeight < 700;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}>
      <View style={styles.backdrop}>
        <Animated.View
          entering={
            reducedMotion
              ? FadeIn.duration(160)
              : ZoomIn.duration(220).withInitialValues({
                  transform: [{ scale: 0.94 }],
                })
          }
          style={[styles.card, isSmallScreen && { maxHeight: '92%' }]}>
          {/* Cabecera */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.pillBadge}>
                <Ionicons name="document-text" size={13} color={AppleTheme.colors.goldText} />
                <Text style={styles.pillBadgeText}>FICHA TÉCNICA · A4</Text>
              </View>
              <Text style={styles.title} numberOfLines={1}>
                {recipeTitle}
              </Text>
              <Text style={styles.subtitle}>
                {servings} comensales · Lista para compartir
              </Text>
            </View>

            <ApplePressable
              scaleTo={0.92}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Cerrar vista previa del PDF"
              onPress={handleClose}
              style={styles.closeBtn}>
              <Ionicons
                name="close"
                size={20}
                color={AppleTheme.colors.textPrimary}
              />
            </ApplePressable>
          </View>

          {/* Vista previa visual desplazable */}
          <ScrollView
            style={styles.previewScroll}
            contentContainerStyle={styles.previewScrollContent}
            showsVerticalScrollIndicator={true}>
            {Platform.OS === 'web' && data.html ? (
              <View style={styles.sheetShadowWrap}>
                <iframe
                  srcDoc={data.html}
                  title="Ficha Técnica"
                  style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    backgroundColor: AppleTheme.colors.surfaceWarm,
                  }}
                />
              </View>
            ) : data.previewImageUrl ? (
              <View style={styles.sheetShadowWrap}>
                <Image
                  source={{ uri: data.previewImageUrl }}
                  style={styles.previewImage}
                  resizeMode="contain"
                />
              </View>
            ) : (
              <View style={styles.noPreviewBox}>
                <Ionicons name="document-text-outline" size={48} color={AppleTheme.colors.gold} />
                <Text style={styles.noPreviewText}>Ficha Técnica A4 Generada</Text>
              </View>
            )}

            <View style={styles.iosTipBox}>
              <Ionicons name="bulb-outline" size={15} color={AppleTheme.colors.goldText} />
              <Text style={styles.iosTipText}>
                Pulsa «Compartir PDF» para enviarlo por WhatsApp, AirDrop, guardarlo en Archivos o imprimirlo vía AirPrint.
              </Text>
            </View>
          </ScrollView>

          {/* Barra de Acciones Inferior */}
          <View style={styles.actionsBar}>
            <ApplePressable
              scaleTo={0.96}
              disabled={sharing}
              accessibilityRole="button"
              accessibilityLabel="Compartir ficha técnica en PDF"
              onPress={handleShare}
              style={styles.btnPrimary}>
              {sharing ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Ionicons name="share-outline" size={19} color="#FFFFFF" />
              )}
              <Text style={styles.btnPrimaryText}>
                {sharing ? 'Abriendo selector...' : 'Compartir PDF'}
              </Text>
            </ApplePressable>

            <ApplePressable
              scaleTo={0.96}
              accessibilityRole="button"
              accessibilityLabel="Descargar archivo PDF"
              onPress={handleDownload}
              style={styles.btnSecondary}>
              <CrossfadeIcon
                name={downloaded ? 'checkmark-circle' : 'download-outline'}
                size={17}
                color={
                  downloaded
                    ? AppleTheme.colors.successText
                    : AppleTheme.colors.textPrimary
                }
              />
              <Text
                style={[
                  styles.btnSecondaryText,
                  downloaded && { color: AppleTheme.colors.successText },
                ]}>
                {downloaded ? 'Guardado con éxito' : 'Descargar Archivo'}
              </Text>
            </ApplePressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: AppleTheme.colors.scrimStrong,
    alignItems: 'center',
    justifyContent: 'center',
    padding: AppleTheme.spacing.lg,
    ...Platform.select({
      web: {
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
      } as any,
    }),
  },
  card: {
    width: '100%',
    maxWidth: 520,
    maxHeight: '86%',
    backgroundColor: AppleTheme.colors.surfaceWarm,
    borderRadius: AppleTheme.radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: AppleTheme.colors.borderWarm,
    ...AppleTheme.shadow.floating,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: AppleTheme.spacing.xl,
    paddingTop: 18,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: AppleTheme.colors.borderWarm,
    backgroundColor: AppleTheme.colors.surfaceWarm,
  },
  headerLeft: {
    flex: 1,
    paddingRight: 12,
  },
  pillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: AppleTheme.colors.goldSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: AppleTheme.radius.pill,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  pillBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: AppleTheme.colors.goldText,
    letterSpacing: 0.6,
  },
  title: {
    fontFamily: AppleTheme.fonts.display,
    fontSize: 20,
    color: AppleTheme.colors.textPrimary,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 12.5,
    color: AppleTheme.colors.textSecondary,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: AppleTheme.colors.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewScroll: {
    flex: 1,
    backgroundColor: AppleTheme.colors.surfaceSubtle,
  },
  previewScrollContent: {
    padding: AppleTheme.spacing.lg,
    alignItems: 'center',
  },
  sheetShadowWrap: {
    width: '100%',
    maxWidth: 420,
    aspectRatio: 210 / 297,
    backgroundColor: AppleTheme.colors.surface,
    borderRadius: AppleTheme.radius.xs,
    overflow: 'hidden',
    ...AppleTheme.shadow.floating,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  noPreviewBox: {
    width: '100%',
    maxWidth: 380,
    height: 280,
    backgroundColor: AppleTheme.colors.surface,
    borderRadius: AppleTheme.radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  noPreviewText: {
    fontSize: 14,
    fontWeight: '600',
    color: AppleTheme.colors.textSecondary,
  },
  iosTipBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: AppleTheme.colors.goldSoft,
    borderWidth: 1,
    borderColor: AppleTheme.colors.goldBorder,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: AppleTheme.radius.sm,
    marginTop: 14,
    maxWidth: 420,
    width: '100%',
  },
  iosTipText: {
    flex: 1,
    fontSize: 11.5,
    lineHeight: 16,
    color: AppleTheme.colors.goldText,
  },
  actionsBar: {
    paddingHorizontal: AppleTheme.spacing.xl,
    paddingTop: 14,
    paddingBottom: 18,
    backgroundColor: AppleTheme.colors.surfaceWarm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: AppleTheme.colors.borderWarm,
    gap: 10,
  },
  btnPrimary: {
    width: '100%',
    height: 48,
    borderRadius: AppleTheme.radius.pill,
    backgroundColor: AppleTheme.colors.textPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...AppleTheme.shadow.card,
  },
  btnPrimaryText: {
    fontSize: 15.5,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.2,
  },
  btnSecondary: {
    width: '100%',
    height: 44,
    borderRadius: AppleTheme.radius.pill,
    backgroundColor: AppleTheme.colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: AppleTheme.colors.borderWarm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  btnSecondaryText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: AppleTheme.colors.textPrimary,
  },
});
