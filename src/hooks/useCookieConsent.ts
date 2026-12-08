import { useCallback, useEffect, useRef, useState } from 'react';

export type CookieConsentChoice = 'accepted' | 'essential';

export interface StoredCookieConsent {
  choice: CookieConsentChoice;
  updatedAt: number;
}

export const COOKIE_CONSENT_STORAGE_KEY = 'operacion-temazo-navidad-cookies-v1';
const CLOSE_ANIMATION_MS = 260;

export function parseCookieConsent(raw: string | null): CookieConsentChoice | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<StoredCookieConsent> | string;
    if (parsed === 'accepted' || parsed === 'essential') {
      return parsed;
    }
    if (
      parsed &&
      typeof parsed === 'object' &&
      (parsed.choice === 'accepted' || parsed.choice === 'essential')
    ) {
      return parsed.choice;
    }
    return null;
  } catch {
    return null;
  }
}

export function readStoredCookieConsent(storage?: Pick<Storage, 'getItem'>): CookieConsentChoice | null {
  try {
    const target =
      storage ?? (typeof window !== 'undefined' && window.localStorage ? window.localStorage : null);
    if (!target) return null;
    return parseCookieConsent(target.getItem(COOKIE_CONSENT_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveStoredCookieConsent(
  choice: CookieConsentChoice,
  storage?: Pick<Storage, 'setItem'>,
): boolean {
  try {
    const target =
      storage ?? (typeof window !== 'undefined' && window.localStorage ? window.localStorage : null);
    if (!target) return false;
    const payload: StoredCookieConsent = {
      choice,
      updatedAt: Date.now(),
    };
    target.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export interface UseCookieConsentReturn {
  choice: CookieConsentChoice | null;
  isVisible: boolean;
  isClosing: boolean;
  acceptAll: () => void;
  acceptEssential: () => void;
  reopenPreferences: () => void;
  dismissWithoutChange: () => void;
}

export function useCookieConsent(): UseCookieConsentReturn {
  const [choice, setChoice] = useState<CookieConsentChoice | null>(() => readStoredCookieConsent());
  const [isVisible, setIsVisible] = useState<boolean>(() => readStoredCookieConsent() === null);
  const [isClosing, setIsClosing] = useState<boolean>(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearCloseTimer();
    };
  }, [clearCloseTimer]);

  const animateClose = useCallback(() => {
    clearCloseTimer();
    setIsClosing(true);
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;
      setIsClosing(false);
      setIsVisible(false);
    }, CLOSE_ANIMATION_MS);
  }, [clearCloseTimer]);

  const saveAndClose = useCallback(
    (nextChoice: CookieConsentChoice) => {
      setChoice(nextChoice);
      saveStoredCookieConsent(nextChoice);
      animateClose();
    },
    [animateClose],
  );

  const acceptAll = useCallback(() => {
    saveAndClose('accepted');
  }, [saveAndClose]);

  const acceptEssential = useCallback(() => {
    saveAndClose('essential');
  }, [saveAndClose]);

  const reopenPreferences = useCallback(() => {
    clearCloseTimer();
    setIsClosing(false);
    setIsVisible(true);
  }, [clearCloseTimer]);

  const dismissWithoutChange = useCallback(() => {
    animateClose();
  }, [animateClose]);

  return {
    choice,
    isVisible,
    isClosing,
    acceptAll,
    acceptEssential,
    reopenPreferences,
    dismissWithoutChange,
  };
}
