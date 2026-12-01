import { Platform } from 'react-native';

import {
  bosGecisDurumu,
  harcamaKaydiniDegerlendir,
  type GecisReklamDurumu,
} from '@/lib/reklamFrekans';
import { gunAnahtari } from '@/lib/tarih';
import { uyelikPremiumMu } from '@/lib/uyelik';

type MobileAdsModulu = typeof import('react-native-google-mobile-ads');

const CANLI_BANNER_ID = Platform.select({
  ios: 'ca-app-pub-4455914992803909/8031473491',
  android: 'ca-app-pub-4455914992803909/3557876015',
  default: null,
});

const CANLI_GECIS_ID = Platform.select({
  ios: 'ca-app-pub-4455914992803909/7497121026',
  android: 'ca-app-pub-4455914992803909/7608801668',
  default: null,
});

let sdkYuklendi = false;
let sdkModulu: MobileAdsModulu | null = null;
let baslatildi = false;
let gecisReklami: ReturnType<MobileAdsModulu['InterstitialAd']['createForAdRequest']> | null = null;
let gecisHazir = false;
let gecisDurumu: GecisReklamDurumu = bosGecisDurumu(gunAnahtari(new Date()));

/** Native AdMob modülünü güvenli yükler (Web veya native derlemesiz ortamda null döner). */
export function reklamModuluAl(): MobileAdsModulu | null {
  if (Platform.OS !== 'ios' && Platform.OS !== 'android') return null;
  if (sdkYuklendi) return sdkModulu;
  sdkYuklendi = true;
  try {
    sdkModulu = require('react-native-google-mobile-ads') as MobileAdsModulu;
  } catch {
    sdkModulu = null;
  }
  return sdkModulu;
}

export function bannerReklamId(): string | null {
  const modul = reklamModuluAl();
  if (!modul) return null;
  if (__DEV__) return modul.TestIds.ADAPTIVE_BANNER;
  return CANLI_BANNER_ID;
}

function gecisReklamId(): string | null {
  const modul = reklamModuluAl();
  if (!modul) return null;
  if (__DEV__) return modul.TestIds.INTERSTITIAL;
  return CANLI_GECIS_ID;
}

function gecisReklaminiOnYukle(): void {
  if (uyelikPremiumMu()) return;
  const modul = reklamModuluAl();
  const unitId = gecisReklamId();
  if (!modul || !unitId) return;

  try {
    gecisHazir = false;
    const reklam = modul.InterstitialAd.createForAdRequest(unitId, {
      requestNonPersonalizedAdsOnly: true,
    });
    reklam.addAdEventListener(modul.AdEventType.LOADED, () => {
      gecisHazir = true;
    });
    reklam.addAdEventListener(modul.AdEventType.CLOSED, () => {
      gecisHazir = false;
      gecisReklaminiOnYukle();
    });
    reklam.addAdEventListener(modul.AdEventType.ERROR, () => {
      gecisHazir = false;
    });
    gecisReklami = reklam;
    reklam.load();
  } catch {
    gecisHazir = false;
  }
}

/** Uygulama açılışında UMP onayı + AdMob SDK başlatma + geçiş reklamı ön yükleme. */
export async function reklamlariBaslat(): Promise<void> {
  if (baslatildi || uyelikPremiumMu()) return;
  const modul = reklamModuluAl();
  if (!modul) return;
  baslatildi = true;

  try {
    // EEA/UK kullanıcıları için Google UMP rıza akışı (yapılandırılmışsa)
    await modul.AdsConsent.gatherConsent().catch(() => {});
    await modul.default().initialize();
    gecisReklaminiOnYukle();
  } catch {
    baslatildi = false;
  }
}

/**
 * Harcama kaydı tamamlandıktan sonra çağrılır.
 * Yalnız ücretsiz kullanıcıda, her 3. harcamada, en az 3 dk aralıkla ve günde en fazla 3 kez gösterir.
 */
export async function harcamaSonrasiGecisReklamiDene(): Promise<boolean> {
  const karar = harcamaKaydiniDegerlendir(gecisDurumu, {
    gunAnahtari: gunAnahtari(new Date()),
    simdiMs: Date.now(),
    premiumMu: uyelikPremiumMu(),
  });
  gecisDurumu = karar.sonraki;

  if (!karar.goster) return false;
  if (!gecisReklami || !gecisHazir) {
    gecisReklaminiOnYukle();
    return false;
  }

  try {
    gecisHazir = false;
    await gecisReklami.show();
    return true;
  } catch {
    gecisReklaminiOnYukle();
    return false;
  }
}
