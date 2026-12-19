import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { BozukParaKavanozu } from '@/components/kumbara/BozukParaKavanozu';
import { Txt } from '@/components/Txt';
import { kumbaraSabahToplam, t } from '@/content/metinler';
import { paraYaz } from '@/lib/para';
import { clay, color, layout, radius, rhythm, TABULAR } from '@/theme/tokens';

type Props = {
  gorunur: boolean;
  /** Dünkü tamamlanan günün net farkı: > 0 kavanoza eklendi, < 0 kavanozdan düştü. */
  dunFarkKurus: number;
  /** Güncel kümülatif kavanoz tutarı (≥ 0). */
  birikenKurus: number;
  /** 0..100 hedef doluluk yüzdesi. */
  dolulukYuzde: number;
  onKapat: () => void;
};

/**
 * Ertesi gün sıfırlandığında kullanıcının ilk girişinde bir kez gösterilen
 * sade ekleme (+) veya çıkarma (-) kavanoz anı.
 */
export function SabahKavanozAnisi({
  gorunur,
  dunFarkKurus,
  birikenKurus,
  dolulukYuzde,
  onKapat,
}: Props) {
  const eklendiMi = dunFarkKurus > 0;

  useEffect(() => {
    if (!gorunur) return;
    if (eklendiMi) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
  }, [gorunur, eklendiMi]);

  if (!gorunur || dunFarkKurus === 0) return null;

  const isaretliTutar = `${eklendiMi ? '+' : '-'}${paraYaz(Math.abs(dunFarkKurus))}`;

  return (
    <Modal
      visible={gorunur}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onKapat}>
      <Pressable style={stil.arka} onPress={onKapat}>
        <Pressable style={stil.kart} onPress={() => {}}>
          <View style={[stil.etiket, eklendiMi ? stil.etiketPozitif : stil.etiketUyari]}>
            <Txt role="label" tone={eklendiMi ? color.successInk : color.warningInk}>
              {t['kumbara.sabah_etiket']}
            </Txt>
          </View>

          <View style={stil.kavanoz}>
            <BozukParaKavanozu
              dolulukYuzde={dolulukYuzde}
              boyut={176}
              animasyon={eklendiMi ? 'add' : 'remove'}
            />
          </View>

          <Txt
            role="display"
            tone={eklendiMi ? color.successInk : color.warningInk}
            style={stil.tabular}>
            {isaretliTutar}
          </Txt>

          <View style={{ height: 6 }} />

          <Txt role="h2" tone={color.text} style={stil.ortali}>
            {eklendiMi ? t['kumbara.sabah_eklendi'] : t['kumbara.sabah_cikarildi']}
          </Txt>

          <View style={{ height: 6 }} />

          <Txt role="caption" tone={color.text2} style={[stil.ortali, stil.tabular]}>
            {kumbaraSabahToplam(paraYaz(birikenKurus), dolulukYuzde)}
          </Txt>

          <View style={{ height: rhythm.section }} />

          <View style={stil.butonKabi}>
            <Button
              label={t['kumbara.sabah_devam']}
              variant="primary"
              onPress={onKapat}
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const stil = StyleSheet.create({
  arka: {
    flex: 1,
    backgroundColor: color.scrim,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: layout.screenPaddingX,
  },
  kart: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: color.surface,
    borderRadius: radius.hero,
    paddingHorizontal: rhythm.pad,
    paddingVertical: 28,
    alignItems: 'center',
    boxShadow: clay.raisedLg,
  },
  etiket: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  etiketPozitif: {
    backgroundColor: color.successSoft,
  },
  etiketUyari: {
    backgroundColor: color.warningSoft,
  },
  kavanoz: {
    marginVertical: 14,
  },
  ortali: {
    textAlign: 'center',
  },
  tabular: {
    fontVariant: TABULAR,
  },
  butonKabi: {
    width: '100%',
  },
});
