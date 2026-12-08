import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, Sparkles, X } from 'lucide-react';
import { useGoogleTypingContext } from '../contexts/GoogleTypingContext';
import {
  extractActiveWord,
  fetchGoogleTransliteration,
  GOOGLE_TYPING_OPTIONS,
  GoogleTypingCode,
} from '../utils/googleTyping';

interface UsePhoneticTypingParams {
  value: string;
  onValueChange: (val: string) => void;
  disabled?: boolean;
}

function usePhoneticTyping({ value, onValueChange, disabled }: UsePhoneticTypingParams) {
  const { typingLang, setTypingLang, currentOption } = useGoogleTypingContext();
  const [candidates, setCandidates] = useState<string[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [activeToken, setActiveToken] = useState<{
    word: string;
    start: number;
    end: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<number | null>(null);

  const clearSuggestions = () => {
    setCandidates([]);
    setActiveToken(null);
    setSelectedIdx(0);
  };

  useEffect(() => {
    if (typingLang === 'en' || disabled) {
      clearSuggestions();
    }
  }, [typingLang, disabled]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, []);

  const triggerLookup = (nextValue: string, caretPos: number) => {
    if (typingLang === 'en' || disabled) {
      clearSuggestions();
      return;
    }

    const token = extractActiveWord(nextValue, caretPos);
    if (!token || token.word.length < 1) {
      clearSuggestions();
      return;
    }

    setActiveToken(token);
    if (debounceRef.current) window.clearTimeout(debounceRef.current);

    debounceRef.current = window.setTimeout(async () => {
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setLoading(true);
      const list = await fetchGoogleTransliteration(token.word, typingLang, ctrl.signal);
      if (!ctrl.signal.aborted) {
        setCandidates(list);
        setSelectedIdx(0);
        setLoading(false);
      }
    }, 110);
  };

  const commitCandidate = (choice: string, appendSpace = false) => {
    if (!activeToken) return;
    const suffix = appendSpace ? ' ' : '';
    const nextValue =
      value.slice(0, activeToken.start) + choice + suffix + value.slice(activeToken.end);
    const nextCaret = activeToken.start + choice.length + suffix.length;
    onValueChange(nextValue);
    clearSuggestions();

    window.requestAnimationFrame(() => {
      const el = inputRef.current;
      if (el) {
        el.focus();
        try {
          el.setSelectionRange(nextCaret, nextCaret);
        } catch {
          // ignore on unsupported input types
        }
      }
    });
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const nextVal = e.target.value;
    const caretPos = e.target.selectionStart ?? nextVal.length;
    onValueChange(nextVal);
    triggerLookup(nextVal, caretPos);
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    if (typingLang === 'en' || candidates.length === 0 || !activeToken) {
      return;
    }

    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx((prev) => (prev + 1) % candidates.length);
      return;
    }

    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx((prev) => (prev - 1 + candidates.length) % candidates.length);
      return;
    }

    if (e.key === ' ') {
      e.preventDefault();
      const choice = candidates[selectedIdx] || candidates[0] || activeToken.word;
      commitCandidate(choice, true);
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      const choice = candidates[selectedIdx] || candidates[0] || activeToken.word;
      commitCandidate(choice, false);
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      clearSuggestions();
      return;
    }

    if (/^[1-6]$/.test(e.key)) {
      const idx = Number(e.key) - 1;
      if (candidates[idx]) {
        e.preventDefault();
        commitCandidate(candidates[idx], true);
      }
    }
  };

  return {
    inputRef,
    typingLang,
    setTypingLang,
    currentOption,
    candidates,
    selectedIdx,
    setSelectedIdx,
    activeToken,
    loading,
    pickerOpen,
    setPickerOpen,
    commitCandidate,
    clearSuggestions,
    handleChange,
    handleKeyDown,
  };
}

interface CandidatePopupProps {
  typingLang: GoogleTypingCode;
  currentLabel: string;
  candidates: string[];
  selectedIdx: number;
  loading: boolean;
  onSelect: (choice: string) => void;
  onDismiss: () => void;
}

const CandidatePopup: React.FC<CandidatePopupProps> = ({
  typingLang,
  currentLabel,
  candidates,
  selectedIdx,
  loading,
  onSelect,
  onDismiss,
}) => {
  if (typingLang === 'en' || (candidates.length === 0 && !loading)) return null;

  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 rounded-xl border border-[#9d174d]/35 bg-white/95 px-2.5 py-1.5 text-xs shadow-lg backdrop-blur-xl dark:border-[#f472b6]/40 dark:bg-[#0d153e]/95">
      <span className="inline-flex items-center gap-1 font-bold text-[#9d174d] dark:text-[#f472b6]">
        <Keyboard className="h-3.5 w-3.5 shrink-0" />
        <span className="text-[11px]">{currentLabel}:</span>
      </span>

      {candidates.map((cand, idx) => (
        <button
          key={`${cand}-${idx}`}
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            onSelect(cand);
          }}
          className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-bold transition-colors ${
            idx === selectedIdx
              ? 'bg-gradient-to-r from-[#1b2a6b] to-[#9d174d] text-white shadow-sm'
              : 'border border-[#9d174d]/20 bg-[#9d174d]/8 text-[#0f1a3a] hover:bg-[#9d174d]/20 dark:border-white/15 dark:bg-white/10 dark:text-white'
          }`}
        >
          <span className="text-[10px] opacity-75">{idx + 1}.</span>
          <span>{cand}</span>
        </button>
      ))}

      <span className="ml-auto hidden text-[10px] text-[#64748b] sm:inline dark:text-[#94a3b8]">
        Space / 1-{Math.min(candidates.length, 6)}
      </span>
      <button
        type="button"
        onMouseDown={(e) => {
          e.preventDefault();
          onDismiss();
        }}
        className="rounded p-0.5 text-[#64748b] hover:text-[#9d174d] dark:text-[#94a3b8]"
        aria-label="Close suggestions"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
};

interface InlineScriptSwitchProps {
  typingLang: GoogleTypingCode;
  pickerOpen: boolean;
  setPickerOpen: (v: boolean) => void;
  setTypingLang: (c: GoogleTypingCode) => void;
}

const InlineScriptSwitch: React.FC<InlineScriptSwitchProps> = ({
  typingLang,
  pickerOpen,
  setPickerOpen,
  setTypingLang,
}) => {
  const active = typingLang !== 'en';
  const shortCode = typingLang === 'en' ? 'EN' : typingLang.split('-')[0].toUpperCase();

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setPickerOpen(!pickerOpen)}
        title="Google Phonetic Typing (Manglish, Hinglish, Tanglish...)"
        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-extrabold transition-colors ${
          active
            ? 'bg-gradient-to-r from-[#1b2a6b] to-[#9d174d] text-white shadow-sm'
            : 'border border-[#9d174d]/25 bg-[#9d174d]/8 text-[#1b2a6b] hover:bg-[#9d174d]/15 dark:border-[#be185d]/35 dark:bg-[#121d4d] dark:text-[#fbcfe8]'
        }`}
      >
        <Keyboard className="h-3 w-3 shrink-0" />
        <span>G-Type: {shortCode}</span>
      </button>

      {pickerOpen && (
        <div className="absolute right-0 top-full z-40 mt-1 w-56 rounded-2xl border border-[#9d174d]/30 bg-white/95 p-1.5 shadow-2xl backdrop-blur-2xl dark:border-[#be185d]/45 dark:bg-[#0b1236]/95">
          <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#9d174d] dark:text-[#f472b6]">
            Google Phonetic Typing
          </div>
          {GOOGLE_TYPING_OPTIONS.map((opt) => (
            <button
              key={opt.code}
              type="button"
              onClick={() => {
                setTypingLang(opt.code);
                setPickerOpen(false);
              }}
              className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors ${
                typingLang === opt.code
                  ? 'bg-gradient-to-r from-[#1b2a6b] to-[#9d174d] font-bold text-white'
                  : 'text-[#0f1a3a] hover:bg-[#9d174d]/10 dark:text-[#fce7f3] dark:hover:bg-white/10'
              }`}
            >
              <span>{opt.label}</span>
              <span className="text-[10px] opacity-80">{opt.exampleNative}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export interface GoogleTypingInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  value: string;
  onValueChange: (val: string) => void;
  wrapperClassName?: string;
  showInlineSwitch?: boolean;
}

export const GoogleTypingInput: React.FC<GoogleTypingInputProps> = ({
  value,
  onValueChange,
  wrapperClassName = '',
  showInlineSwitch = true,
  className = '',
  onKeyDown,
  onBlur,
  ...rest
}) => {
  const {
    inputRef,
    typingLang,
    setTypingLang,
    currentOption,
    candidates,
    selectedIdx,
    loading,
    pickerOpen,
    setPickerOpen,
    commitCandidate,
    clearSuggestions,
    handleChange,
    handleKeyDown,
  } = usePhoneticTyping({ value, onValueChange, disabled: rest.disabled });

  return (
    <div className={`relative ${wrapperClassName}`}>
      <div className="relative flex items-center">
        <input
          {...rest}
          ref={(el) => {
            inputRef.current = el;
          }}
          value={value}
          onChange={handleChange}
          onKeyDown={(e) => {
            handleKeyDown(e);
            if (!e.defaultPrevented) onKeyDown?.(e);
          }}
          onBlur={(e) => {
            window.setTimeout(() => clearSuggestions(), 150);
            onBlur?.(e);
          }}
          className={`${className} ${showInlineSwitch ? 'pr-24' : ''}`}
        />
        {showInlineSwitch && (
          <div className="absolute right-2 top-1/2 -translate-y-1/2">
            <InlineScriptSwitch
              typingLang={typingLang}
              pickerOpen={pickerOpen}
              setPickerOpen={setPickerOpen}
              setTypingLang={setTypingLang}
            />
          </div>
        )}
      </div>

      <CandidatePopup
        typingLang={typingLang}
        currentLabel={currentOption.shortLabel}
        candidates={candidates}
        selectedIdx={selectedIdx}
        loading={loading}
        onSelect={(c) => commitCandidate(c, true)}
        onDismiss={clearSuggestions}
      />
    </div>
  );
};

export interface GoogleTypingTextareaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange' | 'value'> {
  value: string;
  onValueChange: (val: string) => void;
  wrapperClassName?: string;
  showInlineSwitch?: boolean;
}

export const GoogleTypingTextarea: React.FC<GoogleTypingTextareaProps> = ({
  value,
  onValueChange,
  wrapperClassName = '',
  showInlineSwitch = true,
  className = '',
  onKeyDown,
  onBlur,
  ...rest
}) => {
  const {
    inputRef,
    typingLang,
    setTypingLang,
    currentOption,
    candidates,
    selectedIdx,
    loading,
    pickerOpen,
    setPickerOpen,
    commitCandidate,
    clearSuggestions,
    handleChange,
    handleKeyDown,
  } = usePhoneticTyping({ value, onValueChange, disabled: rest.disabled });

  return (
    <div className={`relative ${wrapperClassName}`}>
      {showInlineSwitch && (
        <div className="mb-1 flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-[#4a5585] dark:text-[#c7ccec]">
            {typingLang === 'en'
              ? 'Phonetic typing available (Manglish / Hinglish)'
              : `${currentOption.label}: type "${currentOption.exampleRoman}" + Space → ${currentOption.exampleNative}`}
          </span>
          <InlineScriptSwitch
            typingLang={typingLang}
            pickerOpen={pickerOpen}
            setPickerOpen={setPickerOpen}
            setTypingLang={setTypingLang}
          />
        </div>
      )}

      <textarea
        {...rest}
        ref={(el) => {
          inputRef.current = el;
        }}
        value={value}
        onChange={handleChange}
        onKeyDown={(e) => {
          handleKeyDown(e);
          if (!e.defaultPrevented) onKeyDown?.(e);
        }}
        onBlur={(e) => {
          window.setTimeout(() => clearSuggestions(), 150);
          onBlur?.(e);
        }}
        className={className}
      />

      <CandidatePopup
        typingLang={typingLang}
        currentLabel={currentOption.shortLabel}
        candidates={candidates}
        selectedIdx={selectedIdx}
        loading={loading}
        onSelect={(c) => commitCandidate(c, true)}
        onDismiss={clearSuggestions}
      />
    </div>
  );
};

export const GoogleTypingBar: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { typingLang, setTypingLang, currentOption } = useGoogleTypingContext();

  return (
    <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#9d174d]/30 bg-white/75 px-2.5 py-1 text-xs backdrop-blur-md dark:border-[#be185d]/40 dark:bg-[#0c1438]/85">
      <Keyboard className="h-3.5 w-3.5 text-[#9d174d] shrink-0 dark:text-[#f472b6]" />
      {!compact && (
        <span className="hidden text-[11px] font-bold text-[#1b2a6b] sm:inline dark:text-[#fce7f3]">
          Google Typing:
        </span>
      )}
      <select
        aria-label="Google Phonetic Typing Language"
        value={typingLang}
        onChange={(e) => setTypingLang(e.target.value as GoogleTypingCode)}
        className="bg-transparent text-xs font-extrabold text-[#0f1a3a] focus:outline-none dark:bg-[#0c1438] dark:text-white"
      >
        {GOOGLE_TYPING_OPTIONS.map((opt) => (
          <option key={opt.code} value={opt.code}>
            {opt.shortLabel}
          </option>
        ))}
      </select>
      {typingLang !== 'en' && (
        <span
          title={`Example: "${currentOption.exampleRoman}" → "${currentOption.exampleNative}"`}
          className="hidden items-center gap-0.5 rounded bg-[#9d174d]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#831843] md:inline-flex dark:bg-[#be185d]/30 dark:text-[#fbcfe8]"
        >
          <Sparkles className="h-2.5 w-2.5" />
          {currentOption.exampleNative}
        </span>
      )}
    </div>
  );
};
