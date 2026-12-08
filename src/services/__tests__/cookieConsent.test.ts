import { describe, expect, it } from 'vitest';
import {
  COOKIE_CONSENT_STORAGE_KEY,
  parseCookieConsent,
  readStoredCookieConsent,
  saveStoredCookieConsent,
} from '../../hooks/useCookieConsent';

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
  };
}

describe('Galletas Navideñas — persistencia local de cookies', () => {
  it('guarda y recupera correctamente "accepted" y "essential"', () => {
    const storage = createMemoryStorage();
    expect(readStoredCookieConsent(storage)).toBeNull();

    expect(saveStoredCookieConsent('accepted', storage)).toBe(true);
    expect(readStoredCookieConsent(storage)).toBe('accepted');

    expect(saveStoredCookieConsent('essential', storage)).toBe(true);
    expect(readStoredCookieConsent(storage)).toBe('essential');
  });

  it('maneja valores corruptos o desconocidos sin lanzar errores', () => {
    const storage = createMemoryStorage();
    storage.setItem(COOKIE_CONSENT_STORAGE_KEY, '{not-valid-json');
    expect(readStoredCookieConsent(storage)).toBeNull();

    expect(parseCookieConsent(JSON.stringify({ choice: 'other' }))).toBeNull();
    expect(parseCookieConsent(null)).toBeNull();
  });
});
