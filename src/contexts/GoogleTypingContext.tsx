import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  GOOGLE_TYPING_OPTIONS,
  GoogleTypingCode,
  GoogleTypingOption,
} from '../utils/googleTyping';

interface GoogleTypingContextValue {
  typingLang: GoogleTypingCode;
  setTypingLang: (code: GoogleTypingCode) => void;
  currentOption: GoogleTypingOption;
}

const STORAGE_KEY = 'ajs_google_typing_itc';

const GoogleTypingContext = createContext<GoogleTypingContextValue>({
  typingLang: 'en',
  setTypingLang: () => undefined,
  currentOption: GOOGLE_TYPING_OPTIONS[0],
});

function readStoredTypingLang(): GoogleTypingCode {
  try {
    const val = localStorage.getItem(STORAGE_KEY) as GoogleTypingCode | null;
    if (val && GOOGLE_TYPING_OPTIONS.some((o) => o.code === val)) {
      return val;
    }
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export const GoogleTypingProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [typingLang, setTypingLangState] = useState<GoogleTypingCode>(readStoredTypingLang);

  const setTypingLang = (code: GoogleTypingCode) => {
    setTypingLangState(code);
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        if (GOOGLE_TYPING_OPTIONS.some((o) => o.code === e.newValue)) {
          setTypingLangState(e.newValue as GoogleTypingCode);
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const currentOption =
    GOOGLE_TYPING_OPTIONS.find((o) => o.code === typingLang) || GOOGLE_TYPING_OPTIONS[0];

  return (
    <GoogleTypingContext.Provider value={{ typingLang, setTypingLang, currentOption }}>
      {children}
    </GoogleTypingContext.Provider>
  );
};

export function useGoogleTypingContext(): GoogleTypingContextValue {
  return useContext(GoogleTypingContext);
}
