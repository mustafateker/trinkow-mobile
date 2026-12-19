const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { yukle, i18n } = require('./yukle.cjs');

// `useKumbara` içindeki saf fonksiyonları React/RN bağımlılığı olmadan doğrulamak için
// kaynak dosyayı küçük sahte bağımlılıklarla yükleriz.
const kumbara = yukle('src/db/useKumbara.ts', {
  react: { useCallback: (fn) => fn, useEffect: () => {}, useState: (v) => [v, () => {}] },
  '@/config/posthog': { posthog: null },
  '@/db/harcama': { ayarOku: async () => null, ayarYaz: async () => {} },
  '@/lib/revApi': { bugun: () => '2026-10-01', savingsGet: async () => ({}) },
  '@/lib/veriBus': { veriDegisimineAbone: () => () => {} },
});

const metinler = yukle('src/content/metinler.ts');

test('kumbara hedefi tanımlı birikim hedefini, yoksa 30 günlük limiti kullanır', () => {
  assert.equal(kumbara.kumbaraHedefiBelirle(500_000, 10_000), 500_000);
  assert.equal(kumbara.kumbaraHedefiBelirle(0, 10_000), 300_000);
  assert.equal(kumbara.kumbaraHedefiBelirle(0, null), 100_000);
});

test('kumbara doluluk yüzdesi hedefe göre 0..100 arasında kalır', () => {
  assert.equal(kumbara.kumbaraDolulukYuzdesi(-5_000, 100_000), 0);
  assert.equal(kumbara.kumbaraDolulukYuzdesi(0, 100_000), 0);
  assert.equal(kumbara.kumbaraDolulukYuzdesi(36_000, 100_000), 36);
  assert.equal(kumbara.kumbaraDolulukYuzdesi(150_000, 100_000), 100);
});

test('ertesi gün ekleme (+) ve çıkarma (-) anı günde yalnız bir kez gösterilir', () => {
  assert.equal(kumbara.sabahFarkiGosterilsinMi('2026-10-01', '2026-09-30', 24_000), true);
  assert.equal(kumbara.sabahFarkiGosterilsinMi('2026-10-01', '2026-09-30', -12_000), true);
  assert.equal(kumbara.sabahFarkiGosterilsinMi('2026-10-01', '2026-10-01', 24_000), false);
  assert.equal(kumbara.sabahFarkiGosterilsinMi('2026-10-01', null, 0), false);
  assert.equal(kumbara.sabahFarkiGosterilsinMi('2026-10-01', null, null), false);
});

test('kayıt ve onboarding akışı erken paywall yönlendirmesi içermez', () => {
  const layout = fs.readFileSync(path.resolve(__dirname, '..', 'app/_layout.tsx'), 'utf8');
  const onboarding = fs.readFileSync(path.resolve(__dirname, '..', 'app/onboarding.tsx'), 'utf8');
  assert.doesNotMatch(layout, /standartPaywallGosterilsinMi/);
  assert.doesNotMatch(onboarding, /indirimPaywallGosterilsinMi/);
});

test('kumbara cümle şablonları Türkçe ve İngilizce olarak doğru biçimlenir', () => {
  assert.equal(metinler.kumbaraGeceDusecek('240 ₺'), 'Bu gece +240 ₺ düşecek');
  assert.equal(metinler.kumbaraBugunAsim('80 ₺'), 'Bugün -80 ₺ aşım');
  assert.equal(metinler.kumbaraHedefOzet('10.000 ₺', 36), 'Hedef 10.000 ₺ · %36');
  assert.equal(metinler.kumbaraSabahToplam('3.840 ₺', 38), 'Kavanozda 3.840 ₺ · %38');

  i18n().diliAyarla('en');
  try {
    assert.equal(metinler.kumbaraGeceDusecek('$24'), '+$24 drops tonight');
    assert.equal(metinler.kumbaraBugunAsim('$8'), '-$8 over today');
    assert.equal(metinler.kumbaraHedefOzet('$1,000', 36), 'Goal $1,000 · 36%');
    assert.equal(metinler.kumbaraSabahToplam('$384', 38), '$384 in your jar · 38%');
  } finally {
    i18n().diliAyarla('tr');
  }
});
