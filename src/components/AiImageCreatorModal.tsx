import React, { useEffect, useState } from 'react';
import {
  Check,
  Download,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import { GoogleTypingInput, GoogleTypingTextarea } from './GoogleTypingField';
import { AiVisualDesign, renderAiDesignToDataUrl } from '../utils/aiImageRenderer';
import { LangIndex } from '../types';

interface AiImageCreatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectImage?: (dataUrl: string, design: AiVisualDesign) => void;
  initialPrompt?: string;
  initialBadge?: string;
  lang: LangIndex;
}

const STYLE_PRESETS = [
  'Kerala Civic Poster',
  'Modern Glassmorphic Banner',
  'Editorial Citizen Poll Art',
  'Social Awareness Flyer',
  'Digital Kerala Futuristic',
];

const QUICK_PROMPTS = [
  'Free Aadhaar & Ration Card Document Camp at Akshaya Kendra',
  'Kerala Solar Roof Subsidy & Green Energy Citizen Drive',
  'Urgent Blood Donation & Youth Volunteer Solidarity Drive',
  'Public Opinion Debate on Smart KSRTC Electric Buses',
];

export const AiImageCreatorModal: React.FC<AiImageCreatorModalProps> = ({
  isOpen,
  onClose,
  onSelectImage,
  initialPrompt = '',
  initialBadge = 'AKSHAYA JANA SAHAYA',
  lang,
}) => {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [subtitle, setSubtitle] = useState('');
  const [badge, setBadge] = useState(initialBadge);
  const [style, setStyle] = useState(STYLE_PRESETS[0]);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '1:1' | '4:3'>('16:9');
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [lastDesign, setLastDesign] = useState<AiVisualDesign | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (initialPrompt) setPrompt(initialPrompt);
      if (initialBadge) setBadge(initialBadge);
      setErrorMsg('');
    }
  }, [isOpen, initialPrompt, initialBadge]);

  if (!isOpen) return null;

  const handleGenerate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!prompt.trim() || prompt.trim().length < 3) {
      setErrorMsg('Please enter an image or poster description (minimum 3 characters).');
      return;
    }

    setGenerating(true);
    setErrorMsg('');

    try {
      const response = await fetch('/api/ai-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.trim(),
          subtitle: subtitle.trim(),
          badge: badge.trim() || 'AKSHAYA JANA SAHAYA',
          style,
          aspectRatio,
          lang,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.design) {
        throw new Error(data.error || 'Unable to create AI image.');
      }

      const design = data.design as AiVisualDesign;
      const renderedUrl = await renderAiDesignToDataUrl(design, 'image/jpeg');
      setLastDesign(design);
      setPreviewUrl(renderedUrl);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'AI Image Creation could not reach the server. Please check your connection.'
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadPng = async () => {
    if (!lastDesign) return;
    try {
      const pngUrl = await renderAiDesignToDataUrl(lastDesign, 'image/png');
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = `akshaya-ai-poster-${Date.now()}.png`;
      a.click();
    } catch {
      if (previewUrl) {
        const a = document.createElement('a');
        a.href = previewUrl;
        a.download = `akshaya-ai-poster-${Date.now()}.jpg`;
        a.click();
      }
    }
  };

  const handleUseImage = () => {
    if (previewUrl && lastDesign && onSelectImage) {
      onSelectImage(previewUrl, lastDesign);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060b24]/75 p-3 backdrop-blur-xl sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="AI Image & Poster Creator"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/60 bg-white/95 p-5 shadow-2xl backdrop-blur-2xl sm:p-6 dark:border-[#be185d]/45 dark:bg-[#0b1236]/95">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#9d174d]/20 pb-4 dark:border-[#be185d]/30">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1b2a6b] to-[#9d174d] text-white shadow-md">
              <Wand2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#0f1a3a] sm:text-lg dark:text-[#fce7f3]">
                ✨ AI Image &amp; Poster Creation
              </h3>
              <p className="text-xs text-[#4a5585] dark:text-[#c7ccec]">
                Create high-resolution civic posters, news graphics &amp; poll visuals in English, Manglish or Hinglish.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI Image Creator"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-black/5 text-[#1b2a6b] hover:bg-black/10 dark:bg-white/10 dark:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleGenerate} className="mt-5 space-y-4">
          {/* Quick Prompt Ideas */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-[#64748b] dark:text-[#94a3b8]">
              Quick Ideas:
            </span>
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setPrompt(q)}
                className="rounded-lg border border-[#9d174d]/20 bg-[#9d174d]/5 px-2 py-1 text-[11px] font-semibold text-[#1b2a6b] hover:bg-[#9d174d]/15 dark:border-[#be185d]/35 dark:bg-white/5 dark:text-[#e2d4f0]"
              >
                {q.slice(0, 36)}…
              </button>
            ))}
          </div>

          {/* Prompt Input with Google Typing */}
          <div>
            <label className="block text-xs font-bold text-[#1b2a6b] dark:text-[#fbcfe8]">
              Describe Your Poster or Poll Artwork *
            </label>
            <GoogleTypingTextarea
              rows={2}
              required
              value={prompt}
              onValueChange={setPrompt}
              placeholder="e.g. Free Aadhaar Camp this Sunday at Kozhikode Akshaya Kendra (supports Manglish / Hinglish!)"
              className="w-full rounded-xl border border-[#9d174d]/30 bg-white p-3 text-xs sm:text-sm font-medium text-[#0a1128] placeholder:text-[#64748b] focus:border-[#9d174d] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-white dark:placeholder:text-[#94a3b8] dark:focus:border-[#f472b6]"
            />
          </div>

          {/* Optional Subtitle & Badge */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                Subtitle / Timing / Venue (optional)
              </label>
              <GoogleTypingInput
                type="text"
                value={subtitle}
                onValueChange={setSubtitle}
                placeholder="e.g. Sunday 9:30 AM – 4:00 PM · Town Hall"
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3 text-xs font-medium text-[#0a1128] placeholder:text-[#64748b] focus:border-[#9d174d] focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-white dark:placeholder:text-[#94a3b8]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                Top Badge Tag
              </label>
              <GoogleTypingInput
                type="text"
                value={badge}
                onValueChange={setBadge}
                placeholder="AKSHAYA JANA SAHAYA"
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3 text-xs font-medium text-[#0a1128] placeholder:text-[#64748b] focus:border-[#9d174d] focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-white dark:placeholder:text-[#94a3b8]"
              />
            </div>
          </div>

          {/* Style & Aspect Ratio */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                Visual Style
              </label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3 text-xs font-semibold text-[#0a1128] focus:border-[#9d174d] focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-white"
              >
                {STYLE_PRESETS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                Aspect Ratio
              </label>
              <div className="mt-1 grid grid-cols-3 gap-1.5">
                {(['16:9', '1:1', '4:3'] as const).map((ratio) => (
                  <button
                    key={ratio}
                    type="button"
                    onClick={() => setAspectRatio(ratio)}
                    className={`min-h-[40px] rounded-xl border text-xs font-bold transition-colors ${
                      aspectRatio === ratio
                        ? 'border-[#9d174d] bg-gradient-to-r from-[#1b2a6b] to-[#9d174d] text-white'
                        : 'border-[#9d174d]/25 bg-white text-[#1b2a6b] hover:bg-[#9d174d]/10 dark:border-[#be185d]/40 dark:bg-[#0c1438] dark:text-[#e2d4f0]'
                    }`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-red-300 bg-red-50 p-3 text-xs font-semibold text-red-800 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={generating}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1b2a6b] to-[#9d174d] px-5 py-2.5 text-sm font-bold text-white shadow-md transition-transform hover:scale-[1.01] active:scale-95 disabled:opacity-60 dark:from-[#1e3282] dark:to-[#be185d]"
          >
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Generating AI Artwork…</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>{previewUrl ? 'Regenerate AI Image' : 'Create AI Image Now'}</span>
              </>
            )}
          </button>
        </form>

        {/* Preview & Export */}
        {previewUrl && (
          <div className="mt-5 space-y-3 rounded-2xl border border-[#9d174d]/25 bg-[#9d174d]/5 p-4 dark:border-[#be185d]/35 dark:bg-[#0a1030]/75">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1b2a6b] dark:text-[#fce7f3]">
                <ImageIcon className="h-4 w-4 text-[#9d174d] dark:text-[#f472b6]" />
                <span>AI Generated Preview</span>
              </span>
              <button
                type="button"
                onClick={() => void handleGenerate()}
                disabled={generating}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#9d174d] hover:underline dark:text-[#f472b6]"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${generating ? 'animate-spin' : ''}`} />
                <span>Variation</span>
              </button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#9d174d]/30 bg-black/20">
              <img
                src={previewUrl}
                alt="AI Generated Poster"
                className="mx-auto max-h-[380px] w-full object-contain"
              />
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleDownloadPng}
                className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#9d174d]/30 bg-white px-4 py-2 text-xs font-bold text-[#1b2a6b] hover:bg-[#9d174d]/10 dark:border-[#be185d]/40 dark:bg-[#0c1438] dark:text-[#fce7f3]"
              >
                <Download className="h-4 w-4" />
                <span>Download HD PNG</span>
              </button>

              {onSelectImage && (
                <button
                  type="button"
                  onClick={handleUseImage}
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-emerald-700"
                >
                  <Check className="h-4 w-4" />
                  <span>Attach Image to Post / Poll</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
