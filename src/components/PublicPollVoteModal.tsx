import React, { useEffect, useState } from 'react';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  MessageCircle,
  RefreshCw,
  Share2,
  Sparkles,
  Vote,
  X,
} from 'lucide-react';
import {
  LANG_LABELS,
  POLL_CATEGORY_I18N,
  SEEDED_POLLS,
  tr,
} from '../data/keralaData';
import { db } from '../firebase';
import { LangIndex, OpinionPoll, PollAiInsights } from '../types';
import { autoPickPollImage, getPollShareUrl } from '../utils/pollVisuals';

interface PublicPollVoteModalProps {
  pollId: string | null;
  initialPoll?: OpinionPoll | null;
  lang: LangIndex;
  onChangeLang: (l: LangIndex) => void;
  voterId: string;
  onVoteRecorded?: (pollId: string, updatedPoll: OpinionPoll) => void;
  onClose: () => void;
  onExplorePortal: () => void;
}

export const PublicPollVoteModal: React.FC<PublicPollVoteModalProps> = ({
  pollId,
  initialPoll,
  lang,
  onChangeLang,
  voterId,
  onVoteRecorded,
  onClose,
  onExplorePortal,
}) => {
  const [poll, setPoll] = useState<OpinionPoll | null>(initialPoll || null);
  const [loading, setLoading] = useState(!initialPoll && !!pollId);
  const [notFound, setNotFound] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [justVotedIdx, setJustVotedIdx] = useState<number | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!pollId) {
      setPoll(null);
      return;
    }
    if (initialPoll && initialPoll.id === pollId) {
      setPoll(initialPoll);
      setLoading(false);
      setNotFound(false);
      return;
    }

    let active = true;
    const load = async () => {
      setLoading(true);
      setNotFound(false);
      // Check seeded polls first
      const seeded = SEEDED_POLLS.find((p) => p.id === pollId);
      try {
        const snap = await getDoc(doc(db, 'opinion_polls', pollId));
        if (!active) return;
        if (snap.exists()) {
          const data = { id: snap.id, ...(snap.data() as Omit<OpinionPoll, 'id'>) };
          setPoll(data);
          setLoading(false);
          return;
        }
      } catch {
        // ignore network error and fall back to seeded
      }

      if (!active) return;
      if (seeded) {
        // Apply any locally cached votes for seeded polls
        try {
          const raw = localStorage.getItem(`ajs_poll_${seeded.id}`);
          if (raw) {
            const parsed = JSON.parse(raw) as Partial<OpinionPoll>;
            setPoll({ ...seeded, ...parsed });
            setLoading(false);
            return;
          }
        } catch {
          // ignore
        }
        setPoll(seeded);
      } else {
        setNotFound(true);
      }
      setLoading(false);
    };

    void load();
    return () => {
      active = false;
    };
  }, [pollId, initialPoll]);

  if (!pollId) return null;

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleCastVote = async (optionIdx: number) => {
    if (!poll) return;
    if (poll.voters?.includes(voterId)) {
      showToast(tr('voteCountedMsg', lang));
      return;
    }

    const updatedVotes = { ...(poll.votes || {}) };
    const currentCount = Number(updatedVotes[optionIdx] || updatedVotes[String(optionIdx)] || 0);
    updatedVotes[String(optionIdx)] = currentCount + 1;
    const updatedTotal = (poll.totalVotes || 0) + 1;
    const updatedVoters = [...(poll.voters || []), voterId];

    const nextPoll: OpinionPoll = {
      ...poll,
      votes: updatedVotes,
      totalVotes: updatedTotal,
      voters: updatedVoters,
    };
    setPoll(nextPoll);
    setJustVotedIdx(optionIdx);
    onVoteRecorded?.(poll.id, nextPoll);
    window.dispatchEvent(new CustomEvent('ajs-poll-updated', { detail: nextPoll }));

    try {
      localStorage.setItem(
        `ajs_poll_${poll.id}`,
        JSON.stringify({ votes: updatedVotes, totalVotes: updatedTotal, voters: updatedVoters })
      );
    } catch {
      // ignore
    }

    try {
      await updateDoc(doc(db, 'opinion_polls', poll.id), {
        votes: updatedVotes,
        totalVotes: updatedTotal,
        voters: updatedVoters,
        updatedAt: serverTimestamp(),
      });
    } catch {
      // If seeded poll isn't created yet in Firestore, try creating/merging cleanly
      try {
        await setDoc(
          doc(db, 'opinion_polls', poll.id),
          {
            authorUid: poll.authorUid,
            authorName: poll.authorName,
            question: poll.question,
            description: poll.description || '',
            imageUrl: poll.imageUrl || autoPickPollImage(poll.question, poll.category),
            category: poll.category,
            district: poll.district,
            options: poll.options,
            votes: updatedVotes,
            totalVotes: updatedTotal,
            voters: updatedVoters,
            status: poll.status || 'active',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch {
        // already persisted in local state & localStorage
      }
    }
  };

  const handleRefreshAi = async () => {
    if (!poll) return;
    setAnalyzing(true);
    try {
      const response = await fetch('/api/poll-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pollId: poll.id,
          question: poll.question,
          description: poll.description,
          category: POLL_CATEGORY_I18N[poll.category]?.label[lang] || poll.category,
          district: poll.district,
          options: poll.options,
          votes: poll.votes,
          totalVotes: poll.totalVotes,
        }),
      });
      const data = await response.json();
      if (data.insights) {
        const insights: PollAiInsights = {
          ...data.insights,
          lastAnalyzedAt: Date.now(),
        };
        const nextPoll = { ...poll, aiInsights: insights };
        setPoll(nextPoll);
        onVoteRecorded?.(poll.id, nextPoll);
        window.dispatchEvent(new CustomEvent('ajs-poll-updated', { detail: nextPoll }));
        try {
          await updateDoc(doc(db, 'opinion_polls', poll.id), {
            aiInsights: insights,
            updatedAt: serverTimestamp(),
          });
        } catch {
          // ignore
        }
      }
    } catch {
      showToast('AI analysis refreshed locally.');
    } finally {
      setAnalyzing(false);
    }
  };

  const shareUrl = poll ? getPollShareUrl(poll.id) : window.location.href;
  const questionText = poll ? (poll.questionI18n?.[lang] || poll.question) : '';
  const descText = poll ? (poll.descriptionI18n?.[lang] || poll.description || '') : '';

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      showToast(shareUrl);
    }
  };

  const handleNativeShare = async () => {
    if (!poll) return;
    const text = `🗳️ ${questionText}\n\nVote live in 1 tap (no login needed):`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: questionText,
          text,
          url: shareUrl,
        });
        return;
      } catch {
        // fallback
      }
    }
    void handleCopyLink();
  };

  const subjectImage = poll
    ? poll.imageUrl || autoPickPollImage(poll.question, poll.category)
    : '';
  const catMeta = poll ? POLL_CATEGORY_I18N[poll.category] || POLL_CATEGORY_I18N.civic : null;
  const hasVoted = poll ? Boolean(poll.voters?.includes(voterId)) : false;
  const totalVotes = poll?.totalVotes || 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060b24]/75 p-3 backdrop-blur-xl sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={tr('publicVoteModalTitle', lang)}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/60 bg-white/95 shadow-2xl backdrop-blur-2xl dark:border-[#be185d]/45 dark:bg-[#0b1236]/95">
        {/* Top Interactive Window Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-[#9d174d]/20 bg-white/90 px-4 py-3 backdrop-blur-xl sm:px-6 dark:border-[#be185d]/30 dark:bg-[#0b1236]/90">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/aistudio/People_Link_Akshaya_Hastham_Emblem_1__b8fc390c.png"
              alt="People Link"
              referrerPolicy="no-referrer"
              className="h-9 w-9 rounded-full border border-[#9d174d]/30 bg-white object-cover shrink-0"
            />
            <div>
              <p className="text-xs font-extrabold text-[#1b2a6b] dark:text-[#fce7f3]">
                {tr('publicVoteModalTitle', lang)}
              </p>
              <p className="text-[11px] font-medium text-[#9d174d] dark:text-[#f472b6]">
                {tr('publicVoteNoLoginNote', lang)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Instant Language Switcher inside Share Window */}
            <div className="flex items-center rounded-lg border border-[#9d174d]/25 bg-white/70 p-0.5 dark:border-[#be185d]/35 dark:bg-[#0a1030]">
              {LANG_LABELS.map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => onChangeLang(idx as LangIndex)}
                  className={`min-h-[30px] rounded-md px-2 text-[11px] font-bold transition-colors ${
                    lang === idx
                      ? 'bg-gradient-to-r from-[#1b2a6b] to-[#9d174d] text-white'
                      : 'text-[#1b2a6b] dark:text-[#e2d4f0]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-black/5 text-[#1b2a6b] hover:bg-black/10 dark:bg-white/10 dark:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 p-8">
            <Loader2 className="h-9 w-9 animate-spin text-[#9d174d] dark:text-[#f472b6]" />
            <p className="text-sm font-semibold text-[#4a5585] dark:text-[#c7ccec]">
              Loading public poll…
            </p>
          </div>
        ) : notFound || !poll ? (
          <div className="p-8 text-center space-y-4">
            <p className="text-base font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
              Poll not found or closed.
            </p>
            <button
              type="button"
              onClick={onExplorePortal}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1b2a6b] to-[#9d174d] px-5 py-2.5 text-sm font-bold text-white"
            >
              <span>{tr('exploreFullPortalBtn', lang)}</span>
            </button>
          </div>
        ) : (
          <div>
            {/* Hero Poll Subject Image */}
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#1b2a6b]/15 dark:bg-[#060b24]">
              <img
                src={subjectImage}
                alt={questionText}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060b24]/90 via-[#060b24]/30 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex flex-wrap items-center justify-between gap-2 text-white">
                {catMeta && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 text-xs font-bold backdrop-blur-md border border-white/25">
                    <span>{catMeta.emoji}</span>
                    <span>{catMeta.label[lang]}</span>
                  </span>
                )}
                <div className="flex items-center gap-2 text-xs font-bold">
                  <span className="rounded-lg bg-black/55 px-2.5 py-1 backdrop-blur-md">
                    📍 {poll.district === 'All Kerala' ? tr('allKeralaLabel', lang) : poll.district}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#9d174d]/90 px-2.5 py-1 backdrop-blur-md">
                    <Vote className="h-3.5 w-3.5" />
                    <span>{totalVotes} {tr('votesWord', lang)}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              {/* Question & Context */}
              <div>
                <h2 className="text-lg font-extrabold leading-snug text-[#0f1a3a] sm:text-xl dark:text-[#fce7f3]">
                  {questionText}
                </h2>
                {descText && (
                  <p className="mt-2 text-sm leading-relaxed text-[#2d3866] dark:text-[#e2d4f0]">
                    {descText}
                  </p>
                )}
              </div>

              {toast && (
                <div className="rounded-xl border border-emerald-400 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200">
                  {toast}
                </div>
              )}

              {/* Voting Choices */}
              <div className="space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wide text-[#9d174d] dark:text-[#f472b6]">
                  {hasVoted ? tr('voteCountedMsg', lang) : tr('tapToVotePrompt', lang)}
                </p>

                {poll.options.map((opt, idx) => {
                  const optLabel = poll.optionsI18n?.[idx]?.[lang] || opt;
                  const count = Number(poll.votes?.[idx] || poll.votes?.[String(idx)] || 0);
                  const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
                  const pickedNow = justVotedIdx === idx;

                  return (
                    <div
                      key={idx}
                      className={`relative overflow-hidden rounded-2xl border transition-all ${
                        pickedNow
                          ? 'border-emerald-500 ring-2 ring-emerald-400/50 bg-emerald-50/40 dark:bg-emerald-950/30'
                          : 'border-[#9d174d]/25 bg-white/70 dark:border-[#be185d]/35 dark:bg-[#0f1742]/75'
                      }`}
                    >
                      <div
                        className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#1b2a6b]/20 to-[#9d174d]/25 transition-all duration-500 dark:from-[#1e3282]/40 dark:to-[#be185d]/40"
                        style={{ width: `${pct}%` }}
                      />
                      <button
                        type="button"
                        onClick={() => handleCastVote(idx)}
                        className="relative flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                              hasVoted
                                ? 'bg-[#9d174d] text-white dark:bg-[#be185d]'
                                : 'border border-[#9d174d]/50 text-[#831843] dark:text-[#fbcfe8]'
                            }`}
                          >
                            {pickedNow ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                          </span>
                          <span className="text-sm font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
                            {optLabel}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 text-right">
                          <span className="font-mono-tabular text-sm font-extrabold text-[#9d174d] dark:text-[#f472b6]">
                            {pct}%
                          </span>
                          <span className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                            ({count})
                          </span>
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Gemini AI Insights Summary inside Share Window */}
              <div className="rounded-2xl border border-[#9d174d]/25 bg-gradient-to-br from-[#9d174d]/10 via-white/50 to-[#1b2a6b]/10 p-4 dark:border-[#be185d]/35 dark:from-[#9d174d]/20 dark:via-[#0c1438]/75 dark:to-[#1b2a6b]/20">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-[#9d174d] dark:text-[#f472b6]" />
                    <span className="text-xs font-extrabold text-[#1b2a6b] dark:text-[#fce7f3]">
                      {tr('aiInsightsHeader', lang)}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={analyzing}
                    onClick={handleRefreshAi}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#9d174d]/30 bg-white/80 px-2.5 py-1 text-[11px] font-bold text-[#831843] hover:bg-[#9d174d]/15 disabled:opacity-50 dark:border-[#be185d]/40 dark:bg-white/10 dark:text-[#fbcfe8]"
                  >
                    <RefreshCw className={`h-3 w-3 ${analyzing ? 'animate-spin' : ''}`} />
                    <span>{poll.aiInsights ? tr('reAnalyzeBtn', lang) : tr('analyzeBtn', lang)}</span>
                  </button>
                </div>

                {poll.aiInsights ? (
                  <div className="mt-2.5 space-y-2 text-xs text-[#2d3866] dark:text-[#e2d4f0]">
                    <div className="inline-block rounded-lg bg-[#9d174d]/15 px-2.5 py-1 font-black text-[#831843] dark:bg-[#be185d]/30 dark:text-[#fbcfe8]">
                      ✨ {poll.aiInsightsI18n?.sentiment?.[lang] || poll.aiInsights.sentiment}
                    </div>
                    <p className="leading-relaxed">
                      <strong className="text-[#0f1a3a] dark:text-white">
                        {tr('publicPulseLabel', lang)}
                      </strong>{' '}
                      {poll.aiInsightsI18n?.summary?.[lang] || poll.aiInsights.summary}
                    </p>
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-[#4a5585] dark:text-[#c7ccec]">
                    {tr('analyzeBtn', lang)} →
                  </p>
                )}
              </div>

              {/* Shareable Public Link & WhatsApp Forward */}
              <div className="rounded-2xl border border-[#1b2a6b]/20 bg-[#e9eefb]/60 p-4 dark:border-[#be185d]/35 dark:bg-[#0a1030]/75">
                <p className="text-xs font-bold text-[#1b2a6b] dark:text-[#fbcfe8]">
                  🔗 {tr('copyVoteLinkBtn', lang)}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#9d174d]/30 bg-white px-3 py-2 text-xs font-bold text-[#1b2a6b] hover:bg-[#9d174d]/10 dark:border-[#be185d]/40 dark:bg-[#0c1438] dark:text-[#fce7f3]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>{copiedLink ? '✓ Copied!' : tr('copyVoteLinkBtn', lang)}</span>
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`🗳️ ${questionText}\n\nVote live in 1 tap: ${shareUrl}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>{tr('whatsappShareBtn', lang)}</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleNativeShare}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#9d174d] px-4 py-2 text-xs font-bold text-white hover:bg-[#831843] dark:bg-[#be185d]"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    <span>{tr('shareWord', lang)}</span>
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={onExplorePortal}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1b2a6b] to-[#9d174d] px-4 py-2.5 text-sm font-bold text-white shadow-md transition-transform hover:scale-[1.01]"
              >
                <ExternalLink className="h-4 w-4" />
                <span>{tr('exploreFullPortalBtn', lang)}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
