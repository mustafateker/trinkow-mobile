const assert = require('node:assert/strict');
const { existsSync, readFileSync } = require('node:fs');
const { join } = require('node:path');
const test = require('node:test');

const kok = join(__dirname, '..');
const oku = (ad) => JSON.parse(readFileSync(join(kok, ad), 'utf8'));

test('Android native release kimliği ve sürüm kaynakları tutarlı', () => {
  const app = oku('app.json');
  const paket = oku('package.json');
  const gradle = readFileSync(join(kok, 'android/app/build.gradle'), 'utf8');

  assert.equal(app.expo.android.package, 'com.triworkster.trinkow');
  assert.equal(app.expo.version, paket.version);
  assert.match(gradle, /applicationId 'com\.triworkster\.trinkow'/);
  assert.match(gradle, new RegExp(`versionName "${paket.version.replaceAll('.', '\\.')}"`));
});

test('production build debug anahtarı kullanmaz', () => {
  const gradle = readFileSync(join(kok, 'android/app/build.gradle'), 'utf8');
  const buildTypes = gradle.slice(gradle.indexOf('buildTypes {'), gradle.indexOf('packagingOptions {'));

  assert.match(buildTypes, /signingConfig signingConfigs\.release/);
  assert.doesNotMatch(buildTypes.match(/release \{([\s\S]*)/)?.[1] ?? '', /signingConfigs\.debug/);
  assert.match(gradle, /android-upload-keystore\.jks/);
});

test('Android release R8 ile kodu ve kaynakları optimize eder', () => {
  const gradle = readFileSync(join(kok, 'android/app/build.gradle'), 'utf8');
  const properties = readFileSync(join(kok, 'android/gradle.properties'), 'utf8');

  assert.match(properties, /android\.enableMinifyInReleaseBuilds=true/);
  assert.match(properties, /android\.enableShrinkResourcesInReleaseBuilds=true/);
  assert.match(properties, /android\.r8\.optimizedResourceShrinking=true/);
  assert.match(gradle, /proguard-android-optimize\.txt/);
});

test('Android ve iOS AdMob App ID ve AD_ID izni yapılandırılmıştır', () => {
  const app = oku('app.json');
  const manifest = readFileSync(join(kok, 'android/app/src/main/AndroidManifest.xml'), 'utf8');
  const infoPlist = readFileSync(join(kok, 'ios/Trinkow/Info.plist'), 'utf8');

  const admobPlugin = app.expo.plugins.find(
    (p) => Array.isArray(p) && p[0] === 'react-native-google-mobile-ads',
  );
  assert.ok(admobPlugin);
  assert.equal(admobPlugin[1].androidAppId, 'ca-app-pub-4455914992803909~7109274067');
  assert.equal(admobPlugin[1].iosAppId, 'ca-app-pub-4455914992803909~5779172686');
  assert.match(manifest, /android:name="com\.google\.android\.gms\.permission\.AD_ID"\/>/);
  assert.match(
    manifest,
    /android:name="com\.google\.android\.gms\.ads\.APPLICATION_ID" android:value="ca-app-pub-4455914992803909~7109274067"/,
  );
  assert.match(infoPlist, /ca-app-pub-4455914992803909~5779172686/);
  assert.match(manifest, /android:name="android\.permission\.POST_NOTIFICATIONS"\/>/);
  assert.match(manifest, /android:name="android\.permission\.RECEIVE_BOOT_COMPLETED"\/>/);
  assert.match(manifest, /expo\.modules\.notifications\.default_notification_icon/);
});

test('internal ve kapalı test release komutları doğru Google Play kanallarını kullanır', () => {
  const paket = oku('package.json');
  const betik = readFileSync(join(kok, 'scripts/release.mjs'), 'utf8');
  const fastfile = readFileSync(join(kok, 'fastlane/Fastfile'), 'utf8');

  assert.equal(paket.scripts.release, 'node scripts/release.mjs');
  assert.equal(paket.scripts['release:internal'], 'node scripts/release.mjs internal');
  assert.equal(paket.scripts['release:closed'], 'node scripts/release.mjs closed');
  assert.match(betik, /:app:bundleRelease/);
  assert.doesNotMatch(betik, /\['clean',\s*':app:bundleRelease'\]/);
  assert.match(betik, /rmSync\(androidAppBuildYolu/);
  assert.match(betik, /rmSync\(androidAppCxxYolu/);
  assert.match(betik, /fastlane', \['android', hedef\.fastlaneLane\]/);
  assert.match(fastfile, /lane :internal/);
  assert.match(fastfile, /track: "internal", release_status: "completed"/);
  assert.match(fastfile, /lane :closed/);
  assert.match(fastfile, /track: "alpha", release_status: "draft"/);
  assert.match(fastfile, /in_app_update_priority: 5/);
  assert.equal(existsSync(join(kok, 'eas.json')), false);
});

test('otomatik cross-platform release komutları internal-testflight ve production kanallarını yapılandırır', () => {
  const paket = oku('package.json');
  const betik = readFileSync(join(kok, 'scripts/release-all.mjs'), 'utf8');
  const fastfile = readFileSync(join(kok, 'fastlane/Fastfile'), 'utf8');

  assert.equal(paket.scripts['release:internal-testflight'], 'node scripts/release-all.mjs internal-testflight');
  assert.equal(paket.scripts['release:internal-testfight'], 'node scripts/release-all.mjs internal-testflight');
  assert.equal(paket.scripts['release:production'], 'node scripts/release-all.mjs production');

  assert.match(betik, /fastlane', \['android', hedef\.androidLane\]/);
  assert.match(betik, /fastlane', \['ios', hedef\.iosLane\]/);
  assert.match(betik, /CURRENT_PROJECT_VERSION/);
  assert.match(betik, /MARKETING_VERSION/);
  assert.match(betik, /CFBundleShortVersionString/);

  assert.match(fastfile, /lane :production/);
  assert.match(fastfile, /track: "production"/);
  assert.match(fastfile, /lane :testflight/);
  assert.match(fastfile, /upload_to_testflight/);
  assert.match(fastfile, /lane :appstore/);
  assert.match(fastfile, /upload_to_app_store/);
});
