import * as Notifications from 'expo-notifications';
import { Linking, Platform } from 'react-native';

import { metin } from '@/i18n/cekirdek';
import type { BildirimKanali } from '@/lib/bildirimPlanlayici';

export const KANAL_KIMLIKLERI: Record<BildirimKanali, string> = {
  gunluk: 'trinkow-gunluk',
  seri: 'trinkow-seri',
  premium: 'trinkow-premium',
  abonelik: 'trinkow-abonelik',
};

let kanallarHazir = false;

/**
 * Android 8+ bildirim kanallarını oluşturur.
 * Android 13+ cihazlarda izin penceresinin görünmesi için `requestPermissionsAsync`
 * çağrısından ÖNCE çalıştırılmalıdır.
 */
export async function androidBildirimKanallariniHazirla(): Promise<void> {
  if (Platform.OS !== 'android' || kanallarHazir) return;
  kanallarHazir = true;
  const tanimlar: { id: string; name: string; importance: Notifications.AndroidImportance }[] = [
    {
      id: KANAL_KIMLIKLERI.gunluk,
      name: metin('ayar.bildirim.gunluk_baslik'),
      importance: Notifications.AndroidImportance.HIGH,
    },
    {
      id: KANAL_KIMLIKLERI.seri,
      name: metin('ayar.bildirim.seri_baslik'),
      importance: Notifications.AndroidImportance.HIGH,
    },
    {
      id: KANAL_KIMLIKLERI.premium,
      name: metin('ayar.bildirim.premium_baslik'),
      importance: Notifications.AndroidImportance.DEFAULT,
    },
    {
      id: KANAL_KIMLIKLERI.abonelik,
      name: metin('ayar.bildirim.abonelik_baslik'),
      importance: Notifications.AndroidImportance.HIGH,
    },
  ];
  await Promise.all(
    tanimlar.map((k) =>
      Notifications.setNotificationChannelAsync(k.id, {
        name: k.name,
        importance: k.importance,
        vibrationPattern: [0, 200, 100, 200],
        enableVibrate: true,
        showBadge: true,
        lightColor: '#171C42',
      }).catch(() => {}),
    ),
  );
}

/**
 * Cihaz düzeyinde bildirim izni kontrolü ve istemi (`expo-notifications`).
 */
export async function bildirimIzniVarMi(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const izin = await Notifications.getPermissionsAsync();
    return (
      izin.granted ||
      izin.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
    );
  } catch {
    return false;
  }
}

export async function bildirimIzniIste(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    if (Platform.OS === 'android') {
      await androidBildirimKanallariniHazirla();
    }
    const mevcut = await Notifications.getPermissionsAsync();
    if (
      mevcut.granted ||
      mevcut.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
    ) {
      return true;
    }
    const sonuc = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: true,
        allowSound: true,
      },
    });
    return (
      sonuc.granted ||
      sonuc.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
    );
  } catch {
    return false;
  }
}

export async function bildirimAyarlariniAc(): Promise<void> {
  await Linking.openSettings().catch(() => {});
}
