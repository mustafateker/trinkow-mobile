import { useCallback, useEffect, useState } from 'react';

import { posthog } from '@/config/posthog';
import { ayarOku, ayarYaz } from '@/db/harcama';
import { bugun, savingsGet } from '@/lib/revApi';
import { veriDegisimineAbone } from '@/lib/veriBus';

const SON_GORULEN_GUN_ANAHTAR = 'kumbara_son_gorulen_gun';
const VARSAYILAN_HEDEF_KURUS = 100_000;

export type KumbaraDurumu = {
  hazir: boolean;
  /** Ay değişince sıfırlanmayan kümülatif birikim (kavanozda görünen, ≥ 0). */
  birikenKurus: number;
  /** Ham imzalı kümülatif toplam (eksi olabilir). */
  hamKumulatifKurus: number;
  /** Kavanozun hedef tutarı (kullanıcının hedefi veya günlük limitten türetilen). */
  hedefKurus: number;
  /** 0..100 arası hedef doluluk yüzdesi. */
  dolulukYuzde: number;
  /** Dün tamamlanan günün ekleme (+) veya çıkarma (-) farkı. */
  dunFarkKurus: number | null;
  /** Yeni güne geçildiğinde kullanıcıya bir kez gösterilecek ekleme/çıkarma anı. */
  sabahGorunur: boolean;
  sabahKapat: () => void;
};

/** Hedef tanımlıysa onu, yoksa 30 günlük limiti, o da yoksa varsayılan ölçeği döner. */
export function kumbaraHedefiBelirle(hedefBirikimKurus: number, gunlukLimitKurus: number | null): number {
  if (hedefBirikimKurus > 0) return hedefBirikimKurus;
  if (gunlukLimitKurus !== null && gunlukLimitKurus > 0) return gunlukLimitKurus * 30;
  return VARSAYILAN_HEDEF_KURUS;
}

/** Kümülatif birikimin hedefe göre 0..100 doluluk yüzdesi. */
export function kumbaraDolulukYuzdesi(kumulatifKurus: number, hedefKurus: number): number {
  if (hedefKurus <= 0 || kumulatifKurus <= 0) return 0;
  return Math.min(100, Math.round((kumulatifKurus / hedefKurus) * 100));
}

/** Ertesi gün ilk açılışta ekleme/çıkarma anının gösterilip gösterilmeyeceğini belirler. */
export function sabahFarkiGosterilsinMi(
  bugunGun: string,
  sonGorulenGun: string | null,
  dunFarkKurus: number | null,
): boolean {
  if (dunFarkKurus === null || dunFarkKurus === 0) return false;
  return sonGorulenGun !== bugunGun;
}

/**
 * Otomatik kümülatif kumbara verisi.
 *
 * `GET /tasarruf/ay` (ücretsiz) üzerinden `kumulatif_tasarruf_kurus`,
 * `dun_tasarruf_kurus` ve `hedef_birikim_kurus` okur. Ay değişse de
 * kümülatif bakiye sıfırlanmaz; hedefe doğru dolar veya aşım günlerinde eksilir.
 */
export function useKumbara(aktifMi: boolean, gunlukLimitKurus: number | null): KumbaraDurumu {
  const [durum, setDurum] = useState<Omit<KumbaraDurumu, 'sabahKapat'>>({
    hazir: false,
    birikenKurus: 0,
    hamKumulatifKurus: 0,
    hedefKurus: kumbaraHedefiBelirle(0, gunlukLimitKurus),
    dolulukYuzde: 0,
    dunFarkKurus: null,
    sabahGorunur: false,
  });

  const oku = useCallback(async () => {
    const bugunGun = bugun();
    const ay = bugunGun.slice(0, 7);
    try {
      const [tasarruf, sonGorulen] = await Promise.all([
        savingsGet(ay),
        ayarOku(SON_GORULEN_GUN_ANAHTAR),
      ]);
      const ham = tasarruf.kumulatif_tasarruf_kurus ?? 0;
      const biriken = Math.max(0, ham);
      const hedef = kumbaraHedefiBelirle(tasarruf.hedef_birikim_kurus, gunlukLimitKurus);
      const yuzde = kumbaraDolulukYuzdesi(biriken, hedef);
      const dunFark = tasarruf.dun_tasarruf_kurus ?? null;
      const sabahGorunur = sabahFarkiGosterilsinMi(bugunGun, sonGorulen, dunFark);
      setDurum({
        hazir: true,
        birikenKurus: biriken,
        hamKumulatifKurus: ham,
        hedefKurus: hedef,
        dolulukYuzde: yuzde,
        dunFarkKurus: dunFark,
        sabahGorunur,
      });
    } catch {
      // Ağ hatasında ana ekranı bloklamadan sessizce geç.
    }
  }, [gunlukLimitKurus]);

  useEffect(() => {
    if (!aktifMi) return;
    void oku();
  }, [aktifMi, oku]);

  useEffect(() => {
    if (!aktifMi) return;
    return veriDegisimineAbone(() => void oku());
  }, [aktifMi, oku]);

  const sabahKapat = useCallback(() => {
    const bugunGun = bugun();
    setDurum((onceki) => {
      if (onceki.sabahGorunur && onceki.dunFarkKurus !== null && onceki.dunFarkKurus !== 0) {
        posthog?.capture('jar_morning_delta_seen', {
          delta_kurus: onceki.dunFarkKurus,
          direction: onceki.dunFarkKurus > 0 ? 'add' : 'remove',
        });
      }
      return { ...onceki, sabahGorunur: false };
    });
    void ayarYaz(SON_GORULEN_GUN_ANAHTAR, bugunGun);
  }, []);

  return { ...durum, sabahKapat };
}
