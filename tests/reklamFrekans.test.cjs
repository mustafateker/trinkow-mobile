const { test } = require('node:test');
const assert = require('node:assert/strict');
const { yukle } = require('./yukle.cjs');

const {
  bosGecisDurumu,
  harcamaKaydiniDegerlendir,
  GECIS_BEKLEME_MS,
} = yukle('src/lib/reklamFrekans.ts');

test('Premium kullanıcıda geçiş reklamı asla tetiklenmez', () => {
  let durum = bosGecisDurumu('2026-12-01');
  for (let i = 0; i < 9; i += 1) {
    const sonuc = harcamaKaydiniDegerlendir(durum, {
      gunAnahtari: '2026-12-01',
      simdiMs: 1_000_000 + i * GECIS_BEKLEME_MS,
      premiumMu: true,
    });
    assert.equal(sonuc.goster, false);
    durum = sonuc.sonraki;
  }
});

test('ücretsiz kullanıcıda her 3. harcamada, en az 3 dk aralıkla ve günde en fazla 3 kez gösterir', () => {
  let durum = bosGecisDurumu('2026-12-01');
  let zaman = 1_000_000;
  const sonuclar = [];

  for (let i = 1; i <= 12; i += 1) {
    zaman += GECIS_BEKLEME_MS;
    const s = harcamaKaydiniDegerlendir(durum, {
      gunAnahtari: '2026-12-01',
      simdiMs: zaman,
      premiumMu: false,
    });
    sonuclar.push(s.goster);
    durum = s.sonraki;
  }

  // 3., 6. ve 9. kayıtta gösterir; 12. kayıtta günlük 3 tavanına takılır
  assert.deepEqual(sonuclar, [
    false, false, true,
    false, false, true,
    false, false, true,
    false, false, false,
  ]);
  assert.equal(durum.gunlukGosterim, 3);
});

test('bekleme süresi (3 dk) dolmadan 6. kayıtta tekrar reklam göstermez', () => {
  let durum = bosGecisDurumu('2026-12-01');
  let zaman = 1_000_000;
  for (let i = 1; i <= 3; i += 1) {
    const s = harcamaKaydiniDegerlendir(durum, {
      gunAnahtari: '2026-12-01',
      simdiMs: zaman + i * 1000,
      premiumMu: false,
    });
    durum = s.sonraki;
  }
  assert.equal(durum.gunlukGosterim, 1);

  // Sadece 30 sn sonra 4., 5., 6. kayıtlar
  let gosterdi = false;
  for (let i = 4; i <= 6; i += 1) {
    const s = harcamaKaydiniDegerlendir(durum, {
      gunAnahtari: '2026-12-01',
      simdiMs: zaman + 30_000 + i * 1000,
      premiumMu: false,
    });
    gosterdi = gosterdi || s.goster;
    durum = s.sonraki;
  }
  assert.equal(gosterdi, false);
});
