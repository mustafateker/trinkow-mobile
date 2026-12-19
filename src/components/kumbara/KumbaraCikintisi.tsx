import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Icon } from '@/components/Icon';
import { IconButton } from '@/components/IconButton';
import { BozukParaKavanozu } from '@/components/kumbara/BozukParaKavanozu';
import { Txt } from '@/components/Txt';
import {
  kumbaraBugunAsim,
  kumbaraGeceDusecek,
  kumbaraHedefOzet,
  t,
} from '@/content/metinler';
import { useReduceMotion } from '@/lib/hareket';
import { paraYaz } from '@/lib/para';
import { clay, color, radius, rhythm, TABULAR } from '@/theme/tokens';

type Props = {
  /** Kümülatif birikim (ay değişince sıfırlanmaz). */
  birikenKurus: number;
  /** Hedef tutar (kavanozun %100 doluluğu). */
  hedefKurus: number;
  /** 0..100 hedef doluluk yüzdesi. */
  dolulukYuzde: number;
  /** Bugünkü günlük limitten kalan (+ artan, - aşım, null limitsiz). */
  bugunKalanKurus: number | null;
};

/**
 * Ana ekranın ortasını kalabalıklaştırmadan sol kenara yaslı minik çıkıntı.
 * Dokunulunca soldan yumuşakça açılan ferah Kumbara çekmece-popup'ını gösterir.
 */
export function KumbaraCikintisi({
  birikenKurus,
  hedefKurus,
  dolulukYuzde,
  bugunKalanKurus,
}: Props) {
  const [acik, setAcik] = useState(false);
  const reduceMotion = useReduceMotion();
  const kaydirX = useSharedValue(-36);
  const opaklik = useSharedValue(0);

  useEffect(() => {
    if (!acik) return;
    if (reduceMotion) {
      kaydirX.value = 0;
      opaklik.value = 1;
      return;
    }
    kaydirX.value = -36;
    opaklik.value = 0;
    kaydirX.value = withSpring(0, { damping: 18, stiffness: 200 });
    opaklik.value = withTiming(1, { duration: 180 });
  }, [acik, kaydirX, opaklik, reduceMotion]);

  const panelStili = useAnimatedStyle(() => ({
    opacity: opaklik.value,
    transform: [{ translateX: kaydirX.value }],
  }));

  const kalanPozitif = bugunKalanKurus !== null && bugunKalanKurus > 0;
  const kalanAsim = bugunKalanKurus !== null && bugunKalanKurus < 0;

  let canliMetin: string | null = null;
  if (kalanPozitif) {
    canliMetin = kumbaraGeceDusecek(paraYaz(bugunKalanKurus));
  } else if (kalanAsim) {
    canliMetin = kumbaraBugunAsim(paraYaz(Math.abs(bugunKalanKurus)));
  } else if (bugunKalanKurus === 0) {
    canliMetin = t['kumbara.limit_doldu'];
  }

  function ac() {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setAcik(true);
  }

  function kapat() {
    setAcik(false);
  }

  return (
    <>
      {!acik ? (
        <Pressable
          onPress={ac}
          accessibilityRole="button"
          accessibilityLabel={t['kumbara.a11y_kavanoz']}
          style={({ pressed }) => [stil.cikinti, pressed && stil.cikintiBasili]}>
          <View style={stil.miniKavanozKabi}>
            <BozukParaKavanozu dolulukYuzde={dolulukYuzde} boyut={30} kompakt />
            {kalanPozitif || kalanAsim ? (
              <View
                style={[
                  stil.durumNokta,
                  kalanPozitif ? stil.noktaPozitif : stil.noktaUyari,
                ]}
              />
            ) : null}
          </View>
          <Txt role="caption" tone={color.text} style={stil.cikintiYuzde}>
            {`${dolulukYuzde}%`}
          </Txt>
          <Icon name="chevron-right" size={14} color={color.text3} />
        </Pressable>
      ) : null}

      <Modal
        visible={acik}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={kapat}>
        <Pressable style={stil.arka} onPress={kapat}>
          <Animated.View style={[stil.popupKapsayici, panelStili]}>
            <Pressable style={stil.popupKart} onPress={() => {}}>
              <View style={stil.popupBaslik}>
                <Txt role="label" tone={color.primaryText}>
                  {t['kumbara.baslik'].toLocaleUpperCase()}
                </Txt>
                <IconButton
                  icon="x"
                  accessibilityLabel={t['eylem.kapat']}
                  onPress={kapat}
                />
              </View>

              {canliMetin ? (
                <View
                  style={[
                    stil.canliEtiket,
                    kalanPozitif ? stil.etiketPozitif : stil.etiketUyari,
                  ]}>
                  <Txt
                    role="label"
                    tone={kalanPozitif ? color.successInk : color.warningInk}
                    style={stil.tabular}>
                    {canliMetin}
                  </Txt>
                </View>
              ) : null}

              <View style={stil.kavanozAlani}>
                <BozukParaKavanozu dolulukYuzde={dolulukYuzde} boyut={170} />
              </View>

              <Txt role="display" tone={color.text} style={stil.tabular}>
                {paraYaz(birikenKurus)}
              </Txt>
              <View style={{ height: 4 }} />
              <Txt role="caption" tone={color.text2} style={stil.tabular}>
                {kumbaraHedefOzet(paraYaz(hedefKurus), dolulukYuzde)}
              </Txt>

              <View style={stil.ilerlemeOluk}>
                <View
                  style={[
                    stil.ilerlemeDolgu,
                    { width: `${Math.min(100, Math.max(0, dolulukYuzde))}%` },
                  ]}
                />
              </View>
            </Pressable>
          </Animated.View>
        </Pressable>
      </Modal>
    </>
  );
}

const stil = StyleSheet.create({
  cikinti: {
    position: 'absolute',
    left: 0,
    top: '40%',
    zIndex: 10,
    backgroundColor: color.surface,
    borderTopRightRadius: 22,
    borderBottomRightRadius: 22,
    borderWidth: 1,
    borderLeftWidth: 0,
    borderColor: color.line,
    paddingTop: 10,
    paddingBottom: 9,
    paddingLeft: 6,
    paddingRight: 10,
    alignItems: 'center',
    gap: 3,
    boxShadow: clay.raisedLg,
  },
  cikintiBasili: {
    opacity: 0.92,
    transform: [{ scale: 0.96 }],
  },
  miniKavanozKabi: {
    position: 'relative',
  },
  durumNokta: {
    position: 'absolute',
    top: -1,
    right: -2,
    width: 9,
    height: 9,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: color.surface,
  },
  noktaPozitif: {
    backgroundColor: color.success,
  },
  noktaUyari: {
    backgroundColor: color.warning,
  },
  cikintiYuzde: {
    fontVariant: TABULAR,
    fontSize: 11,
    lineHeight: 13,
  },
  arka: {
    flex: 1,
    backgroundColor: color.scrim,
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingRight: 24,
  },
  popupKapsayici: {
    width: '100%',
    maxWidth: 336,
  },
  popupKart: {
    backgroundColor: color.surface,
    borderTopRightRadius: 30,
    borderBottomRightRadius: 30,
    paddingHorizontal: rhythm.pad,
    paddingTop: 20,
    paddingBottom: 28,
    alignItems: 'center',
    boxShadow: clay.raisedLg,
  },
  popupBaslik: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  canliEtiket: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.pill,
    marginBottom: 6,
  },
  etiketPozitif: {
    backgroundColor: color.successSoft,
  },
  etiketUyari: {
    backgroundColor: color.warningSoft,
  },
  kavanozAlani: {
    marginVertical: 8,
  },
  ilerlemeOluk: {
    marginTop: 18,
    width: '100%',
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: color.well,
    overflow: 'hidden',
  },
  ilerlemeDolgu: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: color.primary,
  },
  tabular: {
    fontVariant: TABULAR,
  },
});
