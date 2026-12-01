/**
 * Akıllı bildirim zamanlayıcısı — saf (React Native bağımsız) planlama mantığı.
 *
 * Kurallar:
 * - Günlük harcama hatırlatması: seçili saatte (varsayılan 21:00) önümüzdeki 7 gün.
 *   Bugün kayıt veya harcamasız gün zaten işaretlendiyse BUGÜN atlanır (spam yok).
 * - Seri (streak) koruma: yalnız aktif serisi >= 1 olan kullanıcıya, seçili saatten
 *   90 dk sonra (en geç 22:30). Bugün kayıt girilmişse bu gece çalmaz, yarına kalır.
 * - Premium haftalık analiz & tasarruf özeti: yalnız Premium üyelere, sonraki 2 Pazar 19:30.
 * - Yaklaşan abonelik yenilemesi: sonraki 14 gün içinde yenilenecek aktif aboneliklere
 *   1 gün önce 11:00.
 */

export type BildirimKanali = 'gunluk' | 'seri' | 'premium' | 'abonelik';

export type AbonelikBildirimGirdisi = {
  id: string;
  ad: string;
  sonrakiYenilenmeGunu?: string | null;
  aktif?: boolean;
};

export type BildirimPlaniGirdisi = {
  simdi: Date;
  gunlukAcik: boolean;
  bildirimSaati: string;
  seriAcik: boolean;
  premiumAcik: boolean;
  abonelikAcik: boolean;
  bugunKayitVarMi: boolean;
  mevcutSeri: number;
  premiumMu: boolean;
  abonelikler: AbonelikBildirimGirdisi[];
  gunSayisi?: number;
};

export type PlanlananBildirim = {
  id: string;
  kanal: BildirimKanali;
  tetikTarihi: Date;
  hedef: string;
  baslikAnahtari: string;
  govdeAnahtari: string;
  parametreler?: Record<string, string | number>;
};

export const BILDIRIM_ON_EK = 'trinkow:';

const GUNLUK_VARYANT_ADEDI = 3;
const SERI_VARYANT_ADEDI = 2;
const PREMIUM_VARYANT_ADEDI = 2;

export function bildirimSaatiniCoz(saatMetni: string): { saat: number; dakika: number } {
  const eslesme = saatMetni.trim().match(/^(\d{1,2})[.:](\d{2})$/);
  if (!eslesme) return { saat: 21, dakika: 0 };
  const saat = Math.min(23, Math.max(0, Number(eslesme[1])));
  const dakika = Math.min(59, Math.max(0, Number(eslesme[2])));
  return { saat, dakika };
}

function tarihOlustur(temel: Date, gunFarki: number, saat: number, dakika: number): Date {
  return new Date(
    temel.getFullYear(),
    temel.getMonth(),
    temel.getDate() + gunFarki,
    saat,
    dakika,
    0,
    0,
  );
}

function isoGunAnahtari(tarih: Date): string {
  const y = tarih.getFullYear();
  const m = String(tarih.getMonth() + 1).padStart(2, '0');
  const d = String(tarih.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isoGunTarihi(gun: string): Date | null {
  const m = gun.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 11, 0, 0, 0);
}

export function bildirimPlaniniOlustur(girdi: BildirimPlaniGirdisi): PlanlananBildirim[] {
  const plan: PlanlananBildirim[] = [];
  const { simdi } = girdi;
  const { saat, dakika } = bildirimSaatiniCoz(girdi.bildirimSaati);
  const gunSayisi = Math.max(1, Math.min(14, girdi.gunSayisi ?? 7));

  // 1. Günlük harcama hatırlatması (motive edici 3 varyant rotasyonu)
  if (girdi.gunlukAcik) {
    for (let i = 0; i < gunSayisi; i += 1) {
      if (i === 0 && girdi.bugunKayitVarMi) continue;
      const tetik = tarihOlustur(simdi, i, saat, dakika);
      if (tetik.getTime() <= simdi.getTime() + 60_000) continue;
      const varyant = ((tetik.getDate() + i) % GUNLUK_VARYANT_ADEDI) + 1;
      plan.push({
        id: `${BILDIRIM_ON_EK}gunluk:${isoGunAnahtari(tetik)}`,
        kanal: 'gunluk',
        tetikTarihi: tetik,
        hedef: '/harcama-ekle',
        baslikAnahtari: `bildirim.gunluk.${varyant}.baslik`,
        govdeAnahtari: `bildirim.gunluk.${varyant}.govde`,
      });
    }
  }

  // 2. Seri (streak) koruma uyarısı — seçili saatten +90 dk (en geç 22:30)
  if (girdi.seriAcik && girdi.mevcutSeri >= 1) {
    const toplamDakika = Math.min(22 * 60 + 30, saat * 60 + dakika + 90);
    const seriSaat = Math.floor(toplamDakika / 60);
    const seriDakika = toplamDakika % 60;

    for (let i = 0; i < 2; i += 1) {
      if (i === 0 && girdi.bugunKayitVarMi) continue;
      const tetik = tarihOlustur(simdi, i, seriSaat, seriDakika);
      if (tetik.getTime() <= simdi.getTime() + 60_000) continue;
      const varyant = ((tetik.getDate() + i) % SERI_VARYANT_ADEDI) + 1;
      plan.push({
        id: `${BILDIRIM_ON_EK}seri:${isoGunAnahtari(tetik)}`,
        kanal: 'seri',
        tetikTarihi: tetik,
        hedef: '/(tabs)',
        baslikAnahtari: `bildirim.seri.${varyant}.baslik`,
        govdeAnahtari: `bildirim.seri.${varyant}.govde`,
        parametreler: { gun: girdi.mevcutSeri },
      });
    }
  }

  // 3. Premium haftalık tasarruf & analiz özeti — sonraki 2 Pazar 19:30
  if (girdi.premiumAcik && girdi.premiumMu) {
    const bugunHaftaGunu = simdi.getDay(); // 0 = Pazar
    const ilkPazarFarki = bugunHaftaGunu === 0 ? 0 : 7 - bugunHaftaGunu;
    let eklenen = 0;
    for (let hafta = 0; hafta < 3 && eklenen < 2; hafta += 1) {
      const gunFarki = ilkPazarFarki + hafta * 7;
      const tetik = tarihOlustur(simdi, gunFarki, 19, 30);
      if (tetik.getTime() <= simdi.getTime() + 60_000) continue;
      const varyant = (eklenen % PREMIUM_VARYANT_ADEDI) + 1;
      plan.push({
        id: `${BILDIRIM_ON_EK}premium:${isoGunAnahtari(tetik)}`,
        kanal: 'premium',
        tetikTarihi: tetik,
        hedef: '/(tabs)/tasarruflar',
        baslikAnahtari: `bildirim.premium.${varyant}.baslik`,
        govdeAnahtari: `bildirim.premium.${varyant}.govde`,
      });
      eklenen += 1;
    }
  }

  // 4. Yaklaşan abonelik yenilemesi — 1 gün önce 11:00 (sonraki 14 gün içinde)
  if (girdi.abonelikAcik && girdi.abonelikler.length > 0) {
    const enUzakMs = simdi.getTime() + 14 * 24 * 60 * 60 * 1000;
    for (const abonelik of girdi.abonelikler) {
      if (abonelik.aktif === false || !abonelik.sonrakiYenilenmeGunu) continue;
      const yenileme = isoGunTarihi(abonelik.sonrakiYenilenmeGunu);
      if (!yenileme) continue;
      const birGunOnce = new Date(
        yenileme.getFullYear(),
        yenileme.getMonth(),
        yenileme.getDate() - 1,
        11,
        0,
        0,
        0,
      );
      if (birGunOnce.getTime() <= simdi.getTime() + 60_000 || birGunOnce.getTime() > enUzakMs) {
        continue;
      }
      plan.push({
        id: `${BILDIRIM_ON_EK}abonelik:${abonelik.id}:${isoGunAnahtari(birGunOnce)}`,
        kanal: 'abonelik',
        tetikTarihi: birGunOnce,
        hedef: '/abonelikler',
        baslikAnahtari: 'bildirim.abonelik.baslik',
        govdeAnahtari: 'bildirim.abonelik.govde',
        parametreler: { ad: abonelik.ad },
      });
    }
  }

  return plan.sort((a, b) => a.tetikTarihi.getTime() - b.tetikTarihi.getTime());
}
