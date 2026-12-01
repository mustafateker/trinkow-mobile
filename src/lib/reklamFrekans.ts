/**
 * Geçiş (Interstitial) reklamı frekans ve günlük tavan kuralları — saf mantık.
 *
 * - Premium üyelere ASLA reklam gösterilmez.
 * - Ücretsiz kullanıcıda her 3. harcama kaydında bir aday olur (3, 6, 9...).
 * - İki geçiş reklamı arasında en az 3 dakika (180 sn) bekleme süresi vardır.
 * - Günde en fazla 3 geçiş reklamı gösterilir.
 */

export const GECIS_KAYIT_ARALIGI = 3;
export const GECIS_BEKLEME_MS = 3 * 60 * 1000;
export const GECIS_GUNLUK_TAVAN = 3;

export type GecisReklamDurumu = {
  gunAnahtari: string;
  gunlukGosterim: number;
  kayitSayaci: number;
  sonGosterimMs: number | null;
};

export function bosGecisDurumu(gunAnahtari: string): GecisReklamDurumu {
  return {
    gunAnahtari,
    gunlukGosterim: 0,
    kayitSayaci: 0,
    sonGosterimMs: null,
  };
}

export function harcamaKaydiniDegerlendir(
  onceki: GecisReklamDurumu,
  girdi: { gunAnahtari: string; simdiMs: number; premiumMu: boolean },
): { goster: boolean; sonraki: GecisReklamDurumu } {
  const temel: GecisReklamDurumu =
    onceki.gunAnahtari === girdi.gunAnahtari ? onceki : bosGecisDurumu(girdi.gunAnahtari);

  if (girdi.premiumMu) {
    return { goster: false, sonraki: temel };
  }

  const yeniSayac = temel.kayitSayaci + 1;
  const sonraki: GecisReklamDurumu = {
    ...temel,
    kayitSayaci: yeniSayac,
  };

  if (yeniSayac % GECIS_KAYIT_ARALIGI !== 0) {
    return { goster: false, sonraki };
  }
  if (temel.gunlukGosterim >= GECIS_GUNLUK_TAVAN) {
    return { goster: false, sonraki };
  }
  if (temel.sonGosterimMs !== null && girdi.simdiMs - temel.sonGosterimMs < GECIS_BEKLEME_MS) {
    return { goster: false, sonraki };
  }

  return {
    goster: true,
    sonraki: {
      ...sonraki,
      gunlukGosterim: temel.gunlukGosterim + 1,
      sonGosterimMs: girdi.simdiMs,
    },
  };
}
