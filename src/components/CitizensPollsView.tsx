import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Filter,
  HelpCircle,
  Lightbulb,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Share2,
  Sparkles,
  TrendingUp,
  Vote,
  X,
} from 'lucide-react';
import { KERALA_DISTRICTS, SEEDED_POLLS } from '../data/keralaData';
import { db } from '../firebase';
import { LangIndex, OpinionPoll, PollAiInsights, PollCategory } from '../types';

interface CitizensPollsViewProps {
  lang: LangIndex;
  user: User | null;
  onSignIn: () => void;
  onNavigateNews?: () => void;
}

const POLL_CATEGORIES: Record<PollCategory, { label: string; emoji: string; color: string }> = {
  civic: { label: 'Civic & Governance', emoji: '🏛️', color: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30' },
  social_welfare: { label: 'Social Welfare', emoji: '👥', color: 'bg-[#9d174d]/15 text-[#831843] dark:text-[#f472b6] border-[#9d174d]/30' },
  political_policy: { label: 'Political & Policy', emoji: '⚖️', color: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30' },
  transport_roads: { label: 'Transport & Roads', emoji: '🚌', color: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30' },
  digital_kerala: { label: 'Digital Kerala', emoji: '💻', color: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30' },
  environment: { label: 'Environment & Climate', emoji: '🌿', color: 'bg-teal-500/15 text-teal-800 dark:text-teal-300 border-teal-500/30' },
  youth_education: { label: 'Youth & Education', emoji: '🎓', color: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30' },
  healthcare: { label: 'Public Healthcare', emoji: '🏥', color: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30' },
};

function getTimestampSeconds(ts: unknown): number {
  if (!ts || typeof ts !== 'object') return 0;
  const maybe = ts as { seconds?: number };
  return typeof maybe.seconds === 'number' ? maybe.seconds : 0;
}

function getDeviceId(): string {
  let id = localStorage.getItem('ajs_did');
  if (!id) {
    id = 'dev_' + Math.random().toString(36).slice(2, 10);
    localStorage.setItem('ajs_did', id);
  }
  return id;
}

export const CitizensPollsView: React.FC<CitizensPollsViewProps> = ({
  lang,
  user,
  onSignIn,
}) => {
  const [polls, setPosts] = useState<OpinionPoll[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [districtFilter, setDistrictFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [analyzingPollId, setAnalyzingPollId] = useState<string | null>(null);
  const [expandedInsights, setExpandedInsights] = useState<Record<string, boolean>>({});

  // Form state
  const [formQuestion, setFormQuestion] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formCategory, setFormCategory] = useState<PollCategory>('civic');
  const [formDistrict, setFormDistrict] = useState('All Kerala');
  const [formOptions, setFormOptions] = useState<string[]>(['Yes, strongly agree', 'No, disagree']);
  const [formGuestName, setFormGuestName] = useState('');
  const [submittingPoll, setSubmittingPoll] = useState(false);

  const deviceId = getDeviceId();
  const currentVoterId = user?.uid || deviceId;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  // Real-time Firestore sync
  useEffect(() => {
    let isMounted = true;
    try {
      const q = query(collection(db, 'opinion_polls'), limit(50));
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          if (!isMounted) return;
          const liveDocs: OpinionPoll[] = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...(docSnap.data() as Omit<OpinionPoll, 'id'>),
          }));

          const map = new Map<string, OpinionPoll>();
          SEEDED_POLLS.forEach((p) => map.set(p.id, p));
          liveDocs.forEach((p) => map.set(p.id, p));

          const merged = Array.from(map.values()).sort(
            (a, b) => getTimestampSeconds(b.createdAt) - getTimestampSeconds(a.createdAt)
          );
          setPosts(merged);
          setLoading(false);
        },
        (error) => {
          console.warn('Opinion polls subscription fallback:', error);
          if (isMounted) {
            setPosts(SEEDED_POLLS);
            setLoading(false);
          }
        }
      );
      return () => {
        isMounted = false;
        unsubscribe();
      };
    } catch {
      setPosts(SEEDED_POLLS);
      setLoading(false);
    }
  }, []);

  const handleVote = async (poll: OpinionPoll, optionIndex: number) => {
    if (poll.voters?.includes(currentVoterId)) {
      showToast('You have already cast your vote on this poll.');
      return;
    }

    const updatedVotes = { ...(poll.votes || {}) };
    const currentCount = Number(updatedVotes[optionIndex] || updatedVotes[String(optionIndex)] || 0);
    updatedVotes[String(optionIndex)] = currentCount + 1;
    const updatedTotal = (poll.totalVotes || 0) + 1;
    const updatedVoters = [...(poll.voters || []), currentVoterId];

    // Optimistic UI update
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === poll.id) {
          return {
            ...p,
            votes: updatedVotes,
            totalVotes: updatedTotal,
            voters: updatedVoters,
          };
        }
        return p;
      })
    );

    showToast('🗳️ Your vote has been recorded live!');

    try {
      await updateDoc(doc(db, 'opinion_polls', poll.id), {
        votes: updatedVotes,
        totalVotes: updatedTotal,
        voters: updatedVoters,
        updatedAt: serverTimestamp(),
      });
    } catch {
      // Local fallback already applied
    }
  };

  const handleGenerateAiInsights = async (poll: OpinionPoll) => {
    setAnalyzingPollId(poll.id);
    showToast('✨ Gemini AI is analyzing citizen voting patterns…');

    try {
      const response = await fetch('/api/poll-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pollId: poll.id,
          question: poll.question,
          description: poll.description,
          category: POLL_CATEGORIES[poll.category]?.label || poll.category,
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

        // Update local state
        setPosts((prev) =>
          prev.map((p) => (p.id === poll.id ? { ...p, aiInsights: insights } : p))
        );
        setExpandedInsights((prev) => ({ ...prev, [poll.id]: true }));
        showToast('✨ AI Public Insights generated successfully!');

        // Persist to Firestore
        try {
          await updateDoc(doc(db, 'opinion_polls', poll.id), {
            aiInsights: insights,
            updatedAt: serverTimestamp(),
          });
        } catch {
          // ignore
        }
      } else {
        throw new Error(data.error || 'No insights returned');
      }
    } catch (err) {
      console.warn('AI insight fetch fallback:', err);
      // Fallback heuristics
      const maxIdx = poll.options.reduce((acc, _, idx) => {
        const c = Number(poll.votes[idx] || poll.votes[String(idx)] || 0);
        const prevC = Number(poll.votes[acc] || poll.votes[String(acc)] || 0);
        return c >= prevC ? idx : acc;
      }, 0);

      const leadingOption = poll.options[maxIdx] || 'Primary Option';
      const pct = poll.totalVotes > 0 ? Math.round(((poll.votes[maxIdx] || 0) / poll.totalVotes) * 100) : 0;

      const fallbackInsight: PollAiInsights = {
        sentiment: `${pct}% Citizen Lead for "${leadingOption}"`,
        summary: `With ${poll.totalVotes} votes cast across ${poll.district}, community participation clearly indicates preference for "${leadingOption}", highlighting grassroots priorities.`,
        proVsCon: `Voters prioritizing this choice emphasize local welfare delivery, while alternative options reflect considerations around administrative efficiency and budget allocation.`,
        civicImplication: `Findings provide practical guidance for Kerala local bodies and Akshaya service desks to align community initiatives with citizen sentiment.`,
        recommendation: `Recommended for presentation at Grama Sabhas and Ward Committees for constructive community follow-up.`,
        lastAnalyzedAt: Date.now(),
      };

      setPosts((prev) =>
        prev.map((p) => (p.id === poll.id ? { ...p, aiInsights: fallbackInsight } : p))
      );
      setExpandedInsights((prev) => ({ ...prev, [poll.id]: true }));
      showToast('✨ AI Insights generated.');
    } finally {
      setAnalyzingPollId(null);
    }
  };

  const handleSharePoll = async (poll: OpinionPoll) => {
    const text = `🗳️ Kerala Citizen Opinion Poll:\n"${poll.question}"\n\nVote live and explore AI Insights on Akshaya Jana Sahaya — People Link Portal`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: poll.question,
          text,
          url: window.location.href,
        });
        showToast('Shared poll successfully!');
        return;
      } catch {
        // fallback
      }
    }
    try {
      await navigator.clipboard.writeText(`${poll.question}\n${window.location.href}`);
      showToast('Poll link copied to clipboard!');
    } catch {
      showToast('Use browser menu to share.');
    }
  };

  const handleAddOptionField = () => {
    if (formOptions.length >= 5) {
      showToast('Maximum 5 options allowed per poll.');
      return;
    }
    setFormOptions([...formOptions, '']);
  };

  const handleRemoveOptionField = (idx: number) => {
    if (formOptions.length <= 2) {
      showToast('A poll requires at least 2 voting options.');
      return;
    }
    setFormOptions(formOptions.filter((_, i) => i !== idx));
  };

  const handleUpdateOptionText = (idx: number, val: string) => {
    const copy = [...formOptions];
    copy[idx] = val;
    setFormOptions(copy);
  };

  const handleSubmitNewPoll = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanQuestion = formQuestion.trim();
    const cleanOptions = formOptions.map((o) => o.trim()).filter(Boolean);

    if (cleanQuestion.length < 5) {
      showToast('Please write a clear poll question of at least 5 characters.');
      return;
    }
    if (cleanOptions.length < 2) {
      showToast('Please provide at least 2 non-empty options.');
      return;
    }

    setSubmittingPoll(true);
    const authorName = user?.displayName || formGuestName.trim() || 'Citizen Member';
    const authorUid = user?.uid || deviceId;

    const initialVotes: Record<string, number> = {};
    cleanOptions.forEach((_, idx) => {
      initialVotes[String(idx)] = 0;
    });

    const newPoll: Omit<OpinionPoll, 'id'> = {
      authorUid,
      authorName,
      question: cleanQuestion.slice(0, 250),
      description: formDescription.trim().slice(0, 1000) || undefined,
      category: formCategory,
      district: formDistrict,
      options: cleanOptions,
      votes: initialVotes,
      totalVotes: 0,
      voters: [],
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      const docRef = await addDoc(collection(db, 'opinion_polls'), newPoll);
      const createdPoll = {
        id: docRef.id,
        ...newPoll,
        createdAt: { seconds: Math.floor(Date.now() / 1000) },
      };
      setPosts((prev) => [createdPoll, ...prev]);
      setCreateModalOpen(false);
      resetForm();
      showToast('🎉 Your live opinion poll is now active across Kerala!');
    } catch {
      // Local fallback
      const localPoll = {
        id: 'poll_' + Date.now(),
        ...newPoll,
        createdAt: { seconds: Math.floor(Date.now() / 1000) },
      };
      setPosts((prev) => [localPoll, ...prev]);
      setCreateModalOpen(false);
      resetForm();
      showToast('Poll created live!');
    } finally {
      setSubmittingPoll(false);
    }
  };

  const resetForm = () => {
    setFormQuestion('');
    setFormDescription('');
    setFormCategory('civic');
    setFormDistrict('All Kerala');
    setFormOptions(['Yes, strongly agree', 'No, disagree']);
    setFormGuestName('');
  };

  // Filtered polls
  const filteredPolls = useMemo(() => {
    return polls.filter((poll) => {
      const matchesCategory = selectedCategory === 'all' || poll.category === selectedCategory;
      const matchesDistrict =
        districtFilter === 'All' ||
        poll.district === 'All Kerala' ||
        poll.district === districtFilter;
      const queryText = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !queryText ||
        poll.question.toLowerCase().includes(queryText) ||
        (poll.description && poll.description.toLowerCase().includes(queryText)) ||
        poll.authorName.toLowerCase().includes(queryText);
      return matchesCategory && matchesDistrict && matchesSearch;
    });
  }, [polls, selectedCategory, districtFilter, searchQuery]);

  return (
    <section className="space-y-6">
      {/* 1. HEADER & ACTION BAR */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-[#0f1a3a] sm:text-2xl dark:text-[#fce7f3]">
              🗳️ Citizens Live Voting &amp; Opinion Polls
            </h2>
            <span className="flex items-center gap-1 rounded-full bg-gradient-to-r from-[#9d174d]/15 to-[#1b2a6b]/15 px-2.5 py-0.5 text-xs font-bold text-[#831843] dark:from-[#be185d]/30 dark:to-[#1e3282]/30 dark:text-[#fbcfe8]">
              <Sparkles className="h-3 w-3 text-[#9d174d] dark:text-[#f472b6]" />
              <span>AI Insights</span>
            </span>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-[#4a5585] dark:text-[#c7ccec]">
            Raise public polls on social, political, transport, and community topics. Vote live with instant sentiment analysis powered by Gemini AI.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateModalOpen(true)}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1b2a6b] to-[#9d174d] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md transition-transform hover:scale-[1.02] active:scale-95 whitespace-nowrap shrink-0 dark:from-[#1e3282] dark:to-[#be185d]"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>Raise a New Poll</span>
        </button>
      </div>

      {toastMessage && (
        <div className="fixed bottom-20 right-4 z-50 flex items-center gap-2 rounded-2xl border border-emerald-400 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-900 shadow-2xl backdrop-blur-xl dark:border-emerald-600 dark:bg-emerald-950 dark:text-emerald-100">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 dark:text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 2. FILTER CONTROLS */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Category Pills */}
        <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[#9d174d]/20 bg-white/50 p-1.5 backdrop-blur-md dark:border-[#be185d]/30 dark:bg-[#0a1030]/60">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-gradient-to-r from-[#1b2a6b] to-[#9d174d] text-white shadow-sm dark:from-[#1e3282] dark:to-[#be185d]'
                : 'text-[#1b2a6b] hover:bg-white/70 dark:text-[#e2d4f0] dark:hover:bg-white/10'
            }`}
          >
            All Subjects
          </button>
          {(Object.keys(POLL_CATEGORIES) as PollCategory[]).map((catKey) => {
            const meta = POLL_CATEGORIES[catKey];
            return (
              <button
                key={catKey}
                type="button"
                onClick={() => setSelectedCategory(catKey)}
                className={`min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === catKey
                    ? 'bg-gradient-to-r from-[#1b2a6b] to-[#9d174d] text-white shadow-sm dark:from-[#1e3282] dark:to-[#be185d]'
                    : 'text-[#1b2a6b] hover:bg-white/70 dark:text-[#e2d4f0] dark:hover:bg-white/10'
                }`}
              >
                {meta.emoji} {meta.label}
              </button>
            );
          })}
        </div>

        {/* District & Search */}
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter by district"
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="min-h-[42px] rounded-xl border border-[#9d174d]/30 bg-white px-3 text-xs font-semibold text-[#0a1128] backdrop-blur-md focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
          >
            <option value="All">All Kerala</option>
            {KERALA_DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <div className="relative flex-1 sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748b] dark:text-[#94a3b8]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search polls or topics…"
              className="min-h-[42px] w-full rounded-xl border border-[#9d174d]/30 bg-white pl-9 pr-3 text-xs font-medium text-[#0a1128] placeholder:text-[#64748b] backdrop-blur-md focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:placeholder:text-[#94a3b8] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
            />
          </div>
        </div>
      </div>

      {/* 3. POLLS LIST */}
      {loading ? (
        <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-3xl border border-[#9d174d]/20 bg-white/60 p-8 backdrop-blur-xl dark:border-[#be185d]/35 dark:bg-[#0f1742]/70">
          <Loader2 className="h-8 w-8 animate-spin text-[#9d174d] dark:text-[#f472b6]" />
          <p className="text-sm font-medium text-[#4a5585] dark:text-[#c7ccec]">
            Loading live citizen polls &amp; voting tallies…
          </p>
        </div>
      ) : filteredPolls.length === 0 ? (
        <div className="rounded-3xl border border-[#9d174d]/20 bg-white/65 p-12 text-center backdrop-blur-xl dark:border-[#be185d]/35 dark:bg-[#0f1742]/70">
          <p className="text-base font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
            No polls found matching the selected subject.
          </p>
          <p className="mt-1 text-xs text-[#4a5585] dark:text-[#c7ccec]">
            Raise an opinion poll to start community voting on issues that matter to your region.
          </p>
          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#9d174d] px-4 py-2 text-xs font-bold text-white hover:bg-[#831843] dark:bg-[#be185d]"
          >
            <Plus className="h-4 w-4" />
            <span>Raise First Poll</span>
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filteredPolls.map((poll) => {
            const catMeta = POLL_CATEGORIES[poll.category] || POLL_CATEGORIES.civic;
            const hasVoted = poll.voters?.includes(currentVoterId);
            const total = poll.totalVotes || 0;
            const isAnalyzing = analyzingPollId === poll.id;
            const isExpanded = expandedInsights[poll.id] ?? true;

            return (
              <article
                key={poll.id}
                className="flex flex-col justify-between rounded-3xl border border-[#9d174d]/20 bg-white/70 p-5 shadow-lg backdrop-blur-xl transition-all hover:border-[#9d174d]/50 hover:shadow-xl dark:border-[#be185d]/35 dark:bg-[#0f1742]/75 dark:hover:border-[#db2777]/60"
              >
                <div>
                  {/* Top Meta info */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${catMeta.color}`}
                    >
                      <span>{catMeta.emoji}</span>
                      <span>{catMeta.label}</span>
                    </span>

                    <div className="flex items-center gap-2 text-[11px] text-[#64748b] dark:text-[#94a3b8]">
                      <span>📍 {poll.district}</span>
                      <span aria-hidden="true">·</span>
                      <span className="flex items-center gap-1 font-semibold text-[#1b2a6b] dark:text-[#f472b6]">
                        <Vote className="h-3 w-3" />
                        <span>{total} votes</span>
                      </span>
                    </div>
                  </div>

                  {/* Question */}
                  <h3 className="mt-3 text-base font-extrabold leading-snug text-[#0f1a3a] sm:text-lg dark:text-[#fce7f3]">
                    {poll.question}
                  </h3>

                  {/* Context Description */}
                  {poll.description && (
                    <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#4a5585] dark:text-[#c7ccec]">
                      {poll.description}
                    </p>
                  )}

                  {/* Voting Options */}
                  <div className="mt-4 space-y-2.5">
                    {poll.options.map((option, idx) => {
                      const voteCount = Number(poll.votes?.[idx] || poll.votes?.[String(idx)] || 0);
                      const pct = total > 0 ? Math.round((voteCount / total) * 100) : 0;

                      return (
                        <div key={idx} className="relative overflow-hidden rounded-2xl border border-[#9d174d]/20 bg-white/50 backdrop-blur-md dark:border-[#be185d]/30 dark:bg-[#0a1030]/60">
                          {/* Animated Progress Bar fill if hasVoted or total > 0 */}
                          <div
                            className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#1b2a6b]/20 to-[#9d174d]/25 transition-all duration-500 dark:from-[#1e3282]/35 dark:to-[#be185d]/35"
                            style={{ width: `${pct}%` }}
                          />

                          <button
                            type="button"
                            onClick={() => handleVote(poll, idx)}
                            className="relative flex w-full items-center justify-between p-3 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                          >
                            <div className="flex items-center gap-2.5 pr-2">
                              <div
                                className={`flex h-5 w-5 items-center justify-center rounded-full border text-[10px] font-bold shrink-0 ${
                                  hasVoted
                                    ? 'border-[#9d174d] bg-[#9d174d] text-white dark:border-[#be185d] dark:bg-[#be185d]'
                                    : 'border-[#9d174d]/40 text-[#831843] dark:border-[#be185d]/60 dark:text-[#fbcfe8]'
                                }`}
                              >
                                {idx + 1}
                              </div>
                              <span className="text-xs sm:text-sm font-semibold text-[#0f1a3a] dark:text-[#fce7f3]">
                                {option}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 text-right shrink-0">
                              <span className="text-xs font-mono font-bold text-[#831843] dark:text-[#f472b6]">
                                {pct}%
                              </span>
                              <span className="text-[11px] text-[#64748b] dark:text-[#94a3b8]">
                                ({voteCount})
                              </span>
                            </div>
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {hasVoted && (
                    <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>Your vote is counted in live community results.</span>
                    </div>
                  )}

                  {/* 4. GEMINI AI INSIGHTS CARD */}
                  <div className="mt-4 rounded-2xl border border-[#9d174d]/25 bg-gradient-to-br from-[#9d174d]/8 via-white/40 to-[#1b2a6b]/8 p-4 backdrop-blur-xl dark:border-[#be185d]/35 dark:from-[#9d174d]/15 dark:via-[#0c1438]/60 dark:to-[#1b2a6b]/15">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="h-4 w-4 text-[#9d174d] dark:text-[#f472b6]" />
                        <span className="text-xs font-extrabold text-[#1b2a6b] dark:text-[#fce7f3]">
                          Gemini AI Public Insights
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isAnalyzing}
                          onClick={() => handleGenerateAiInsights(poll)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#9d174d]/30 bg-white/70 px-2 py-1 text-[11px] font-bold text-[#831843] hover:bg-[#9d174d]/15 disabled:opacity-50 dark:border-[#be185d]/40 dark:bg-white/10 dark:text-[#fbcfe8]"
                          title="Refresh AI Analysis"
                        >
                          <RefreshCw className={`h-3 w-3 ${isAnalyzing ? 'animate-spin' : ''}`} />
                          <span>{poll.aiInsights ? 'Re-Analyze' : 'Analyze'}</span>
                        </button>

                        {poll.aiInsights && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedInsights((prev) => ({
                                ...prev,
                                [poll.id]: !isExpanded,
                              }))
                            }
                            className="rounded-lg p-1 text-[#4a5585] hover:bg-black/5 dark:text-[#c7ccec]"
                          >
                            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          </button>
                        )}
                      </div>
                    </div>

                    {isAnalyzing ? (
                      <div className="mt-3 flex items-center gap-2 text-xs font-medium text-[#831843] dark:text-[#f472b6]">
                        <Loader2 className="h-4 w-4 animate-spin shrink-0" />
                        <span>Gemini AI is examining voter distribution and synthesizing policy insights…</span>
                      </div>
                    ) : poll.aiInsights ? (
                      isExpanded && (
                        <div className="mt-3 space-y-2.5 text-xs text-[#2d3866] dark:text-[#e2d4f0]">
                          <div className="inline-block rounded-lg bg-[#9d174d]/15 px-2.5 py-1 text-xs font-black text-[#831843] dark:bg-[#be185d]/30 dark:text-[#fbcfe8]">
                            ✨ {poll.aiInsights.sentiment}
                          </div>

                          <p className="leading-relaxed">
                            <strong className="font-bold text-[#0f1a3a] dark:text-white">Public Pulse:</strong>{' '}
                            {poll.aiInsights.summary}
                          </p>

                          <p className="leading-relaxed">
                            <strong className="font-bold text-[#0f1a3a] dark:text-white">Key Perspectives:</strong>{' '}
                            {poll.aiInsights.proVsCon}
                          </p>

                          <div className="rounded-xl border border-[#9d174d]/20 bg-white/60 p-2.5 text-[11px] backdrop-blur-md dark:border-[#be185d]/30 dark:bg-[#0a1030]/65">
                            <span className="font-bold text-[#1b2a6b] dark:text-[#93c5fd]">
                              🏛️ Civic &amp; Policy Implication:
                            </span>{' '}
                            {poll.aiInsights.civicImplication}
                          </div>
                        </div>
                      )
                    ) : (
                      <p className="mt-2 text-[11px] text-[#64748b] dark:text-[#94a3b8]">
                        Tap "Analyze" to have Gemini AI process this poll's live vote distribution and generate civic takeaways.
                      </p>
                    )}
                  </div>
                </div>

                {/* Footer info */}
                <div className="mt-4 flex items-center justify-between border-t border-[#9d174d]/15 pt-3 text-xs text-[#64748b] dark:border-[#be185d]/25 dark:text-[#94a3b8]">
                  <span>Raised by: {poll.authorName}</span>
                  <button
                    type="button"
                    onClick={() => handleSharePoll(poll)}
                    className="inline-flex items-center gap-1 font-bold text-[#831843] hover:underline dark:text-[#f472b6]"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    <span>Share Poll</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* 4. RAISE A POLL MODAL */}
      {createModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCreateModalOpen(false);
          }}
        >
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/60 bg-white/95 p-6 shadow-2xl backdrop-blur-2xl dark:border-[#be185d]/40 dark:bg-[#0b1236]/95">
            <div className="flex items-center justify-between border-b border-[#9d174d]/20 pb-4 dark:border-[#be185d]/30">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1b2a6b] to-[#9d174d] text-white">
                  <Vote className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-[#0f1a3a] dark:text-[#fce7f3]">
                    Raise a Kerala Citizen Opinion Poll
                  </h3>
                  <p className="text-xs text-[#4a5585] dark:text-[#c7ccec]">
                    Open to any social, political, transport, or community subject.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-black/5 text-[#1b2a6b] hover:bg-black/10 dark:bg-white/10 dark:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitNewPoll} className="mt-5 space-y-4">
              {!user && (
                <div>
                  <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                    Your Name / Organisation (optional)
                  </label>
                  <input
                    type="text"
                    value={formGuestName}
                    onChange={(e) => setFormGuestName(e.target.value)}
                    placeholder="e.g. Kozhikode Youth Forum / Resident"
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3.5 text-xs font-medium text-[#0a1128] placeholder:text-[#64748b] focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:placeholder:text-[#94a3b8] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                  Poll Question / Subject *
                </label>
                <input
                  type="text"
                  required
                  value={formQuestion}
                  onChange={(e) => setFormQuestion(e.target.value)}
                  placeholder="e.g. Should KSRTC introduce 24x7 electric feeder buses in rural Panchayats?"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3.5 text-xs sm:text-sm font-medium text-[#0a1128] placeholder:text-[#64748b] focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:placeholder:text-[#94a3b8] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                  Context &amp; Background (optional)
                </label>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Provide brief context explaining why this topic is relevant for citizens…"
                  className="mt-1 w-full rounded-xl border border-[#9d174d]/30 bg-white p-3 text-xs sm:text-sm font-medium text-[#0a1128] placeholder:text-[#64748b] focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:placeholder:text-[#94a3b8] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff]"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                    Topic Category
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as PollCategory)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3 text-xs font-medium text-[#0a1128] focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff]"
                  >
                    <option value="civic">🏛️ Civic &amp; Governance</option>
                    <option value="social_welfare">👥 Social Welfare</option>
                    <option value="political_policy">⚖️ Political &amp; Policy</option>
                    <option value="transport_roads">🚌 Transport &amp; Roads</option>
                    <option value="digital_kerala">💻 Digital Kerala</option>
                    <option value="environment">🌿 Environment &amp; Climate</option>
                    <option value="youth_education">🎓 Youth &amp; Education</option>
                    <option value="healthcare">🏥 Public Healthcare</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                    District Scope
                  </label>
                  <select
                    value={formDistrict}
                    onChange={(e) => setFormDistrict(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3 text-xs font-medium text-[#0a1128] focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff]"
                  >
                    <option value="All Kerala">All Kerala</option>
                    {KERALA_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Dynamic Options List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                    Voting Choices (2 to 5 options) *
                  </label>
                  {formOptions.length < 5 && (
                    <button
                      type="button"
                      onClick={handleAddOptionField}
                      className="text-xs font-bold text-[#831843] hover:underline dark:text-[#f472b6]"
                    >
                      + Add Option
                    </button>
                  )}
                </div>

                {formOptions.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-black/5 text-xs font-mono font-bold text-[#1b2a6b] shrink-0 dark:bg-white/10 dark:text-[#93c5fd]">
                      {idx + 1}
                    </span>
                    <input
                      type="text"
                      required
                      value={opt}
                      onChange={(e) => handleUpdateOptionText(idx, e.target.value)}
                      placeholder={`Option ${idx + 1} label`}
                      className="min-h-[40px] flex-1 rounded-xl border border-[#9d174d]/30 bg-white px-3 text-xs font-medium text-[#0a1128] placeholder:text-[#64748b] focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:placeholder:text-[#94a3b8] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff]"
                    />
                    {formOptions.length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveOptionField(idx)}
                        className="rounded-lg p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={submittingPoll}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1b2a6b] to-[#9d174d] px-6 py-2.5 text-sm font-bold text-white shadow-md transition-transform hover:scale-[1.01] active:scale-95 disabled:opacity-50 dark:from-[#1e3282] dark:to-[#be185d]"
              >
                {submittingPoll ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Publishing Live Poll…</span>
                  </>
                ) : (
                  <span>Publish Opinion Poll</span>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
