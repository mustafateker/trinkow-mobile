import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { bildirimAksamOzetOku, bildirimSaatiOku } from '@/db/ayarTercihleri';
import { ayarOku, ayarYaz } from '@/db/harcama';
import { metin } from '@/i18n/cekirdek';
import { abonelikTarihBilgisi } from '@/lib/abonelik';
import { ozetPanoGetir, ozetSeriGetir } from '@/lib/api';
import {
  KANAL_KIMLIKLERI,
  androidBildirimKanallariniHazirla,
  bildirimIzniIste,
  bildirimIzniVarMi,
} from '@/lib/bildirimIzni';
import {
  BILDIRIM_ON_EK,
  bildirimPlaniniOlustur,
  type AbonelikBildirimGirdisi,
} from '@/lib/bildirimPlanlayici';
import { ekBildirimTercihleriniOku } from '@/lib/bildirimTercihDeposu';
import { oturumOku } from '@/lib/oturumDeposu';
import { bugun, subscriptionsGet } from '@/lib/revApi';
import { uyelikPremiumMu } from '@/lib/uyelik';

let handlerKuruldu = false;
let senkronSira: Promise<void> = Promise.resolve();

export function bildirimSisteminiBaslat(): void {
  if (Platform.OS === 'web' || handlerKuruldu) return;
  handlerKuruldu = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

/** Yalnız Trinkow tarafından planlanan yerel bildirimleri iptal eder. */
export async function bildirimleriTemizle(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    const planlilar = await Notifications.getAllScheduledNotificationsAsync();
    await Promise.all(
      planlilar
        .filter((n) => n.identifier.startsWith(BILDIRIM_ON_EK))
        .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier).catch(() => {})),
    );
  } catch {
    // Sessizce geç.
  }
}

async function senkronizeEtIc(): Promise<void> {
  if (Platform.OS === 'web') return;
  bildirimSisteminiBaslat();

  const oturum = await oturumOku();
  if (!oturum) {
    await bildirimleriTemizle();
    return;
  }

  const izinVar = await bildirimIzniVarMi();
  if (!izinVar) {
    await bildirimleriTemizle();
    return;
  }

  await androidBildirimKanallariniHazirla();

  const bugunAnahtari = bugun();
  const [gunlukAcikRes, saatRes, ekTercih, panoRes, seriRes, abonelikRes] = await Promise.allSettled([
    bildirimAksamOzetOku(),
    bildirimSaatiOku(),
    ekBildirimTercihleriniOku(),
    ozetPanoGetir(bugunAnahtari),
    ozetSeriGetir(bugunAnahtari),
    subscriptionsGet(),
  ]);

  const gunlukAcik = gunlukAcikRes.status === 'fulfilled' ? gunlukAcikRes.value : true;
  const bildirimSaati = saatRes.status === 'fulfilled' ? saatRes.value : '21.00';
  const ek = ekTercih.status === 'fulfilled'
    ? ekTercih.value
    : { seriAcik: true, premiumAcik: true, abonelikAcik: true };

  const bugunKayitVarMi =
    panoRes.status === 'fulfilled'
      ? panoRes.value.kayit_adedi > 0 || panoRes.value.seri.harcamasiz_isaretli
      : false;

  const mevcutSeri = seriRes.status === 'fulfilled' ? seriRes.value.mevcut_seri : 0;

  const abonelikler: AbonelikBildirimGirdisi[] =
    abonelikRes.status === 'fulfilled'
      ? abonelikRes.value.abonelikler.map((a) => ({
          id: a.id,
          ad: a.ad,
          aktif: a.aktif,
          sonrakiYenilenmeGunu: a.aktif
            ? abonelikTarihBilgisi(a.yenilenme_gunu, bugunAnahtari, a.son_odeme_gunu).siradakiGun
            : null,
        }))
      : [];

  const plan = bildirimPlaniniOlustur({
    simdi: new Date(),
    gunlukAcik,
    bildirimSaati,
    seriAcik: ek.seriAcik,
    premiumAcik: ek.premiumAcik,
    abonelikAcik: ek.abonelikAcik,
    bugunKayitVarMi,
    mevcutSeri,
    premiumMu: uyelikPremiumMu(),
    abonelikler,
  });

  await bildirimleriTemizle();

  for (const kalem of plan) {
    try {
      const title = metin(kalem.baslikAnahtari as never, kalem.parametreler);
      const body = metin(kalem.govdeAnahtari as never, kalem.parametreler);
      await Notifications.scheduleNotificationAsync({
        identifier: kalem.id,
        content: {
          title,
          body,
          sound: true,
          data: { hedef: kalem.hedef, kanal: kalem.kanal },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: kalem.tetikTarihi,
          ...(Platform.OS === 'android' ? { channelId: KANAL_KIMLIKLERI[kalem.kanal] } : {}),
        },
      });
    } catch {
      // Tek bildirim hatası diğerlerini engellemez.
    }
  }
}

/** Sıralı (yarışsız) bildirim yeniden planlaması. */
export function bildirimleriSenkronizeEt(): Promise<void> {
  senkronSira = senkronSira.then(senkronizeEtIc, senkronizeEtIc).catch(() => {});
  return senkronSira;
}

const BILDIRIM_IZNI_SORULDU_ANAHTAR = 'bildirim_izni_soruldu';
let izinIstemiCalisiyor = false;

/**
 * Kullanıcı ilk harcamasını kaydedip değeri gördükten sonra yalnızca bir kez
 * bildirim izni ister; izin verilirse akşam ve seri bildirimlerini anında planlar.
 */
export async function ilkHarcamaSonrasiBildirimIzniSor(): Promise<void> {
  if (Platform.OS === 'web' || izinIstemiCalisiyor) return;
  izinIstemiCalisiyor = true;
  try {
    const soruldu = await ayarOku(BILDIRIM_IZNI_SORULDU_ANAHTAR);
    if (soruldu === '1') return;
    await ayarYaz(BILDIRIM_IZNI_SORULDU_ANAHTAR, '1');
    const izinVar = await bildirimIzniVarMi();
    if (izinVar) {
      await bildirimleriSenkronizeEt();
      return;
    }
    const verildi = await bildirimIzniIste();
    if (verildi) {
      await bildirimleriSenkronizeEt();
    }
  } catch {
    // İzin istemi akışı ana harcama kaydını asla engellemez.
  } finally {
    izinIstemiCalisiyor = false;
  }
}

/** Bildirime tıklandığında hedef ekrana yönlendirir (uygulama açık veya soğuk açılış). */
export function bildirimTiklamaDinleyicisiBaslat(yonlendir: (hedef: string) => void): () => void {
  if (Platform.OS === 'web') return () => {};
  const hedefiIsle = (yanit: Notifications.NotificationResponse | null) => {
    const hedef = yanit?.notification.request.content.data?.hedef;
    if (typeof hedef === 'string' && hedef.startsWith('/')) {
      yonlendir(hedef);
    }
  };

  void Notifications.getLastNotificationResponseAsync()
    .then(hedefiIsle)
    .catch(() => {});

  const abonelik = Notifications.addNotificationResponseReceivedListener(hedefiIsle);
  return () => abonelik.remove();
}
