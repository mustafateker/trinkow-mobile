import { useEffect, useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { useReduceMotion } from '@/lib/hareket';
import { paraSimgesi } from '@/lib/para';

type BozukParaKonumu = {
  x: number;
  y: number;
  r: number;
  rot: number;
  ton: 0 | 1 | 2;
};

/** Yuvarlak cam kavanoz gövdesi içinde doğal, sıkışık olmayan bozuk para dizilimi (alttan üste). */
const PARALAR: readonly BozukParaKonumu[] = [
  { x: 56, y: 164, r: 15, rot: -10, ton: 0 },
  { x: 89, y: 166, r: 16, rot: 4, ton: 1 },
  { x: 122, y: 164, r: 15, rot: 11, ton: 2 },
  { x: 72, y: 156, r: 15, rot: -5, ton: 1 },
  { x: 107, y: 156, r: 15.5, rot: 7, ton: 0 },
  { x: 48, y: 147, r: 14.5, rot: 14, ton: 2 },
  { x: 88, y: 148, r: 16, rot: -3, ton: 0 },
  { x: 130, y: 147, r: 14.5, rot: -12, ton: 1 },
  { x: 67, y: 138, r: 15.5, rot: 8, ton: 0 },
  { x: 111, y: 138, r: 15, rot: -7, ton: 2 },
  { x: 49, y: 129, r: 14.5, rot: -9, ton: 1 },
  { x: 89, y: 130, r: 16, rot: 3, ton: 0 },
  { x: 129, y: 129, r: 14.5, rot: 9, ton: 0 },
  { x: 69, y: 120, r: 15, rot: -6, ton: 2 },
  { x: 109, y: 120, r: 15.5, rot: 5, ton: 1 },
  { x: 53, y: 111, r: 14.5, rot: 7, ton: 0 },
  { x: 90, y: 112, r: 16, rot: -4, ton: 1 },
  { x: 126, y: 111, r: 14.5, rot: -8, ton: 2 },
  { x: 72, y: 102, r: 15, rot: 4, ton: 0 },
  { x: 108, y: 102, r: 15, rot: -5, ton: 1 },
  { x: 58, y: 93, r: 14.5, rot: -7, ton: 2 },
  { x: 90, y: 94, r: 15.5, rot: 3, ton: 0 },
  { x: 121, y: 93, r: 14.5, rot: 8, ton: 1 },
  { x: 76, y: 84, r: 14.5, rot: -4, ton: 0 },
  { x: 105, y: 84, r: 14.5, rot: 6, ton: 2 },
];

const KAVANOZ_YOLU =
  'M 62 54 C 62 63 30 67 30 105 L 30 148 C 30 175 50 184 90 184 C 130 184 150 175 150 148 L 150 105 C 150 67 118 63 118 54 Z';

export type KavanozAnimasyonu = 'none' | 'add' | 'remove';

type Props = {
  /** 0..100 hedef doluluk yüzdesi */
  dolulukYuzde: number;
  /** Genişlik (yükseklik 180:200 oranıyla otomatik ölçeklenir) */
  boyut?: number;
  /** Ekleme (+) veya çıkarma (-) açılış animasyonu */
  animasyon?: KavanozAnimasyonu;
  /** Sol kenar çıkıntısı gibi küçük ikon görünümü için sadeleştirilmiş çizim */
  kompakt?: boolean;
};

/**
 * Yumuşak cam kavanoz + 3B tonlamalı parlak madeni paralar.
 * Aktif para birimi simgesi (`₺`, `$`, `€`) paraların üstünde görünür.
 */
export function BozukParaKavanozu({
  dolulukYuzde,
  boyut = 156,
  animasyon = 'none',
  kompakt = false,
}: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const reduceMotion = useReduceMotion();
  const simge = paraSimgesi();

  const kavanozOlcekY = useSharedValue(1);
  const paraY = useSharedValue(animasyon === 'add' ? -56 : 0);
  const paraOpaklik = useSharedValue(animasyon === 'none' ? 0 : 1);

  useEffect(() => {
    if (reduceMotion || animasyon === 'none') {
      kavanozOlcekY.value = 1;
      paraOpaklik.value = 0;
      return;
    }

    if (animasyon === 'add') {
      paraY.value = -56;
      paraOpaklik.value = 1;
      paraY.value = withDelay(
        80,
        withSpring(10, { damping: 12, stiffness: 150 }),
      );
      paraOpaklik.value = withDelay(
        520,
        withTiming(0, { duration: 180, easing: Easing.out(Easing.quad) }),
      );
      kavanozOlcekY.value = withDelay(
        340,
        withSequence(
          withTiming(0.96, { duration: 110 }),
          withSpring(1, { damping: 10, stiffness: 180 }),
        ),
      );
    } else {
      paraY.value = 10;
      paraOpaklik.value = 1;
      paraY.value = withDelay(
        100,
        withTiming(-58, { duration: 540, easing: Easing.out(Easing.cubic) }),
      );
      paraOpaklik.value = withDelay(
        360,
        withTiming(0, { duration: 280, easing: Easing.out(Easing.quad) }),
      );
      kavanozOlcekY.value = withDelay(
        100,
        withSequence(
          withTiming(1.02, { duration: 130 }),
          withSpring(1, { damping: 12, stiffness: 160 }),
        ),
      );
    }
  }, [animasyon, kavanozOlcekY, paraOpaklik, paraY, reduceMotion]);

  const kavanozStil = useAnimatedStyle(() => ({
    transform: [{ scaleY: kavanozOlcekY.value }],
  }));

  const hareketliParaStil = useAnimatedStyle(() => ({
    opacity: paraOpaklik.value,
    transform: [{ translateY: paraY.value }],
  }));

  const yukseklik = Math.round((boyut * 200) / 180);
  const oran = Math.min(100, Math.max(0, dolulukYuzde)) / 100;
  const gorunenParaSayisi =
    oran <= 0 ? 0 : Math.max(1, Math.min(PARALAR.length, Math.round(oran * PARALAR.length)));

  const clipId = `jarClip_${uid}`;
  const glassId = `jarGlass_${uid}`;
  const capId = `jarCap_${uid}`;
  const face0 = `coin0_${uid}`;
  const face1 = `coin1_${uid}`;
  const face2 = `coin2_${uid}`;
  const faceIds = [face0, face1, face2] as const;

  return (
    <View style={[stil.kapsayici, { width: boyut, height: yukseklik }]}>
      {animasyon !== 'none' && !reduceMotion ? (
        <Animated.View style={[stil.hareketliPara, hareketliParaStil]} pointerEvents="none">
          <Svg width={36} height={36} viewBox="0 0 36 36">
            <Defs>
              <RadialGradient id={`dropCoin_${uid}`} cx="35%" cy="30%" r="72%">
                <Stop offset="0%" stopColor="#FFE699" />
                <Stop offset="55%" stopColor="#F8BA48" />
                <Stop offset="100%" stopColor="#DC8A1A" />
              </RadialGradient>
            </Defs>
            <Circle cx={18} cy={20} r={14} fill="#C97A12" />
            <Circle cx={18} cy={18} r={14} fill={`url(#dropCoin_${uid})`} stroke="#C97A12" strokeWidth={1} />
            <Circle cx={18} cy={18} r={10} fill="none" stroke="#FFF8DC" strokeWidth={1.2} opacity={0.85} />
            <SvgText
              x={18}
              y={22}
              textAnchor="middle"
              fontSize={12}
              fontWeight="800"
              fill="#8C5308"
            >
              {simge}
            </SvgText>
          </Svg>
        </Animated.View>
      ) : null}

      <Animated.View style={kavanozStil}>
        <Svg width={boyut} height={yukseklik} viewBox="0 0 180 200">
          <Defs>
            <ClipPath id={clipId}>
              <Path d={KAVANOZ_YOLU} />
            </ClipPath>
            <LinearGradient id={glassId} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.94} />
              <Stop offset="55%" stopColor="#F1F4FC" stopOpacity={0.76} />
              <Stop offset="100%" stopColor="#E2E8F8" stopOpacity={0.9} />
            </LinearGradient>
            <LinearGradient id={capId} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#353E78" />
              <Stop offset="100%" stopColor="#1A214B" />
            </LinearGradient>
            <RadialGradient id={face0} cx="35%" cy="30%" r="72%">
              <Stop offset="0%" stopColor="#FFE699" />
              <Stop offset="55%" stopColor="#F8BA48" />
              <Stop offset="100%" stopColor="#DC8A1A" />
            </RadialGradient>
            <RadialGradient id={face1} cx="35%" cy="30%" r="72%">
              <Stop offset="0%" stopColor="#FFDF85" />
              <Stop offset="55%" stopColor="#F3AA35" />
              <Stop offset="100%" stopColor="#D17E14" />
            </RadialGradient>
            <RadialGradient id={face2} cx="35%" cy="30%" r="72%">
              <Stop offset="0%" stopColor="#FAD375" />
              <Stop offset="55%" stopColor="#EB9A2B" />
              <Stop offset="100%" stopColor="#C67210" />
            </RadialGradient>
          </Defs>

          {/* Yumuşak zemin gölgesi */}
          {kompakt ? null : (
            <>
              <Ellipse cx={90} cy={189} rx={52} ry={7} fill="#1D2452" opacity={0.09} />
              <Ellipse cx={90} cy={188} rx={34} ry={4} fill="#1D2452" opacity={0.07} />
            </>
          )}

          {/* Cam gövde */}
          <Path d={KAVANOZ_YOLU} fill={`url(#${glassId})`} />

          {/* Kalın cam taban yansıması */}
          <Path
            d="M 38 158 C 44 176 62 181 90 181 C 118 181 136 176 142 158 C 134 168 114 172 90 172 C 66 172 46 168 38 158 Z"
            fill="#FFFFFF"
            opacity={0.75}
          />

          {/* Kavanoz içindeki altın bozuk paralar */}
          <G clipPath={`url(#${clipId})`}>
            {PARALAR.slice(0, gorunenParaSayisi).map((p, i) => {
              const rx = p.r;
              const ry = p.r * 0.62;
              const kenar = p.ton === 2 ? '#BA6E0C' : '#CE7E13';
              return (
                <G key={i} transform={`translate(${p.x}, ${p.y}) rotate(${p.rot})`}>
                  <Ellipse cx={0} cy={5.5} rx={rx * 0.96} ry={ry * 0.95} fill="#171C42" opacity={0.1} />
                  <Ellipse cx={0} cy={3.2} rx={rx} ry={ry} fill={kenar} />
                  <Ellipse cx={0} cy={0} rx={rx} ry={ry} fill={`url(#${faceIds[p.ton]})`} stroke={kenar} strokeWidth={0.9} />
                  <Ellipse cx={0} cy={-0.4} rx={rx * 0.72} ry={ry * 0.68} fill="none" stroke="#FFF6D6" strokeWidth={1.1} opacity={0.82} />
                  {kompakt ? null : (
                    <SvgText
                      x={0}
                      y={3}
                      textAnchor="middle"
                      fontSize={Math.round(p.r * 0.56)}
                      fontWeight="800"
                      fill="#9A5C0A"
                      opacity={0.65}
                    >
                      {simge}
                    </SvgText>
                  )}
                  <Ellipse cx={-rx * 0.28} cy={-ry * 0.36} rx={rx * 0.26} ry={ry * 0.16} fill="#FFFFFF" opacity={0.58} />
                </G>
              );
            })}
          </G>

          {/* Ön cam parlamaları */}
          <Path d="M 44 92 C 42 115 42 138 46 156" fill="none" stroke="#FFFFFF" strokeWidth={kompakt ? 8 : 6} strokeLinecap="round" opacity={0.82} />
          {kompakt ? null : (
            <>
              <Path d="M 55 82 C 52 90 51 99 51 107" fill="none" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={0.65} />
              <Path d="M 137 104 C 138 122 138 140 135 152" fill="none" stroke="#FFFFFF" strokeWidth={2.5} strokeLinecap="round" opacity={0.48} />
            </>
          )}

          {/* İnce cam çerçevesi */}
          <Path d={KAVANOZ_YOLU} fill="none" stroke="#C8D0EA" strokeWidth={kompakt ? 4.5 : 2} />

          {/* Boyun halkası */}
          <Rect x={57} y={47} width={66} height={9} rx={4.5} fill="#E8ECF9" stroke="#C5CEEA" strokeWidth={1.4} />

          {/* Koyu lacivert yuvarlak kapak + parlak para yarığı */}
          <Rect x={54} y={32} width={72} height={17} rx={8.5} fill={`url(#${capId})`} />
          <Path d="M 63 36 L 117 36" stroke="#FFFFFF" strokeWidth={1.5} strokeLinecap="round" opacity={0.22} />
          <Rect x={78} y={38.5} width={24} height={3.8} rx={1.9} fill="#FFD97D" opacity={0.92} />

          {/* Minimal ışıltı */}
          {kompakt ? null : (
            <>
              <Path
                d="M 156 76 L 158 81 L 163 83 L 158 85 L 156 90 L 154 85 L 149 83 L 154 81 Z"
                fill="#F5B642"
                opacity={gorunenParaSayisi > 0 ? 0.78 : 0.35}
              />
              <Circle cx={24} cy={96} r={2.2} fill="#5C5AF6" opacity={0.35} />
            </>
          )}
        </Svg>
      </Animated.View>
    </View>
  );
}

const stil = StyleSheet.create({
  kapsayici: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  hareketliPara: {
    position: 'absolute',
    top: 12,
    zIndex: 4,
  },
});
