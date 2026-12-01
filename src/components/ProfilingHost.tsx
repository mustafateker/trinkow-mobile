import { usePathname } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ClayPressable } from '@/components/ClayPressable';
import { ProfilingSheet } from '@/components/ProfilingSheet';
import { Txt } from '@/components/Txt';
import { t } from '@/content/metinler';
import { bildirimIzniIste } from '@/lib/bildirimIzni';
import { bildirimleriSenkronizeEt } from '@/lib/bildirimMotoru';
import type { TaksitSiklik } from '@/db/profil';
import {
  aktifProfillemeSorusu,
  profillemeBildirimCevapla,
  profillemeReddet,
  profillemeTaksitCevapla,
  profillemeYatirimCevapla,
  SORU_GUNU,
  type ProfillemeSoruId,
} from '@/db/profilleme';
import type { YatirimNiyet } from '@/lib/plan';
import { toastGoster } from '@/lib/toastBus';
import { veriDegisimineAbone, veriDegisti } from '@/lib/veriBus';
import { radius, rhythm } from '@/theme/tokens';

const YATIRIM_SECENEK: { v: YatirimNiyet; etiket: keyof typeof t }[] = [
  { v: 'yapiyorum', etiket: 'tan.yatirim.yapiyorum' },
  { v: 'dusunuyorum', etiket: 'tan.yatirim.dusunuyorum' },
  { v: 'ilgilenmiyorum', etiket: 'tan.yatirim.ilgilenmiyorum' },
];

const TAKSIT_SECENEK: { v: TaksitSiklik; etiket: keyof typeof t }[] = [
  { v: 'sik_sik', etiket: 'prof.taksit.sik_sik' },
  { v: 'bazen', etiket: 'prof.taksit.bazen' },
  { v: 'nadiren', etiket: 'prof.taksit.nadiren' },
];

const BILDIRIM_SECENEK: { v: boolean; etiket: keyof typeof t }[] = [
  { v: true, etiket: 'prof.bildirim.gonder' },
  { v: false, etiket: 'prof.bildirim.gonderme' },
];

/**
 * D-2c-1 · E-20'nin global barındırıcısı. `app/index.tsx` (Günlük/E-10)
 * BU TURDA DEĞİŞTİRİLMEDİ — `ToastHost` ile aynı desende kök layout'a
 * eklenip rota `/` (Günlük) ile gate'lenir. `BottomSheet` zaten `Modal`
 * olduğu için altındaki Günlük ekranı dokunulmadan görünür kalır
 * (tokens.md "Pano içinde kart değil, bottom sheet").
 *
 * "Taksit yükü" kartının panoya eklenmesi (metinler.md §22.5 `prof.degisti`)
 * Günlük'ün kendisine dokunmayı gerektirir — bu turun kapsamı dışında
 * bırakıldı; onun yerine aynı metinle bir toast gösterilir (bkz. rapor).
 */
export function ProfilingHost() {
  const pathname = usePathname();
  const [soruId, setSoruId] = useState<ProfillemeSoruId | null>(null);

  const kontrolEt = useCallback(() => {
    if (pathname !== '/') {
      setSoruId(null);
      return;
    }
    void aktifProfillemeSorusu().then(setSoruId).catch(() => setSoruId(null));
  }, [pathname]);

  useEffect(() => {
    kontrolEt();
  }, [kontrolEt]);

  useEffect(() => veriDegisimineAbone(kontrolEt), [kontrolEt]);

  if (!soruId) return null;

  async function reddet(id: ProfillemeSoruId) {
    try {
      await profillemeReddet(id);
      setSoruId(null);
    } catch {
      toastGoster({ tur: 'warning', metin: t['hata.okuma.govde'] });
    }
  }

  if (soruId === 'yatirim') {
    return (
      <ProfilingSheet
        visible
        gun={SORU_GUNU.yatirim}
        baslik={t['prof.yatirim']}
        aciklama={t['tan.yatirim.aciklama']}
        bilgiSeridi={`${t['tan.yatirim.sinir']} ${t['tan.yatirim.sinir.alt']}`}
        onReddet={() => void reddet('yatirim')}>
        {YATIRIM_SECENEK.map((s, i) => (
          <SecimKart
            key={s.v}
            ilk={i === 0}
            etiket={t[s.etiket]}
            onPress={async () => {
              await profillemeYatirimCevapla(s.v);
              setSoruId(null);
              veriDegisti();
            }}
          />
        ))}
      </ProfilingSheet>
    );
  }

  if (soruId === 'taksit') {
    return (
      <ProfilingSheet
        visible
        gun={SORU_GUNU.taksit}
        baslik={t['prof.taksit']}
        aciklama={t['prof.aciklama']}
        onReddet={() => void reddet('taksit')}>
        {TAKSIT_SECENEK.map((s, i) => (
          <SecimKart
            key={s.v}
            ilk={i === 0}
            etiket={t[s.etiket]}
            onPress={async () => {
              await profillemeTaksitCevapla(s.v);
              setSoruId(null);
              // "Taksit yükü" kartının panoya eklenmesi Günlük'e dokunmayı
              // gerektirir (kapsam dışı, bkz. rapor) — karşılığı toast'la söylenir.
              if (s.v === 'sik_sik') toastGoster({ tur: 'info', metin: t['prof.degisti'] });
              veriDegisti();
            }}
          />
        ))}
      </ProfilingSheet>
    );
  }

  return (
    <ProfilingSheet
      visible
      gun={SORU_GUNU.bildirim}
      baslik={t['prof.bildirim']}
      aciklama={t['prof.aciklama']}
      onReddet={() => void reddet('bildirim')}>
      {BILDIRIM_SECENEK.map((s, i) => (
        <SecimKart
          key={String(s.v)}
          ilk={i === 0}
          etiket={t[s.etiket]}
          onPress={async () => {
            if (s.v) await bildirimIzniIste();
            await profillemeBildirimCevapla(s.v);
            setSoruId(null);
            veriDegisti();
            void bildirimleriSenkronizeEt();
          }}
        />
      ))}
    </ProfilingSheet>
  );
}

/** `.secim-kart` (prototip) — tam genişlik, eşit ağırlıklı seçim satırı. Seçilince ANINDA cevaplanır, ayrı bir "seçili" durumu tutulmaz. */
function SecimKart({ etiket, ilk, onPress }: { etiket: string; ilk?: boolean; onPress: () => void }) {
  return (
    <View style={ilk ? undefined : { marginTop: rhythm.group }}>
      <ClayPressable onPress={() => { void Promise.resolve().then(onPress).catch(() => toastGoster({ tur: 'warning', metin: t['hata.okuma.govde'] })); }} accessibilityLabel={etiket} borderRadius={radius.tile} style={stil.secimSatiri}>
        <Txt role="bodyStrong">{etiket}</Txt>
      </ClayPressable>
    </View>
  );
}

const stil = StyleSheet.create({
  secimSatiri: { width: '100%', padding: rhythm.pad },
});
