fastlane documentation
----

# Installation

Make sure you have the latest version of the Xcode command line tools installed:

```sh
xcode-select --install
```

For _fastlane_ installation instructions, see [Installing _fastlane_](https://docs.fastlane.tools/#installing-fastlane)

# Available Actions

## Android

### android internal

```sh
[bundle exec] fastlane android internal
```

Native AAB'yi Google Play internal testing kanalında yayınlar

### android closed

```sh
[bundle exec] fastlane android closed
```

Native AAB'yi Google Play kapalı test kanalına taslak olarak gönderir

### android production

```sh
[bundle exec] fastlane android production
```

Native AAB'yi Google Play production kanalında yayınlar

### android metadata

```sh
[bundle exec] fastlane android metadata
```

Google Play mağaza metaverilerini (başlık, açıklamalar) günceller

----


## iOS

### ios testflight

```sh
[bundle exec] fastlane ios testflight
```

Native IPA'yı App Store Connect / TestFlight'a yükler

### ios appstore

```sh
[bundle exec] fastlane ios appstore
```

Native IPA'yı App Store Connect (Production / App Store) kanalına yükler

### ios metadata

```sh
[bundle exec] fastlane ios metadata
```

App Store Connect mağaza metaverilerini (ad, alt başlık, anahtar kelimeler, açıklamalar) günceller

----

This README.md is auto-generated and will be re-generated every time [_fastlane_](https://fastlane.tools) is run.

More information about _fastlane_ can be found on [fastlane.tools](https://fastlane.tools).

The documentation of _fastlane_ can be found on [docs.fastlane.tools](https://docs.fastlane.tools).
