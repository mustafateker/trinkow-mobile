import { requireOptionalNativeModule } from 'expo';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { aktifDil } from '@/i18n/cekirdek';
import { apiAdresiniCoz } from '@/lib/apiAdres';
import { paraBirimi as aktifParaBirimi } from '@/lib/yerellestirme';

type SiriSyncConfig = {
  accessToken?: string;
  refreshToken?: string;
  apiBaseUrl?: string;
  currency?: string;
  language?: string;
  defaultPayment?: 'kart' | 'nakit';
  dayStartHour?: number;
};

export type SiriSyncState = {
  dirty: boolean;
  tokenRefreshed: boolean;
  accessToken?: string;
  refreshToken?: string;
};

type SiriNativeModule = {
  syncSiriSession?: (config: SiriSyncConfig) => Promise<void>;
  clearSiriSession?: () => Promise<void>;
  consumeSiriSyncState?: () => Promise<SiriSyncState>;
};

function iosModulu(): SiriNativeModule | null {
  if (Platform.OS !== 'ios') return null;
  return requireOptionalNativeModule<SiriNativeModule>('TrinkowQuickAccess');
}

function mevcutApiAdresi(): string {
  return apiAdresiniCoz(
    process.env.EXPO_PUBLIC_API_URL,
    __DEV__ ? Constants.expoConfig?.hostUri : undefined,
    Platform.OS,
  );
}

/** Oturum ve temel tercihleri iOS Siri AppIntents için Keychain + UserDefaults ile eşler. */
export async function siriOturumuSenkronizeEt(ayar: {
  erisimTokeni?: string;
  yenilemeTokeni?: string;
  odeme?: 'kart' | 'nakit';
  gunSiniri?: number;
}): Promise<void> {
  const modul = iosModulu();
  if (!modul?.syncSiriSession) return;
  try {
    await modul.syncSiriSession({
      ...(ayar.erisimTokeni && ayar.yenilemeTokeni
        ? { accessToken: ayar.erisimTokeni, refreshToken: ayar.yenilemeTokeni }
        : {}),
      apiBaseUrl: mevcutApiAdresi(),
      currency: aktifParaBirimi(),
      language: aktifDil(),
      ...(ayar.odeme ? { defaultPayment: ayar.odeme } : {}),
      ...(typeof ayar.gunSiniri === 'number' ? { dayStartHour: ayar.gunSiniri } : {}),
    });
  } catch {
    // Siri senkronizasyonu uygulama akışını kesmemeli.
  }
}

/** Çıkış veya oturum iptalinde Siri Keychain kaydını temizler. */
export async function siriOturumuTemizle(): Promise<void> {
  const modul = iosModulu();
  if (!modul?.clearSiriSession) return;
  try {
    await modul.clearSiriSession();
  } catch {
    // Sessizce geç.
  }
}

/** Uygulama ön plana geldiğinde Siri'nin arka planda eklediği kayıt/token bilgisini okur. */
export async function siriDegisiklikDurumunuAl(): Promise<SiriSyncState | null> {
  const modul = iosModulu();
  if (!modul?.consumeSiriSyncState) return null;
  try {
    return await modul.consumeSiriSyncState();
  } catch {
    return null;
  }
}
