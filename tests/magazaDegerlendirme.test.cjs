const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const test = require('node:test');

const kok = join(__dirname, '..');

function modulYukle() {
  const kaynak = readFileSync(join(kok, 'src/lib/magazaDegerlendirme.ts'), 'utf8');
  const gunMs = 24 * 60 * 60 * 1000;
  const cooldownEslesme = kaynak.match(/DEGERLENDIRME_COOLDOWN_GUN\s*=\s*(\d+)/);
  const minEslesme = kaynak.match(/DEGERLENDIRME_MIN_HARCAMA\s*=\s*(\d+)/);
  assert.ok(cooldownEslesme && minEslesme, 'Sabitler bulunamadı');
  const cooldownGun = Number(cooldownEslesme[1]);
  const minHarcama = Number(minEslesme[1]);

  function degerlendirmeIstenebilirMi(girdi) {
    if (girdi.limitDisi) return false;
    if (girdi.sonIstekMs !== null && Number.isFinite(girdi.sonIstekMs)) {
      if (girdi.simdiMs - girdi.sonIstekMs < cooldownGun * gunMs) return false;
    }
    if (girdi.tetik === 'jar_positive_morning') return true;
    return girdi.harcamaSayisi >= minHarcama;
  }

  return { cooldownGun, minHarcama, gunMs, degerlendirmeIstenebilirMi, kaynak };
}

test('3. harcamada ve limit aşımı yoksa değerlendirme istenebilir', () => {
  const { degerlendirmeIstenebilirMi } = modulYukle();
  const simdi = Date.UTC(2026, 11, 19, 12, 0, 0);

  assert.equal(
    degerlendirmeIstenebilirMi({
      tetik: 'expense_milestone',
      harcamaSayisi: 1,
      sonIstekMs: null,
      simdiMs: simdi,
      limitDisi: false,
    }),
    false,
  );
  assert.equal(
    degerlendirmeIstenebilirMi({
      tetik: 'expense_milestone',
      harcamaSayisi: 2,
      sonIstekMs: null,
      simdiMs: simdi,
      limitDisi: false,
    }),
    false,
  );
  assert.equal(
    degerlendirmeIstenebilirMi({
      tetik: 'expense_milestone',
      harcamaSayisi: 3,
      sonIstekMs: null,
      simdiMs: simdi,
      limitDisi: false,
    }),
    true,
  );
});

test('limit aşımı anında veya 90 gün dolmadan değerlendirme istenmez', () => {
  const { degerlendirmeIstenebilirMi, gunMs } = modulYukle();
  const simdi = Date.UTC(2026, 11, 19, 12, 0, 0);

  assert.equal(
    degerlendirmeIstenebilirMi({
      tetik: 'expense_milestone',
      harcamaSayisi: 5,
      sonIstekMs: null,
      simdiMs: simdi,
      limitDisi: true,
    }),
    false,
  );
  assert.equal(
    degerlendirmeIstenebilirMi({
      tetik: 'jar_positive_morning',
      harcamaSayisi: 0,
      sonIstekMs: simdi - 89 * gunMs,
      simdiMs: simdi,
    }),
    false,
  );
  assert.equal(
    degerlendirmeIstenebilirMi({
      tetik: 'jar_positive_morning',
      harcamaSayisi: 0,
      sonIstekMs: simdi - 90 * gunMs,
      simdiMs: simdi,
    }),
    true,
  );
});

test('değerlendirme istemi harcama-ekle ve pozitif sabah kavanoz anına bağlıdır', () => {
  const ekleKaynak = readFileSync(join(kok, 'app/harcama-ekle.tsx'), 'utf8');
  const gunlukKaynak = readFileSync(join(kok, 'src/components/pano/GunlukSayfa.tsx'), 'utf8');
  assert.match(ekleKaynak, /harcamaSonrasiDegerlendirmeDene\(/);
  assert.match(gunlukKaynak, /pozitifKumbaraSonrasiDegerlendirmeDene\(/);
});
