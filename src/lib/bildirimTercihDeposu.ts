import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const ANAHTAR = 'trinkow.bildirim.tercihler.v1';

export type EkBildirimTercihleri = {
  seriAcik: boolean;
  premiumAcik: boolean;
  abonelikAcik: boolean;
};

const VARSAYILAN: EkBildirimTercihleri = {
  seriAcik: true,
  premiumAcik: true,
  abonelikAcik: true,
};

export async function ekBildirimTercihleriniOku(): Promise<EkBildirimTercihleri> {
  try {
    const ham =
      Platform.OS === 'web'
        ? globalThis.localStorage?.getItem(ANAHTAR) ?? null
        : await SecureStore.getItemAsync(ANAHTAR);
    if (!ham) return { ...VARSAYILAN };
    const ayrisik = JSON.parse(ham) as Partial<EkBildirimTercihleri>;
    return {
      seriAcik: typeof ayrisik.seriAcik === 'boolean' ? ayrisik.seriAcik : VARSAYILAN.seriAcik,
      premiumAcik: typeof ayrisik.premiumAcik === 'boolean' ? ayrisik.premiumAcik : VARSAYILAN.premiumAcik,
      abonelikAcik: typeof ayrisik.abonelikAcik === 'boolean' ? ayrisik.abonelikAcik : VARSAYILAN.abonelikAcik,
    };
  } catch {
    return { ...VARSAYILAN };
  }
}

export async function ekBildirimTercihleriniKaydet(
  guncelleme: Partial<EkBildirimTercihleri>,
): Promise<EkBildirimTercihleri> {
  const mevcut = await ekBildirimTercihleriniOku();
  const yeni: EkBildirimTercihleri = { ...mevcut, ...guncelleme };
  const veri = JSON.stringify(yeni);
  try {
    if (Platform.OS === 'web') globalThis.localStorage?.setItem(ANAHTAR, veri);
    else await SecureStore.setItemAsync(ANAHTAR, veri);
  } catch {
    // Sessizce geç.
  }
  return yeni;
}
