import * as StoreReview from 'expo-store-review';
import { Platform } from 'react-native';

import { posthog } from '@/config/posthog';
import { ayarOku, ayarYaz } from '@/db/harcama';

export const DEGERLENDIRME_COOLDOWN_GUN = 90;
export const DEGERLENDIRME_MIN_HARCAMA = 3;

const SON_ISTEK_ANAHTAR = 'magaza_degerlendirme_son_istek_ms';
const HARCAMA_SAYAC_ANAHTAR = 'magaza_degerlendirme_harcama_sayaci';
const GUN_MS = 24 * 60 * 60 * 1000;

export type DegerlendirmeTetigi = 'expense_milestone' | 'jar_positive_morning';

let istekMesgul = false;

/**
 * Mağaza değerlendirme isteminin gösterilip gösterilmeyeceğini belirleyen saf kural.
 * - Limit aşımı anında asla istemez.
 * - Son istemden bu yana en az 90 gün geçmiş olmalıdır.
 * - Harcama tetiğinde en az 3 kaydedilmiş harcama gerekir; pozitif kumbara sabahında doğrudan uygundur.
 */
export function degerlendirmeIstenebilirMi(girdi: {
  tetik: DegerlendirmeTetigi;
  harcamaSayisi: number;
  sonIstekMs: number | null;
  simdiMs: number;
  limitDisi?: boolean;
}): boolean {
  if (girdi.limitDisi) return false;

  if (girdi.sonIstekMs !== null && Number.isFinite(girdi.sonIstekMs)) {
    const gecenMs = girdi.simdiMs - girdi.sonIstekMs;
    if (gecenMs < DEGERLENDIRME_COOLDOWN_GUN * GUN_MS) return false;
  }

  if (girdi.tetik === 'jar_positive_morning') {
    return true;
  }

  return girdi.harcamaSayisi >= DEGERLENDIRME_MIN_HARCAMA;
}

async function yerelDegerlendirmeIstegiGonder(tetik: DegerlendirmeTetigi): Promise<boolean> {
  if (Platform.OS === 'web' || istekMesgul) return false;
  istekMesgul = true;
  try {
    const uygun = await StoreReview.isAvailableAsync();
    if (!uygun) return false;
    await ayarYaz(SON_ISTEK_ANAHTAR, String(Date.now()));
    await StoreReview.requestReview();
    posthog?.capture('store_review_requested', { trigger: tetik });
    return true;
  } catch {
    // Eski native build veya OS kısıtında akışı kesme.
    return false;
  } finally {
    istekMesgul = false;
  }
}

/**
 * Harcama kaydından sonra sayacı artırır; 3. harcamada (ve limit aşımı yoksa)
 * 90 günlük bekleme süresi de dolmuşsa yerel mağaza puanlama penceresini açar.
 */
export async function harcamaSonrasiDegerlendirmeDene(secenek?: {
  limitDisi?: boolean;
}): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const [hamSayac, hamSonIstek] = await Promise.all([
      ayarOku(HARCAMA_SAYAC_ANAHTAR),
      ayarOku(SON_ISTEK_ANAHTAR),
    ]);
    const yeniSayac = (Number.parseInt(hamSayac ?? '0', 10) || 0) + 1;
    await ayarYaz(HARCAMA_SAYAC_ANAHTAR, String(yeniSayac));

    const sonIstekMs = hamSonIstek ? Number.parseInt(hamSonIstek, 10) : null;
    if (
      !degerlendirmeIstenebilirMi({
        tetik: 'expense_milestone',
        harcamaSayisi: yeniSayac,
        sonIstekMs: sonIstekMs !== null && Number.isFinite(sonIstekMs) ? sonIstekMs : null,
        simdiMs: Date.now(),
        limitDisi: secenek?.limitDisi,
      })
    ) {
      return false;
    }

    return await yerelDegerlendirmeIstegiGonder('expense_milestone');
  } catch {
    return false;
  }
}

/**
 * Ertesi gün kumbaraya artı (+) tutar düştüğünde kullanıcı anı kapattıktan sonra
 * 90 günlük bekleme süresi uygunsa yerel mağaza puanlama penceresini açar.
 */
export async function pozitifKumbaraSonrasiDegerlendirmeDene(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const hamSonIstek = await ayarOku(SON_ISTEK_ANAHTAR);
    const sonIstekMs = hamSonIstek ? Number.parseInt(hamSonIstek, 10) : null;
    if (
      !degerlendirmeIstenebilirMi({
        tetik: 'jar_positive_morning',
        harcamaSayisi: 0,
        sonIstekMs: sonIstekMs !== null && Number.isFinite(sonIstekMs) ? sonIstekMs : null,
        simdiMs: Date.now(),
      })
    ) {
      return false;
    }

    return await yerelDegerlendirmeIstegiGonder('jar_positive_morning');
  } catch {
    return false;
  }
}
