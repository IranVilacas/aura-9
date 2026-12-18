// Persistência local: AsyncStorage para dados, SecureStore para a chave
// (Android/iOS). Na web, SecureStore não existe: usa sessionStorage.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export async function loadJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export async function saveJSON(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // armazenamento indisponível: segue em memória
  }
}

const KEY_NAME = 'aura9.apiKey';

export async function loadApiKey(): Promise<string> {
  try {
    if (Platform.OS === 'web') return globalThis.sessionStorage?.getItem(KEY_NAME) ?? '';
    return (await SecureStore.getItemAsync(KEY_NAME)) ?? '';
  } catch {
    return '';
  }
}

export async function saveApiKey(key: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      if (key) globalThis.sessionStorage?.setItem(KEY_NAME, key);
      else globalThis.sessionStorage?.removeItem(KEY_NAME);
      return;
    }
    if (key) await SecureStore.setItemAsync(KEY_NAME, key);
    else await SecureStore.deleteItemAsync(KEY_NAME);
  } catch {
    // cofre indisponível neste aparelho
  }
}
