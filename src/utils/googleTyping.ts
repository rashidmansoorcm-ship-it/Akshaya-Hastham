export type GoogleTypingCode =
  | 'en'
  | 'ml-t-i0-und'
  | 'hi-t-i0-und'
  | 'ta-t-i0-und'
  | 'kn-t-i0-und'
  | 'te-t-i0-und'
  | 'bn-t-i0-und'
  | 'ar-t-i0-und';

export interface GoogleTypingOption {
  code: GoogleTypingCode;
  shortLabel: string;
  label: string;
  nativeName: string;
  exampleRoman: string;
  exampleNative: string;
}

export const GOOGLE_TYPING_OPTIONS: GoogleTypingOption[] = [
  {
    code: 'en',
    shortLabel: 'EN',
    label: 'English (Standard)',
    nativeName: 'English',
    exampleRoman: 'hello',
    exampleNative: 'hello',
  },
  {
    code: 'ml-t-i0-und',
    shortLabel: 'ML · Manglish',
    label: 'Manglish → മലയാളം',
    nativeName: 'മലയാളം',
    exampleRoman: 'namaskaram',
    exampleNative: 'നമസ്കാരം',
  },
  {
    code: 'hi-t-i0-und',
    shortLabel: 'HI · Hinglish',
    label: 'Hinglish → हिन्दी',
    nativeName: 'हिन्दी',
    exampleRoman: 'namaste',
    exampleNative: 'नमस्ते',
  },
  {
    code: 'ta-t-i0-und',
    shortLabel: 'TA · Tanglish',
    label: 'Tanglish → தமிழ்',
    nativeName: 'தமிழ்',
    exampleRoman: 'vanakkam',
    exampleNative: 'வணக்கம்',
  },
  {
    code: 'kn-t-i0-und',
    shortLabel: 'KN · Kanglish',
    label: 'Kanglish → ಕನ್ನಡ',
    nativeName: 'ಕನ್ನಡ',
    exampleRoman: 'namaskara',
    exampleNative: 'ನಮಸ್ಕಾರ',
  },
  {
    code: 'te-t-i0-und',
    shortLabel: 'TE · Tenglish',
    label: 'Tenglish → తెలుగు',
    nativeName: 'తెలుగు',
    exampleRoman: 'namaskaram',
    exampleNative: 'నమస్కారం',
  },
  {
    code: 'bn-t-i0-und',
    shortLabel: 'BN · Benglish',
    label: 'Benglish → বাংলা',
    nativeName: 'বাংলা',
    exampleRoman: 'nomoshkar',
    exampleNative: 'নমস্কার',
  },
  {
    code: 'ar-t-i0-und',
    shortLabel: 'AR · Arabic',
    label: 'Arabizi → العربية',
    nativeName: 'العربية',
    exampleRoman: 'marhaba',
    exampleNative: 'مرحبا',
  },
];

// In-memory LRU-like cache so repeated phonetic words return instantaneously
const suggestionCache = new Map<string, string[]>();

export async function fetchGoogleTransliteration(
  word: string,
  itc: GoogleTypingCode,
  signal?: AbortSignal
): Promise<string[]> {
  if (itc === 'en') return [];
  const clean = word.trim();
  if (!clean || !/^[a-zA-Z0-9']+$/.test(clean)) return [];

  const cacheKey = `${itc}::${clean.toLowerCase()}`;
  const cached = suggestionCache.get(cacheKey);
  if (cached) return cached;

  // 1. Try local Express proxy (/api/transliterate) when running with backend server
  try {
    const res = await fetch(
      `/api/transliterate?text=${encodeURIComponent(clean)}&itc=${encodeURIComponent(itc)}`,
      { signal }
    );
    if (res.ok) {
      const json = (await res.json()) as { candidates?: string[] };
      if (Array.isArray(json.candidates) && json.candidates.length > 0) {
        const list = Array.from(new Set([...json.candidates, clean])).slice(0, 6);
        suggestionCache.set(cacheKey, list);
        return list;
      }
    }
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') return [];
  }

  // 2. Direct CORS request to Google Input Tools (works on static hosts e.g. Cloudflare Workers)
  try {
    const directUrl = `https://inputtools.google.com/request?text=${encodeURIComponent(
      clean
    )}&itc=${encodeURIComponent(itc)}&num=6&cp=0&cs=1&ie=utf-8&oe=utf-8`;
    const res = await fetch(directUrl, { signal });
    if (res.ok) {
      const data = await res.json();
      if (
        Array.isArray(data) &&
        data[0] === 'SUCCESS' &&
        Array.isArray(data[1]?.[0]?.[1])
      ) {
        const list = Array.from(new Set([...(data[1][0][1] as string[]), clean])).slice(0, 6);
        suggestionCache.set(cacheKey, list);
        return list;
      }
    }
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') return [];
  }

  return [clean];
}

/**
 * Extracts the Latin token immediately preceding the caret position.
 */
export function extractActiveWord(
  value: string,
  caretPos: number
): { word: string; start: number; end: number } | null {
  const safePos = Math.max(0, Math.min(caretPos, value.length));
  const before = value.slice(0, safePos);
  const match = before.match(/([a-zA-Z][a-zA-Z0-9']*)$/);
  if (!match) return null;
  const word = match[1];
  const start = safePos - word.length;
  return { word, start, end: safePos };
}
