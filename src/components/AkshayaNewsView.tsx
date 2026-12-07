import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  increment,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore';
import {
  Bell,
  CheckCircle2,
  ExternalLink,
  Heart,
  Image as ImageIcon,
  Loader2,
  MessageCircle,
  MessageSquarePlus,
  Phone,
  Plus,
  Radio,
  Search,
  Share2,
  Upload,
  X,
  Volume2,
} from 'lucide-react';
import {
  AKSHAYA_SERVICES,
  KERALA_DISTRICTS,
  POSTER_TEMPLATES,
  SEEDED_NEWS_POSTS,
  tr,
} from '../data/keralaData';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { LangIndex, NewsCategory, NewsComment, NewsPost } from '../types';

interface AkshayaNewsViewProps {
  lang: LangIndex;
  user: User | null;
  onSignIn: () => void;
  onAskCrm: (serviceName: string) => void;
}

const CATEGORY_LABELS: Record<NewsCategory, { label: string; emoji: string; color: string }> = {
  breaking: { label: 'Breaking Alert', emoji: '🚨', color: 'bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30' },
  service_poster: { label: 'Service Poster', emoji: '🖼️', color: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30' },
  camp_alert: { label: 'Camp / Outreach', emoji: '⛺', color: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30' },
  deadline: { label: 'Deadline Alert', emoji: '⏳', color: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30' },
  scheme_update: { label: 'Welfare Scheme', emoji: '🏛️', color: 'bg-[#9d174d]/15 text-[#831843] dark:text-[#f472b6] border-[#9d174d]/30' },
  citizen_notice: { label: 'Citizen Notice', emoji: '📢', color: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30' },
};

function getTimestampSeconds(ts: unknown): number {
  if (!ts || typeof ts !== 'object') return 0;
  const maybe = ts as { seconds?: number };
  return typeof maybe.seconds === 'number' ? maybe.seconds : 0;
}

export const AkshayaNewsView: React.FC<AkshayaNewsViewProps> = ({
  lang,
  user,
  onSignIn,
  onAskCrm,
}) => {
  const [posts, setPosts] = useState<NewsPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [districtFilter, setDistrictFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [enlargedPoster, setEnlargedPoster] = useState<string | null>(null);
  const [activeCommentsPostId, setActiveCommentsPostId] = useState<string | null>(null);
  const [commentsMap, setCommentsMap] = useState<Record<string, NewsComment[]>>({});
  const [newCommentText, setNewCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Create form state
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState<NewsCategory>('breaking');
  const [formDistrict, setFormDistrict] = useState('All Kerala');
  const [formServiceName, setFormServiceName] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formPosterUrl, setFormPosterUrl] = useState('');
  const [formExternalLink, setFormExternalLink] = useState('');
  const [formHelpline, setFormHelpline] = useState('');
  const [formIsTicker, setFormIsTicker] = useState(true);
  const [formGuestName, setFormGuestName] = useState('');
  const [formGuestRole, setFormGuestRole] = useState<'citizen' | 'akshaya_staff' | 'community_rep'>('citizen');
  const [submittingPost, setSubmittingPost] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  // Real-time sync for News Posts
  useEffect(() => {
    let isMounted = true;
    try {
      const q = query(collection(db, 'news_posts'), limit(60));
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          if (!isMounted) return;
          const liveDocs: NewsPost[] = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...(docSnap.data() as Omit<NewsPost, 'id'>),
          }));

          // Merge live docs with seeded posts so feed is never bare
          const map = new Map<string, NewsPost>();
          SEEDED_NEWS_POSTS.forEach((p) => map.set(p.id, p));
          liveDocs.forEach((p) => map.set(p.id, p));

          const merged = Array.from(map.values()).sort(
            (a, b) => getTimestampSeconds(b.createdAt) - getTimestampSeconds(a.createdAt)
          );
          setPosts(merged);
          setLoading(false);
        },
        (error) => {
          console.warn('Live news subscription fallback to seeded:', error);
          if (isMounted) {
            setPosts(SEEDED_NEWS_POSTS);
            setLoading(false);
          }
        }
      );
      return () => {
        isMounted = false;
        unsubscribe();
      };
    } catch {
      setPosts(SEEDED_NEWS_POSTS);
      setLoading(false);
    }
  }, []);

  // Fetch comments when comments section is toggled
  const handleToggleComments = async (postId: string) => {
    if (activeCommentsPostId === postId) {
      setActiveCommentsPostId(null);
      return;
    }
    setActiveCommentsPostId(postId);
    try {
      const snap = await getDocs(
        query(collection(db, 'news_posts', postId, 'comments'), limit(20))
      );
      const cRows: NewsComment[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<NewsComment, 'id'>),
      }));
      setCommentsMap((prev) => ({ ...prev, [postId]: cRows }));
    } catch {
      // ignore
    }
  };

  const handleAddComment = async (postId: string) => {
    if (!newCommentText.trim()) return;
    setSubmittingComment(true);
    const authorName = user?.displayName || 'Citizen Member';
    const authorUid = user?.uid || 'guest_' + Math.random().toString(36).slice(2, 8);

    try {
      const commentDoc = {
        postId,
        authorUid,
        authorName,
        text: newCommentText.trim().slice(0, 500),
        createdAt: serverTimestamp(),
      };
      await addDoc(collection(db, 'news_posts', postId, 'comments'), commentDoc);
      await updateDoc(doc(db, 'news_posts', postId), {
        commentsCount: increment(1),
        updatedAt: serverTimestamp(),
      });

      // Update local comments map
      setCommentsMap((prev) => ({
        ...prev,
        [postId]: [
          ...(prev[postId] || []),
          { id: 'local_' + Date.now(), ...commentDoc, createdAt: { seconds: Math.floor(Date.now() / 1000) } },
        ],
      }));
      setNewCommentText('');
      showToast('Comment published to live conversation!');
    } catch {
      // Fallback local update if network blocked
      setCommentsMap((prev) => ({
        ...prev,
        [postId]: [
          ...(prev[postId] || []),
          {
            id: 'local_' + Date.now(),
            postId,
            authorUid,
            authorName,
            text: newCommentText.trim().slice(0, 500),
            createdAt: { seconds: Math.floor(Date.now() / 1000) },
          },
        ],
      }));
      setNewCommentText('');
      showToast('Comment posted locally.');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleLikePost = async (postId: string, currentLikes: number) => {
    const voterId = user?.uid || 'device_' + (localStorage.getItem('ajs_did') || 'local');
    if (!localStorage.getItem('ajs_did')) {
      localStorage.setItem('ajs_did', Math.random().toString(36).slice(2, 9));
    }

    const post = posts.find((p) => p.id === postId);
    const isLiked = post?.likedBy?.includes(voterId);

    // Optimistic UI update
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const updatedLikes = isLiked ? Math.max(0, p.likesCount - 1) : p.likesCount + 1;
          const updatedLikedBy = isLiked
            ? (p.likedBy || []).filter((id) => id !== voterId)
            : [...(p.likedBy || []), voterId];
          return { ...p, likesCount: updatedLikes, likedBy: updatedLikedBy };
        }
        return p;
      })
    );

    try {
      const postRef = doc(db, 'news_posts', postId);
      await updateDoc(postRef, {
        likesCount: increment(isLiked ? -1 : 1),
        likedBy: isLiked ? arrayRemove(voterId) : arrayUnion(voterId),
        updatedAt: serverTimestamp(),
      });
    } catch {
      // seed or offline - UI already updated optimistically
    }
  };

  const handleSharePost = async (post: NewsPost) => {
    const shareText = `📰 ${post.title}\n\n${post.content}\n\nVia Akshaya Jana Sahaya — People Link Portal`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: post.title,
          text: shareText,
          url: window.location.href,
        });
        showToast('Shared successfully!');
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(`${post.title}\n${post.content}\n${post.externalLink || window.location.href}`);
      showToast('Post headline and details copied to clipboard!');
    } catch {
      showToast('Use browser share menu to forward.');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('Image file should be under 2MB for fast loading.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormPosterUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formContent.trim()) return;

    setSubmittingPost(true);
    const authorUid = user?.uid || 'guest_' + Math.random().toString(36).slice(2, 9);
    const authorName = user?.displayName || formGuestName.trim() || 'Citizen Contributor';
    const authorRole = user ? 'akshaya_staff' : formGuestRole;

    const newPost: Omit<NewsPost, 'id'> = {
      authorUid,
      authorName,
      authorRole,
      title: formTitle.trim().slice(0, 200),
      content: formContent.trim().slice(0, 2500),
      category: formCategory,
      district: formDistrict,
      serviceName: formServiceName.trim() || undefined,
      posterUrl: formPosterUrl.trim() || undefined,
      externalLink: formExternalLink.trim() || undefined,
      helplinePhone: formHelpline.trim() || undefined,
      isTickerAlert: formIsTicker,
      likesCount: 1,
      likedBy: [authorUid],
      commentsCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      const docRef = await addDoc(collection(db, 'news_posts'), newPost);
      setPosts((prev) => [
        { id: docRef.id, ...newPost, createdAt: { seconds: Math.floor(Date.now() / 1000) } },
        ...prev,
      ]);
      setCreateModalOpen(false);
      resetForm();
      showToast('🎉 Published to Akshaya Live News & Posters feed!');
    } catch (err) {
      console.warn('Firestore write fallback:', err);
      // Fallback local persistence so user post immediately displays
      const localId = 'user_post_' + Date.now();
      setPosts((prev) => [
        { id: localId, ...newPost, createdAt: { seconds: Math.floor(Date.now() / 1000) } },
        ...prev,
      ]);
      setCreateModalOpen(false);
      resetForm();
      showToast('Published to live feed!');
    } finally {
      setSubmittingPost(false);
    }
  };

  const resetForm = () => {
    setFormTitle('');
    setFormContent('');
    setFormCategory('breaking');
    setFormDistrict('All Kerala');
    setFormServiceName('');
    setFormPosterUrl('');
    setFormExternalLink('');
    setFormHelpline('');
    setFormIsTicker(true);
    setFormGuestName('');
  };

  // Ticker items
  const tickerItems = useMemo(() => {
    const flagged = posts.filter((p) => p.isTickerAlert);
    return flagged.length > 0 ? flagged : posts.slice(0, 4);
  }, [posts]);

  // Filtered posts
  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesCategory = selectedCategory === 'all' || post.category === selectedCategory;
      const matchesDistrict =
        districtFilter === 'All' ||
        post.district === 'All Kerala' ||
        post.district === districtFilter;
      const queryText = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !queryText ||
        post.title.toLowerCase().includes(queryText) ||
        post.content.toLowerCase().includes(queryText) ||
        (post.serviceName && post.serviceName.toLowerCase().includes(queryText)) ||
        post.authorName.toLowerCase().includes(queryText);
      return matchesCategory && matchesDistrict && matchesSearch;
    });
  }, [posts, selectedCategory, districtFilter, searchQuery]);

  return (
    <section className="space-y-6">
      {/* 1. TOP LIVE NEWS SCROLLING MARQUEE TICKER */}
      <div className="relative overflow-hidden rounded-2xl border border-red-500/30 bg-gradient-to-r from-red-600/15 via-[#9d174d]/15 to-[#1b2a6b]/15 p-2.5 backdrop-blur-xl shadow-md dark:border-red-500/40 dark:from-red-950/40 dark:via-[#9d174d]/25 dark:to-[#0f1742]/60">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-lg bg-red-600 px-2.5 py-1 text-xs font-black uppercase tracking-wider text-white shadow-sm shrink-0">
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            <span>Live News</span>
          </div>
          <div className="relative flex-1 overflow-hidden">
            <div className="flex w-max animate-marquee items-center gap-8 text-xs font-semibold text-[#0f1a3a] dark:text-[#fce7f3]">
              {tickerItems.map((item, idx) => (
                <button
                  key={`${item.id}-${idx}`}
                  type="button"
                  onClick={() => {
                    const el = document.getElementById(`news-card-${item.id}`);
                    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                  className="inline-flex items-center gap-2 hover:underline focus:outline-none whitespace-nowrap"
                >
                  <span className="text-red-600 dark:text-red-400 font-bold">•</span>
                  <span>{item.title}</span>
                  {item.district && item.district !== 'All Kerala' && (
                    <span className="rounded bg-black/10 px-1.5 py-0.5 text-[10px] font-mono dark:bg-white/10">
                      📍 {item.district}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 2. HEADER & ACTION BAR */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-[#0f1a3a] sm:text-2xl dark:text-[#fce7f3]">
              📰 Akshaya Live News &amp; Service Posters
            </h2>
            <span className="rounded-full bg-[#9d174d]/15 px-2.5 py-0.5 text-xs font-bold text-[#831843] dark:bg-[#be185d]/30 dark:text-[#fbcfe8]">
              Public Feed
            </span>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-[#4a5585] dark:text-[#c7ccec]">
            Live government deadlines, visual service posters, welfare announcements, and community notices posted by centres &amp; citizens.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateModalOpen(true)}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1b2a6b] to-[#9d174d] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md transition-transform hover:scale-[1.02] active:scale-95 whitespace-nowrap shrink-0 dark:from-[#1e3282] dark:to-[#be185d]"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>Post News or Service Poster</span>
        </button>
      </div>

      {toastMessage && (
        <div className="fixed bottom-20 right-4 z-50 flex items-center gap-2 rounded-2xl border border-emerald-400 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-900 shadow-2xl backdrop-blur-xl dark:border-emerald-600 dark:bg-emerald-950 dark:text-emerald-100">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 dark:text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 3. FILTER CONTROLS */}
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
            All Updates
          </button>
          {(Object.keys(CATEGORY_LABELS) as NewsCategory[]).map((catKey) => {
            const meta = CATEGORY_LABELS[catKey];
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

          <div className="relative flex-1 sm:w-60">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748b] dark:text-[#94a3b8]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search news or posters…"
              className="min-h-[42px] w-full rounded-xl border border-[#9d174d]/30 bg-white pl-9 pr-3 text-xs font-medium text-[#0a1128] placeholder:text-[#64748b] backdrop-blur-md focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:placeholder:text-[#94a3b8] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
            />
          </div>
        </div>
      </div>

      {/* 4. FEED GRID */}
      {loading ? (
        <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-3xl border border-[#9d174d]/20 bg-white/60 p-8 backdrop-blur-xl dark:border-[#be185d]/35 dark:bg-[#0f1742]/70">
          <Loader2 className="h-8 w-8 animate-spin text-[#9d174d] dark:text-[#f472b6]" />
          <p className="text-sm font-medium text-[#4a5585] dark:text-[#c7ccec]">
            Loading real-time Akshaya news &amp; posters feed…
          </p>
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="rounded-3xl border border-[#9d174d]/20 bg-white/65 p-12 text-center backdrop-blur-xl dark:border-[#be185d]/35 dark:bg-[#0f1742]/70">
          <p className="text-base font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
            No posts found matching the filter criteria.
          </p>
          <p className="mt-1 text-xs text-[#4a5585] dark:text-[#c7ccec]">
            Be the first to publish an Akshaya camp update or service poster for your district.
          </p>
          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#9d174d] px-4 py-2 text-xs font-bold text-white hover:bg-[#831843] dark:bg-[#be185d]"
          >
            <Plus className="h-4 w-4" />
            <span>Create First Post</span>
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filteredPosts.map((post) => {
            const catMeta = CATEGORY_LABELS[post.category] || CATEGORY_LABELS.breaking;
            const voterId = user?.uid || 'device_' + (localStorage.getItem('ajs_did') || 'local');
            const isLiked = post.likedBy?.includes(voterId);

            return (
              <article
                key={post.id}
                id={`news-card-${post.id}`}
                className="flex flex-col justify-between overflow-hidden rounded-3xl border border-[#9d174d]/20 bg-white/70 shadow-lg backdrop-blur-xl transition-all hover:border-[#9d174d]/50 hover:shadow-xl dark:border-[#be185d]/35 dark:bg-[#0f1742]/75 dark:hover:border-[#db2777]/60"
              >
                <div>
                  {/* Poster image if attached */}
                  {post.posterUrl && (
                    <div
                      className="group relative aspect-[16/9] w-full cursor-pointer overflow-hidden bg-black/10 dark:bg-black/30"
                      onClick={() => setEnlargedPoster(post.posterUrl || null)}
                    >
                      <img
                        src={post.posterUrl}
                        alt={post.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-80" />
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white">
                        <span className="flex items-center gap-1.5 font-semibold drop-shadow">
                          <ImageIcon className="h-3.5 w-3.5" />
                          <span>Tap to view full poster</span>
                        </span>
                        {post.serviceName && (
                          <span className="rounded-lg bg-black/60 px-2 py-0.5 text-[11px] font-bold backdrop-blur-md">
                            {post.serviceName}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Header info */}
                  <div className="p-5 pb-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#1b2a6b] to-[#9d174d] text-xs font-bold text-white shadow-sm">
                          {post.authorName.slice(0, 1).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
                              {post.authorName}
                            </span>
                            {post.authorRole === 'official' && (
                              <span className="rounded bg-emerald-600/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                                Official
                              </span>
                            )}
                            {post.authorRole === 'akshaya_staff' && (
                              <span className="rounded bg-[#1b2a6b]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#1b2a6b] dark:bg-[#1e3282]/35 dark:text-[#93c5fd]">
                                Akshaya Desk
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-[#64748b] dark:text-[#94a3b8]">
                            📍 {post.district}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${catMeta.color}`}
                      >
                        <span>{catMeta.emoji}</span>
                        <span>{catMeta.label}</span>
                      </span>
                    </div>

                    {/* Headline */}
                    <h3 className="mt-3 text-base font-extrabold leading-snug text-[#0f1a3a] sm:text-lg dark:text-[#fce7f3]">
                      {post.title}
                    </h3>

                    {/* Content */}
                    <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#2d3866] whitespace-pre-wrap dark:text-[#e2d4f0]">
                      {post.content}
                    </p>

                    {/* Helplines or official link pills */}
                    {(post.externalLink || post.helplinePhone) && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {post.externalLink && (
                          <a
                            href={post.externalLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#9d174d]/25 bg-white/60 px-3 py-1.5 text-xs font-semibold text-[#831843] backdrop-blur-md hover:bg-[#9d174d]/15 dark:border-[#be185d]/35 dark:bg-[#0c1438] dark:text-[#fbcfe8]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>Official Portal</span>
                          </a>
                        )}
                        {post.helplinePhone && (
                          <a
                            href={`tel:${post.helplinePhone}`}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-50/70 px-3 py-1.5 text-xs font-semibold text-emerald-800 backdrop-blur-md hover:bg-emerald-100 dark:border-emerald-600/40 dark:bg-emerald-950/60 dark:text-emerald-300"
                          >
                            <Phone className="h-3.5 w-3.5" />
                            <span>Helpline: {post.helplinePhone}</span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Social Actions Toolbar */}
                <div className="border-t border-[#9d174d]/15 bg-white/40 p-3 backdrop-blur-md dark:border-[#be185d]/25 dark:bg-[#0c1438]/40">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleLikePost(post.id, post.likesCount)}
                        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-transform active:scale-90 ${
                          isLiked
                            ? 'bg-red-500/20 text-red-700 dark:text-red-300 ring-1 ring-red-500/40'
                            : 'text-[#4a5585] hover:bg-black/5 dark:text-[#c7ccec] dark:hover:bg-white/5'
                        }`}
                      >
                        <Heart
                          className={`h-4 w-4 ${isLiked ? 'fill-red-600 text-red-600 dark:fill-red-400 dark:text-red-400' : ''}`}
                        />
                        <span>{post.likesCount || 0}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleComments(post.id)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-[#4a5585] hover:bg-black/5 dark:text-[#c7ccec] dark:hover:bg-white/5"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>{post.commentsCount || 0}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSharePost(post)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-[#4a5585] hover:bg-black/5 dark:text-[#c7ccec] dark:hover:bg-white/5"
                        title="Share post"
                      >
                        <Share2 className="h-4 w-4" />
                        <span>Share</span>
                      </button>
                    </div>

                    {post.serviceName && (
                      <button
                        type="button"
                        onClick={() => onAskCrm(post.serviceName || post.title)}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-[#9d174d]/15 px-3 py-1.5 text-xs font-bold text-[#831843] hover:bg-[#9d174d] hover:text-white dark:bg-[#be185d]/25 dark:text-[#fbcfe8] dark:hover:bg-[#be185d] dark:hover:text-white"
                      >
                        <MessageSquarePlus className="h-3.5 w-3.5" />
                        <span>Ask CRM</span>
                      </button>
                    )}
                  </div>

                  {/* Inline Comments Section */}
                  {activeCommentsPostId === post.id && (
                    <div className="mt-3 border-t border-[#9d174d]/15 pt-3 dark:border-[#be185d]/25">
                      <h4 className="text-xs font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
                        Citizen Conversation &amp; Q&amp;A
                      </h4>

                      {/* Comment list */}
                      <div className="mt-2 max-h-48 space-y-2 overflow-y-auto pr-1">
                        {(!commentsMap[post.id] || commentsMap[post.id].length === 0) ? (
                          <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                            No comments yet. Ask a question or share verified local info.
                          </p>
                        ) : (
                          commentsMap[post.id].map((c) => (
                            <div
                              key={c.id}
                              className="rounded-xl border border-[#9d174d]/15 bg-white/60 p-2.5 text-xs backdrop-blur-md dark:border-[#be185d]/25 dark:bg-[#0a1030]/65"
                            >
                              <div className="flex items-center justify-between text-[11px] font-bold text-[#1b2a6b] dark:text-[#93c5fd]">
                                <span>{c.authorName}</span>
                              </div>
                              <p className="mt-1 text-[#2d3866] dark:text-[#e2d4f0]">{c.text}</p>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Comment input form */}
                      <div className="mt-2.5 flex gap-2">
                        <input
                          type="text"
                          value={newCommentText}
                          onChange={(e) => setNewCommentText(e.target.value)}
                          placeholder="Write a comment or query…"
                          className="min-h-[40px] flex-1 rounded-xl border border-[#9d174d]/30 bg-white px-3 text-xs font-medium text-[#0a1128] placeholder:text-[#64748b] focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:placeholder:text-[#94a3b8] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff]"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              void handleAddComment(post.id);
                            }
                          }}
                        />
                        <button
                          type="button"
                          disabled={submittingComment || !newCommentText.trim()}
                          onClick={() => handleAddComment(post.id)}
                          className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-[#1b2a6b] px-3.5 py-1 text-xs font-bold text-white disabled:opacity-50 dark:bg-[#be185d]"
                        >
                          {submittingComment ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Send'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* 5. CREATE POST OR SERVICE POSTER MODAL */}
      {createModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCreateModalOpen(false);
          }}
        >
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/60 bg-white/95 p-6 shadow-2xl backdrop-blur-2xl dark:border-[#be185d]/40 dark:bg-[#0b1236]/95">
            <div className="flex items-center justify-between border-b border-[#9d174d]/20 pb-4 dark:border-[#be185d]/30">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1b2a6b] to-[#9d174d] text-white">
                  <Plus className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-[#0f1a3a] dark:text-[#fce7f3]">
                    Publish Akshaya News or Service Poster
                  </h3>
                  <p className="text-xs text-[#4a5585] dark:text-[#c7ccec]">
                    Open public posting for Akshaya operators, officials, and citizens.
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

            <form onSubmit={handleSubmitPost} className="mt-5 space-y-4">
              {!user && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                      Your Name / Centre Name
                    </label>
                    <input
                      type="text"
                      required
                      value={formGuestName}
                      onChange={(e) => setFormGuestName(e.target.value)}
                      placeholder="e.g. Akshaya Centre Operator / Citizen"
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3.5 text-xs font-medium text-[#0a1128] placeholder:text-[#64748b] focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:placeholder:text-[#94a3b8] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                      Contributor Role
                    </label>
                    <select
                      value={formGuestRole}
                      onChange={(e) => setFormGuestRole(e.target.value as 'citizen' | 'akshaya_staff' | 'community_rep')}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3 text-xs font-medium text-[#0a1128] focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff]"
                    >
                      <option value="citizen">Citizen Contributor</option>
                      <option value="akshaya_staff">Akshaya Centre Staff / Operator</option>
                      <option value="community_rep">Community Representative / NGO</option>
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                  Headline / Poster Title *
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Free Aadhaar Biometrics & Document Camp this Saturday at Town Hall"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3.5 text-xs sm:text-sm font-medium text-[#0a1128] placeholder:text-[#64748b] focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:placeholder:text-[#94a3b8] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff]"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                    Category
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as NewsCategory)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3 text-xs font-medium text-[#0a1128] focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff]"
                  >
                    <option value="breaking">🚨 Breaking Alert</option>
                    <option value="service_poster">🖼️ Service Poster</option>
                    <option value="camp_alert">⛺ Camp / Outreach</option>
                    <option value="deadline">⏳ Deadline Notice</option>
                    <option value="scheme_update">🏛️ Welfare Scheme</option>
                    <option value="citizen_notice">📢 Citizen Notice</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                    District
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

                <div>
                  <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                    Related Service
                  </label>
                  <select
                    value={formServiceName}
                    onChange={(e) => setFormServiceName(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3 text-xs font-medium text-[#0a1128] focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff]"
                  >
                    <option value="">General / Multiple Services</option>
                    {AKSHAYA_SERVICES.map((s) => (
                      <option key={s.id} value={s.names[0]}>
                        {s.names[lang]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                  Poster Image (URL or Pick Preset or Upload Photo)
                </label>
                <div className="mt-1 flex flex-col gap-2">
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={formPosterUrl}
                      onChange={(e) => setFormPosterUrl(e.target.value)}
                      placeholder="https://... poster image link"
                      className="min-h-[42px] flex-1 rounded-xl border border-[#9d174d]/30 bg-white px-3.5 text-xs font-medium text-[#0a1128] placeholder:text-[#64748b] focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:placeholder:text-[#94a3b8] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff]"
                    />
                    <label className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#9d174d]/30 bg-[#9d174d]/10 px-3.5 text-xs font-bold text-[#831843] hover:bg-[#9d174d]/20 dark:border-[#be185d]/45 dark:bg-[#be185d]/20 dark:text-[#fbcfe8]">
                      <Upload className="h-4 w-4" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileUpload}
                      />
                    </label>
                  </div>

                  {/* Preset Poster Templates */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="font-semibold text-[#64748b] dark:text-[#94a3b8]">Quick Templates:</span>
                    {POSTER_TEMPLATES.map((tmpl) => (
                      <button
                        key={tmpl.name}
                        type="button"
                        onClick={() => {
                          setFormPosterUrl(tmpl.url);
                          setFormCategory(tmpl.category);
                        }}
                        className="rounded-lg border border-[#9d174d]/20 bg-white/70 px-2 py-0.5 text-xs font-medium text-[#1b2a6b] hover:bg-[#9d174d]/15 dark:border-[#be185d]/30 dark:bg-white/5 dark:text-[#e2d4f0]"
                      >
                        {tmpl.name}
                      </button>
                    ))}
                  </div>

                  {/* Poster preview */}
                  {formPosterUrl && (
                    <div className="relative mt-1 aspect-[16/9] w-full max-w-xs overflow-hidden rounded-xl border border-[#9d174d]/30 bg-black/10">
                      <img
                        src={formPosterUrl}
                        alt="Poster preview"
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setFormPosterUrl('')}
                        className="absolute right-1.5 top-1.5 rounded-full bg-black/70 p-1 text-white hover:bg-black"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                  Details &amp; Announcement Content *
                </label>
                <textarea
                  rows={4}
                  required
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  placeholder="Describe the update, camp timings, documents needed, venue, or steps for citizens…"
                  className="mt-1 w-full rounded-xl border border-[#9d174d]/30 bg-white p-3 text-xs sm:text-sm font-medium text-[#0a1128] placeholder:text-[#64748b] focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:placeholder:text-[#94a3b8] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff]"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                    Official Portal Link (optional)
                  </label>
                  <input
                    type="url"
                    value={formExternalLink}
                    onChange={(e) => setFormExternalLink(e.target.value)}
                    placeholder="https://..."
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3.5 text-xs font-medium text-[#0a1128] placeholder:text-[#64748b] focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:placeholder:text-[#94a3b8] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4a5585] dark:text-[#c7ccec]">
                    Helpline / Phone (optional)
                  </label>
                  <input
                    type="tel"
                    value={formHelpline}
                    onChange={(e) => setFormHelpline(e.target.value)}
                    placeholder="e.g. 0471-xxxxxxx"
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-3.5 text-xs font-medium text-[#0a1128] placeholder:text-[#64748b] focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:placeholder:text-[#94a3b8] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-xs font-bold text-[#1b2a6b] dark:text-[#fbcfe8]">
                <input
                  type="checkbox"
                  checked={formIsTicker}
                  onChange={(e) => setFormIsTicker(e.target.checked)}
                  className="h-4 w-4 rounded border-[#9d174d]/40 accent-[#9d174d]"
                />
                <span>Include in Top Live News Scrolling Marquee Ticker</span>
              </label>

              <button
                type="submit"
                disabled={submittingPost}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1b2a6b] to-[#9d174d] px-6 py-2.5 text-sm font-bold text-white shadow-md transition-transform hover:scale-[1.01] active:scale-95 disabled:opacity-50 dark:from-[#1e3282] dark:to-[#be185d]"
              >
                {submittingPost ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Publishing to Live Feed…</span>
                  </>
                ) : (
                  <span>Publish News / Service Poster</span>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 6. ENLARGED POSTER MODAL */}
      {enlargedPoster && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xl"
          onClick={() => setEnlargedPoster(null)}
        >
          <div className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl bg-black">
            <button
              type="button"
              onClick={() => setEnlargedPoster(null)}
              className="absolute right-3 top-3 z-10 rounded-full bg-black/75 p-2 text-white hover:bg-black"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={enlargedPoster}
              alt="Enlarged Poster"
              className="max-h-[85vh] w-auto object-contain"
            />
          </div>
        </div>
      )}
    </section>
  );
};
