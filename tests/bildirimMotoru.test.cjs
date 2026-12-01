const { test } = require('node:test');
const assert = require('node:assert/strict');
const { yukle } = require('./yukle.cjs');

const { bildirimPlaniniOlustur, bildirimSaatiniCoz } = yukle('src/lib/bildirimPlanlayici.ts');

test('bildirimSaatiniCoz nokta ve iki nokta biçimlerini güvenli çözer', () => {
  assert.deepEqual({ ...bildirimSaatiniCoz('21.00') }, { saat: 21, dakika: 0 });
  assert.deepEqual({ ...bildirimSaatiniCoz('19:30') }, { saat: 19, dakika: 30 });
  assert.deepEqual({ ...bildirimSaatiniCoz('bozuk') }, { saat: 21, dakika: 0 });
});

test('bugün kayıt girildiyse bugünkü günlük ve seri bildirimi atlanır, yarına planlanır', () => {
  const simdi = new Date(2026, 11, 1, 14, 0, 0); // 1 Aralık 2026 14:00 (Salı)
  const plan = bildirimPlaniniOlustur({
    simdi,
    gunlukAcik: true,
    bildirimSaati: '21.00',
    seriAcik: true,
    premiumAcik: false,
    abonelikAcik: false,
    bugunKayitVarMi: true,
    mevcutSeri: 7,
    premiumMu: false,
    abonelikler: [],
    gunSayisi: 3,
  });

  const gunlukler = plan.filter((p) => p.kanal === 'gunluk');
  const seriler = plan.filter((p) => p.kanal === 'seri');

  assert.equal(gunlukler.length, 2); // 2 Aralık ve 3 Aralık (1 Aralık atlandı)
  assert.equal(gunlukler[0].tetikTarihi.getDate(), 2);
  assert.equal(gunlukler[0].hedef, '/harcama-ekle');

  assert.equal(seriler.length, 1); // Yalnız yarın (2 Aralık 22:30)
  assert.equal(seriler[0].tetikTarihi.getDate(), 2);
  assert.equal(seriler[0].tetikTarihi.getHours(), 22);
  assert.equal(seriler[0].tetikTarihi.getMinutes(), 30);
  assert.equal(seriler[0].parametreler.gun, 7);
});

test('bugün kayıt yoksa akşam hatırlatması ve seri koruma bu akşam için planlanır', () => {
  const simdi = new Date(2026, 11, 1, 15, 0, 0);
  const plan = bildirimPlaniniOlustur({
    simdi,
    gunlukAcik: true,
    bildirimSaati: '20.00',
    seriAcik: true,
    premiumAcik: false,
    abonelikAcik: false,
    bugunKayitVarMi: false,
    mevcutSeri: 4,
    premiumMu: false,
    abonelikler: [],
    gunSayisi: 2,
  });

  const bugunGunluk = plan.find((p) => p.kanal === 'gunluk' && p.tetikTarihi.getDate() === 1);
  const bugunSeri = plan.find((p) => p.kanal === 'seri' && p.tetikTarihi.getDate() === 1);

  assert.ok(bugunGunluk);
  assert.equal(bugunGunluk.tetikTarihi.getHours(), 20);
  assert.ok(bugunSeri);
  assert.equal(bugunSeri.tetikTarihi.getHours(), 21);
  assert.equal(bugunSeri.tetikTarihi.getMinutes(), 30);
  assert.equal(bugunSeri.parametreler.gun, 4);
});

test('seri 0 iken seri bildirimi, ücretsiz kullanıcıda Premium bildirimi planlanmaz', () => {
  const simdi = new Date(2026, 11, 1, 12, 0, 0);
  const plan = bildirimPlaniniOlustur({
    simdi,
    gunlukAcik: false,
    bildirimSaati: '21.00',
    seriAcik: true,
    premiumAcik: true,
    abonelikAcik: false,
    bugunKayitVarMi: false,
    mevcutSeri: 0,
    premiumMu: false,
    abonelikler: [],
  });
  assert.equal(plan.length, 0);
});

test('Premium kullanıcıya Pazar 19:30 analiz özeti ve aktif aboneliğe 1 gün önce hatırlatma planlanır', () => {
  const simdi = new Date(2026, 11, 1, 10, 0, 0); // 1 Aralık 2026 Salı
  const plan = bildirimPlaniniOlustur({
    simdi,
    gunlukAcik: false,
    bildirimSaati: '21.00',
    seriAcik: false,
    premiumAcik: true,
    abonelikAcik: true,
    bugunKayitVarMi: false,
    mevcutSeri: 0,
    premiumMu: true,
    abonelikler: [
      { id: 'sub-1', ad: 'Netflix', sonrakiYenilenmeGunu: '2026-12-05', aktif: true },
      { id: 'sub-2', ad: 'Pasif', sonrakiYenilenmeGunu: '2026-12-04', aktif: false },
    ],
  });

  const premiumlar = plan.filter((p) => p.kanal === 'premium');
  const abonelikler = plan.filter((p) => p.kanal === 'abonelik');

  assert.equal(premiumlar.length, 2);
  assert.equal(premiumlar[0].tetikTarihi.getDay(), 0); // Pazar
  assert.equal(premiumlar[0].tetikTarihi.getHours(), 19);
  assert.equal(premiumlar[0].tetikTarihi.getMinutes(), 30);
  assert.equal(premiumlar[0].hedef, '/(tabs)/tasarruflar');

  assert.equal(abonelikler.length, 1);
  assert.equal(abonelikler[0].tetikTarihi.getDate(), 4); // 5 Aralık'tan 1 gün önce
  assert.equal(abonelikler[0].tetikTarihi.getHours(), 11);
  assert.equal(abonelikler[0].parametreler.ad, 'Netflix');
  assert.equal(abonelikler[0].hedef, '/abonelikler');
});
