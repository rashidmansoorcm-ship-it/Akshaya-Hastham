import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  Building2,
  Compass,
  Droplets,
  FileCheck2,
  HeartHandshake,
  Home,
  LayoutGrid,
  MessageSquarePlus,
  MessageSquareText,
  Moon,
  Newspaper,
  PhoneCall,
  Radio,
  Sparkles,
  Sun,
  Users,
  Vote,
  Wand2,
  X,
} from 'lucide-react';
import { AiImageCreatorModal } from './components/AiImageCreatorModal';
import { AkshayaCRM, CrmPrefill } from './components/AkshayaCRM';
import { AkshayaNewsView } from './components/AkshayaNewsView';
import { CitizensPollsView } from './components/CitizensPollsView';
import { CommunityHub } from './components/CommunityHub';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GoogleTypingBar, GoogleTypingInput } from './components/GoogleTypingField';
import { MainMenuSheet } from './components/MainMenuSheet';
import { NearbyLocator } from './components/NearbyLocator';
import { PeopleLinkEnquiryModal } from './components/PeopleLinkEnquiryModal';
import { PublicPollVoteModal } from './components/PublicPollVoteModal';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { ServicesView } from './components/ServicesView';
import { GoogleTypingProvider } from './contexts/GoogleTypingContext';
import {
  AKSHAYA_SERVICES,
  EMERGENCY_HELPLINES,
  LANG_CODES,
  LANG_LABELS,
  SEEDED_NEWS_POSTS,
  SEEDED_POLLS,
  tr,
} from './data/keralaData';
import { auth, FIREBASE_PROJECT_ID, signInWithGoogle, signOutUser } from './firebase';
import { AppTab, CommunitySubTab, LangIndex, OpinionPoll } from './types';

function readStoredLang(): LangIndex {
  try {
    const val = Number(localStorage.getItem('ajs_lang'));
    if (val === 1 || val === 2) return val;
  } catch {
    // ignore
  }
  return 0;
}

function readStoredTheme(): 'light' | 'dark' {
  try {
    const val = localStorage.getItem('ajs_theme');
    if (val === 'dark' || val === 'light') return val;
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
  } catch {
    // ignore
  }
  return 'light';
}

export default function App() {
  const [lang, setLang] = useState<LangIndex>(readStoredLang);
  const [theme, setTheme] = useState<'light' | 'dark'>(readStoredTheme);
  const [tab, setTab] = useState<AppTab>('home');
  const [communitySubTab, setCommunitySubTab] = useState<CommunitySubTab>('blood');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');
  const [unauthorizedDomainHost, setUnauthorizedDomainHost] = useState<string | null>(null);
  const [copiedDomain, setCopiedDomain] = useState(false);
  const [crmPrefill, setCrmPrefill] = useState<CrmPrefill | null>(null);
  const [myCoords, setMyCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [mainMenuOpen, setMainMenuOpen] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [homeAskQuery, setHomeAskQuery] = useState('');
  const [peopleLinkModalOpen, setPeopleLinkModalOpen] = useState(false);
  const [peopleLinkService, setPeopleLinkService] = useState('');
  const [peopleLinkSubject, setPeopleLinkSubject] = useState('');
  const [activeVotePollId, setActiveVotePollId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search).get('poll');
  });
  const [activeVoteInitialPoll, setActiveVoteInitialPoll] = useState<OpinionPoll | null>(null);
  const [aiImageOpen, setAiImageOpen] = useState(false);

  const getVoterId = (): string => {
    if (user?.uid) return user.uid;
    try {
      let id = localStorage.getItem('ajs_did');
      if (!id) {
        id = 'dev_' + Math.random().toString(36).slice(2, 10);
        localStorage.setItem('ajs_did', id);
      }
      return id;
    } catch {
      return 'dev_guest';
    }
  };

  const handleClosePublicVoteModal = () => {
    setActiveVotePollId(null);
    setActiveVoteInitialPoll(null);
    if (typeof window !== 'undefined' && window.location.search.includes('poll=')) {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.delete('poll');
      window.history.replaceState({}, '', nextUrl.toString());
    }
  };

  useEffect(() => {
    document.documentElement.lang = LANG_CODES[lang];
    try {
      localStorage.setItem('ajs_lang', String(lang));
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('ajs_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const handleSignIn = async () => {
    setAuthError('');
    setUnauthorizedDomainHost(null);
    setCopiedDomain(false);
    try {
      await signInWithGoogle();
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: string }).code)
          : '';
      const msg = err instanceof Error ? err.message : String(err);
      if (code === 'auth/unauthorized-domain' || msg.includes('auth/unauthorized-domain')) {
        const host = typeof window !== 'undefined' ? window.location.hostname : '';
        setUnauthorizedDomainHost(host);
        setAuthError(
          `This domain (${host || 'current site'}) is not authorized for Google Sign-In in Firebase yet.`
        );
      } else if (code === 'auth/popup-blocked' || msg.includes('auth/popup-blocked')) {
        setAuthError(
          'Sign-in popup was blocked by your browser. Please allow popups for this site and tap Sign in again.'
        );
      } else {
        setAuthError(msg || 'Unable to complete Google sign-in.');
      }
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
    } catch {
      // ignore
    }
  };

  const navigateTab = (next: AppTab) => {
    setTab(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAskServiceInCrm = (serviceName: string) => {
    setPeopleLinkService(serviceName);
    setPeopleLinkSubject(`Enquiry about ${serviceName}`);
    setPeopleLinkModalOpen(true);
  };

  const handleConnectInCrm = (prefill?: CrmPrefill) => {
    if (prefill?.serviceCategory) {
      setPeopleLinkService(prefill.serviceCategory);
    }
    if (prefill?.subject) {
      setPeopleLinkSubject(prefill.subject);
    }
    setPeopleLinkModalOpen(true);
  };

  const handleNavigateFromMain = (nextTab: AppTab, nextSubTab?: CommunitySubTab) => {
    if (nextSubTab) {
      setCommunitySubTab(nextSubTab);
    }
    navigateTab(nextTab);
  };

  const handleHomeAskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = homeAskQuery.trim() || 'General Akshaya service or help enquiry';
    setPeopleLinkSubject(subject);
    setPeopleLinkService(AKSHAYA_SERVICES[0].names[0]);
    setHomeAskQuery('');
    setPeopleLinkModalOpen(true);
  };

  type BarItem =
    | { kind: 'tab'; id: AppTab; label: string; icon: React.ReactNode }
    | { kind: 'main'; label: string; icon: React.ReactNode };

  const desktopNavItems: BarItem[] = [
    { kind: 'tab', id: 'home', label: tr('navHome', lang), icon: <Home className="h-4 w-4" /> },
    { kind: 'tab', id: 'services', label: tr('navServices', lang), icon: <FileCheck2 className="h-4 w-4" /> },
    { kind: 'tab', id: 'news', label: tr('navNews', lang), icon: <Newspaper className="h-4 w-4" /> },
    { kind: 'tab', id: 'polls', label: tr('navPolls', lang), icon: <Vote className="h-4 w-4" /> },
    { kind: 'main', label: tr('navMain', lang), icon: <LayoutGrid className="h-4 w-4" /> },
    { kind: 'tab', id: 'nearby', label: tr('navNearby', lang), icon: <Compass className="h-4 w-4" /> },
    { kind: 'tab', id: 'community', label: tr('navCommunity', lang), icon: <Users className="h-4 w-4" /> },
  ];

  const fifthMobileItem: BarItem =
    tab === 'community'
      ? { kind: 'tab', id: 'community', label: tr('navCommunity', lang), icon: <Users className="h-4 w-4" /> }
      : tab === 'nearby'
      ? { kind: 'tab', id: 'nearby', label: tr('navNearby', lang), icon: <Compass className="h-4 w-4" /> }
      : { kind: 'tab', id: 'services', label: tr('navServices', lang), icon: <FileCheck2 className="h-4 w-4" /> };

  const mobileBarItems: BarItem[] = [
    { kind: 'tab', id: 'home', label: tr('navHome', lang), icon: <Home className="h-4 w-4" /> },
    { kind: 'tab', id: 'news', label: tr('navNews', lang), icon: <Newspaper className="h-4 w-4" /> },
    { kind: 'main', label: tr('navMain', lang), icon: <LayoutGrid className="h-6 w-6" /> },
    { kind: 'tab', id: 'polls', label: tr('navPolls', lang), icon: <Vote className="h-4 w-4" /> },
    fifthMobileItem,
  ];

  return (
    <ErrorBoundary>
      <GoogleTypingProvider>
      <div className="relative min-h-screen overflow-x-clip bg-gradient-to-br from-[#e9eefb] via-[#f4dce8] to-[#e4e9fa] text-[#0f1a3a] transition-colors dark:from-[#060b24] dark:via-[#1b0922] dark:to-[#08123b] dark:text-[#fce7f3]">
        {/* Ambient non-interactive Dark Blue & Dark Pink glows for frosted glass refraction */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#1b2a6b]/18 blur-3xl dark:bg-[#1e3282]/40" />
          <div className="absolute -right-24 top-16 h-96 w-96 rounded-full bg-[#9d174d]/18 blur-3xl dark:bg-[#be185d]/30" />
          <div className="absolute bottom-10 left-1/4 h-80 w-80 rounded-full bg-[#831843]/14 blur-3xl dark:bg-[#9d174d]/25" />
        </div>

        {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
        <header className="sticky top-0 z-30 border-b border-[#9d174d]/20 bg-white/70 backdrop-blur-xl dark:border-[#be185d]/30 dark:bg-[#0b1236]/75">
          <div className="mx-auto flex h-13 max-w-6xl items-center justify-between gap-8 px-4 sm:h-16 sm:px-6">
            {/* Zone 1: Brand lockup */}
            <button
              type="button"
              onClick={() => navigateTab('home')}
              className="flex min-h-[40px] items-center gap-2.5 text-left whitespace-nowrap shrink-0"
            >
              <img
                src="/assets/aistudio/People_Link_Akshaya_Hastham_Emblem_1__b8fc390c.png"
                alt="People Link Akshaya Hastham"
                referrerPolicy="no-referrer"
                className="h-9 w-9 rounded-full border border-[#9d174d]/30 bg-white/90 object-cover shadow-sm dark:border-[#be185d]/50"
              />
              <span className="font-display text-base font-bold tracking-tight text-[#1b2a6b] whitespace-nowrap shrink-0 dark:text-[#fce7f3]">
                {tr('brandShort', lang)}
              </span>
            </button>

            {/* Zone 2: Smaller side nav links with glassy round Main at center */}
            <nav
              aria-label="Primary navigation"
              className="hidden items-center gap-3 lg:gap-4 md:flex"
            >
              {desktopNavItems.map((item) => {
                if (item.kind === 'main') {
                  return (
                    <button
                      key="main-desktop"
                      type="button"
                      onClick={() => setMainMenuOpen(true)}
                      className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/45 px-4 py-2 text-sm font-bold backdrop-blur-xl transition-all whitespace-nowrap shrink-0 shadow-[0_6px_20px_rgba(131,24,67,0.34)] ${
                        mainMenuOpen || tab === 'crm'
                          ? 'bg-gradient-to-r from-[#9d174d] to-[#1b2a6b] text-white ring-2 ring-[#f472b6]/60'
                          : 'bg-gradient-to-r from-[#1b2a6b]/92 to-[#9d174d]/92 text-white hover:from-[#1b2a6b] hover:to-[#9d174d] dark:from-[#1e3282]/90 dark:to-[#be185d]/90'
                      }`}
                    >
                      <LayoutGrid className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                }
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTab(item.id)}
                    className={`min-h-[38px] border-b-2 px-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      tab === item.id
                        ? 'border-[#9d174d] font-semibold text-[#9d174d] dark:border-[#f472b6] dark:text-[#f472b6]'
                        : 'border-transparent text-[#2d3866] hover:text-[#1b2a6b] dark:text-[#c7ccec] dark:hover:text-[#fce7f3]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Single Primary Action */}
            <div className="flex items-center shrink-0">
              {user ? (
                <button
                  type="button"
                  onClick={() => navigateTab('crm')}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-white/20 bg-[#1b2a6b]/95 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-[#131e52] whitespace-nowrap shrink-0 dark:border-[#f472b6]/30 dark:bg-[#be185d] dark:text-white dark:hover:bg-[#9d174d]"
                >
                  <span className="max-w-[120px] truncate">
                    {user.displayName?.split(' ')[0] || 'Account'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSignIn}
                  className="inline-flex min-h-[40px] items-center rounded-xl border border-white/25 bg-[#9d174d] px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-[#831843] whitespace-nowrap shrink-0 dark:border-[#f472b6]/30 dark:bg-[#be185d] dark:text-white dark:hover:bg-[#9d174d]"
                >
                  {tr('signIn', lang)}
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Workspace Utility Toolbar (below top bar) */}
        <div className="border-b border-[#9d174d]/15 bg-[#9d174d]/8 backdrop-blur-lg dark:border-[#be185d]/25 dark:bg-[#0f1742]/60">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
            <div className="flex items-center gap-2">
              <div
                role="group"
                aria-label="Language selector"
                className="flex items-center rounded-lg border border-[#9d174d]/20 bg-white/55 p-0.5 backdrop-blur-md dark:border-[#be185d]/30 dark:bg-[#0a1030]/60"
              >
                {LANG_LABELS.map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setLang(idx as LangIndex)}
                    className={`min-h-[34px] rounded-md px-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      lang === idx
                        ? 'bg-gradient-to-r from-[#1b2a6b] to-[#9d174d] text-white shadow-sm'
                        : 'text-[#1b2a6b] hover:bg-white/70 dark:text-[#e2d4f0] dark:hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
                aria-label="Toggle color theme"
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-[#9d174d]/25 bg-white/60 text-[#1b2a6b] backdrop-blur-md hover:bg-white/85 dark:border-[#be185d]/35 dark:bg-[#0a1030]/60 dark:text-[#fbcfe8] dark:hover:bg-[#1e2968]/80"
              >
                {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <GoogleTypingBar />
              <PWAInstallButton label={tr('installAndroid', lang)} compact />
              {user && (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="min-h-[36px] rounded-lg border border-[#9d174d]/20 bg-white/55 px-2.5 text-xs font-semibold text-[#1b2a6b] backdrop-blur-md hover:bg-white/85 whitespace-nowrap shrink-0 dark:border-[#be185d]/30 dark:bg-[#0a1030]/60 dark:text-[#fbcfe8] dark:hover:bg-[#1e2968]/80"
                >
                  {tr('signOut', lang)}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Main Viewport */}
        <main className="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6 md:pb-12">
          {authError && (
            <div className="relative mb-5 rounded-2xl border border-red-300/70 bg-red-50/85 p-4 pr-11 text-sm text-red-900 backdrop-blur-xl dark:border-red-900/60 dark:bg-red-950/65 dark:text-red-200">
              <button
                type="button"
                onClick={() => {
                  setAuthError('');
                  setUnauthorizedDomainHost(null);
                }}
                aria-label="Dismiss alert"
                className="absolute right-3 top-3 rounded-lg p-1 text-red-700 hover:bg-red-200/60 dark:text-red-300 dark:hover:bg-red-900/60"
              >
                <X className="h-4 w-4" />
              </button>
              <p className="font-semibold">{authError}</p>
              {unauthorizedDomainHost && (
                <div className="mt-2.5 space-y-2 text-xs text-red-800 dark:text-red-200">
                  <p>
                    Open Firebase Console → <strong>Authentication</strong> →{' '}
                    <strong>Settings</strong> → <strong>Authorized domains</strong>, add{' '}
                    <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono-tabular font-semibold text-red-950 dark:bg-[#0e153b] dark:text-red-100">
                      {unauthorizedDomainHost}
                    </code>
                    , then sign in again. (Public Polls, News, GPS Locator &amp; People Link Enquiry Routing all work without signing in.)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard?.writeText(unauthorizedDomainHost);
                        setCopiedDomain(true);
                      }}
                      className="min-h-[36px] rounded-lg border border-red-300 bg-white/85 px-3 py-1.5 font-semibold text-red-900 hover:bg-red-100 dark:border-red-800 dark:bg-[#0e153b] dark:text-red-100"
                    >
                      {copiedDomain ? 'Copied domain' : `Copy ${unauthorizedDomainHost}`}
                    </button>
                    <a
                      href={`https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/authentication/settings`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[36px] items-center rounded-lg bg-red-700 px-3 py-1.5 font-semibold text-white hover:bg-red-800"
                    >
                      Open Firebase Authorized Domains ↗
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'home' && (
            <div className="space-y-8">
              {/* Hero Split */}
              <section className="grid items-stretch gap-6 lg:grid-cols-12">
                <div className="flex flex-col justify-between rounded-3xl border border-[#9d174d]/20 bg-white/65 p-6 shadow-sm backdrop-blur-xl sm:p-8 lg:col-span-7 dark:border-[#be185d]/35 dark:bg-[#0f1742]/70">
                  <div>
                    <div className="flex items-center gap-3">
                      <img
                        src="/assets/aistudio/People_Link_Akshaya_Hastham_Emblem_1__b8fc390c.png"
                        alt="People Link Akshaya Hastham Emblem"
                        referrerPolicy="no-referrer"
                        className="h-11 w-11 rounded-full border border-[#9d174d]/30 bg-white/90 object-cover shadow-sm shrink-0 dark:border-[#be185d]/50"
                      />
                      <p className="text-xs font-semibold tracking-wide text-[#9d174d] dark:text-[#f472b6]">
                        {tr('title', lang)} · {tr('subtitle', lang)}
                      </p>
                    </div>
                    <h1
                      className="mt-2.5 text-3xl font-extrabold leading-tight tracking-tight text-[#0f1a3a] sm:text-4xl dark:text-[#fce7f3]"
                      style={{ textWrap: 'balance' }}
                    >
                      {tr('askHelpOrService', lang)}
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#2d3866] sm:text-base dark:text-[#e2d4f0]">
                      {tr('askHelpPrompt', lang)}
                    </p>

                    <form onSubmit={handleHomeAskSubmit} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                      <GoogleTypingInput
                        type="text"
                        value={homeAskQuery}
                        onValueChange={setHomeAskQuery}
                        wrapperClassName="flex-1"
                        placeholder={tr('askPlaceholder', lang)}
                        className="min-h-[46px] w-full rounded-xl border border-[#9d174d]/30 bg-white px-4 text-sm font-medium text-[#0a1128] shadow-sm placeholder:text-[#64748b] focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/50 dark:bg-[#0c1438] dark:text-[#ffffff] dark:placeholder:text-[#94a3b8] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
                      />
                      <button
                        type="submit"
                        className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-white/20 bg-[#9d174d] px-5 py-2.5 text-sm font-semibold text-white shadow-sm backdrop-blur-md transition-colors hover:bg-[#831843] whitespace-nowrap shrink-0 dark:border-[#f472b6]/30 dark:bg-[#be185d] dark:text-white dark:hover:bg-[#9d174d]"
                      >
                        <MessageSquarePlus className="h-4 w-4 shrink-0" />
                        <span>{tr('askServiceCrmBtn', lang)}</span>
                      </button>
                    </form>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setCommunitySubTab('help');
                        navigateTab('community');
                      }}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#9d174d]/30 bg-[#9d174d]/12 px-4 py-2 text-xs font-semibold text-[#831843] backdrop-blur-md transition-colors hover:bg-[#9d174d]/20 whitespace-nowrap shrink-0 dark:border-[#be185d]/45 dark:bg-[#9d174d]/28 dark:text-[#fbcfe8] dark:hover:bg-[#9d174d]/40"
                    >
                      <HeartHandshake className="h-4 w-4 text-emerald-600 shrink-0 dark:text-emerald-400" />
                      <span>{tr('askPriorityHelpBtn', lang)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCommunitySubTab('blood');
                        navigateTab('community');
                      }}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-red-300/60 bg-red-50/75 px-4 py-2 text-xs font-semibold text-red-700 backdrop-blur-md transition-colors hover:bg-red-100/85 whitespace-nowrap shrink-0 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
                    >
                      <Droplets className="h-4 w-4 shrink-0" />
                      <span>{tr('requestBloodBtn', lang)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTab('nearby')}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#1b2a6b]/20 bg-white/65 px-4 py-2 text-xs font-semibold text-[#1b2a6b] backdrop-blur-md transition-colors hover:bg-white/90 whitespace-nowrap shrink-0 dark:border-[#be185d]/35 dark:bg-[#0a1030]/60 dark:text-[#fce7f3] dark:hover:bg-[#1e2968]/80"
                    >
                      <Compass className="h-4 w-4 shrink-0" />
                      <span>{tr('findNearbyCta', lang)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTab('crm')}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#1b2a6b]/20 bg-white/65 px-4 py-2 text-xs font-semibold text-[#1b2a6b] backdrop-blur-md transition-colors hover:bg-white/90 whitespace-nowrap shrink-0 dark:border-[#be185d]/35 dark:bg-[#0a1030]/60 dark:text-[#fce7f3] dark:hover:bg-[#1e2968]/80"
                    >
                      <MessageSquareText className="h-4 w-4 shrink-0" />
                      <span>{tr('openCrmCta', lang)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAiImageOpen(true)}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#9d174d]/35 bg-gradient-to-r from-[#1b2a6b] to-[#9d174d] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-transform hover:scale-[1.02] whitespace-nowrap shrink-0 dark:from-[#1e3282] dark:to-[#be185d]"
                    >
                      <Wand2 className="h-4 w-4 shrink-0" />
                      <span>✨ AI Image Creation</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-col justify-between overflow-hidden rounded-3xl border border-[#9d174d]/20 bg-white/65 shadow-sm backdrop-blur-xl lg:col-span-5 dark:border-[#be185d]/35 dark:bg-[#0f1742]/70">
                  <div className="relative min-h-[260px] flex-1 bg-[#1b2a6b]/10 dark:bg-[#0a1030]">
                    {!heroImgFailed ? (
                      <img
                        src="/src/assets/images/hero_akshaya_care_hug_1796469156725.jpg"
                        alt="Akshaya centre staff hugging and comforting a distressed person"
                        referrerPolicy="no-referrer"
                        onError={() => setHeroImgFailed(true)}
                        className="h-full w-full object-cover lg:h-full"
                      />
                    ) : (
                      <div className="flex h-full min-h-[260px] flex-col items-center justify-center bg-gradient-to-br from-[#9d174d]/15 to-[#1b2a6b]/15 p-6 text-center dark:from-[#1b2a6b] dark:to-[#0a1030]">
                        <span className="text-5xl" role="img" aria-label="Care and support">
                          🤗
                        </span>
                        <p className="mt-2 text-sm font-bold text-[#1b2a6b] dark:text-[#fce7f3]">
                          Akshaya Staff Care &amp; Support
                        </p>
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060b24]/92 via-[#0b1236]/35 to-transparent"
                    />
                    <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 p-5 text-white">
                      <img
                        src="/assets/aistudio/People_Link_Akshaya_Hastham_Emblem_1__b8fc390c.png"
                        alt="People Link Akshaya Hastham"
                        referrerPolicy="no-referrer"
                        className="h-11 w-11 rounded-full border-2 border-white/80 bg-white object-cover shadow-md shrink-0"
                      />
                      <div>
                        <p className="text-xs font-semibold text-[#f9a8d4]">
                          {tr('heroCareTitle', lang)}
                        </p>
                        <p className="mt-0.5 text-sm font-bold leading-snug">
                          {tr('heroCareCaption', lang)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 border-t border-[#9d174d]/15 bg-white/40 p-4 backdrop-blur-md dark:border-[#be185d]/25 dark:bg-[#0a1030]/45">
                    <button
                      type="button"
                      onClick={() => setMainMenuOpen(true)}
                      className="rounded-xl border border-[#9d174d]/20 bg-white/65 p-3 text-left backdrop-blur-md transition-colors hover:border-[#9d174d] hover:bg-white/90 dark:border-[#be185d]/30 dark:bg-[#0f1742]/65 dark:hover:border-[#f472b6]"
                    >
                      <p className="text-xs font-semibold text-[#1b2a6b] dark:text-[#fbcfe8]">
                        {tr('quickShortcutsCardTitle', lang)}
                      </p>
                      <p className="mt-0.5 text-xs text-[#4a5585] dark:text-[#c7ccec]">
                        {tr('quickShortcutsCardDesc', lang)}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCommunitySubTab('blood');
                        navigateTab('community');
                      }}
                      className="rounded-xl border border-[#9d174d]/20 bg-white/65 p-3 text-left backdrop-blur-md transition-colors hover:border-[#9d174d] hover:bg-white/90 dark:border-[#be185d]/30 dark:bg-[#0f1742]/65 dark:hover:border-[#f472b6]"
                    >
                      <p className="text-xs font-semibold text-[#9d174d] dark:text-[#f472b6]">
                        {tr('bloodCareCardTitle', lang)}
                      </p>
                      <p className="mt-0.5 text-xs text-[#4a5585] dark:text-[#c7ccec]">
                        {tr('bloodCareCardDesc', lang)}
                      </p>
                    </button>
                  </div>
                </div>
              </section>

              {/* Live Breaking News Scrolling Marquee Ticker */}
              <section className="overflow-hidden rounded-2xl border border-[#9d174d]/30 bg-white/75 p-3 shadow-sm backdrop-blur-xl dark:border-[#be185d]/40 dark:bg-[#0c1438]/80">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-red-600 px-2.5 text-[11px] font-black uppercase tracking-wider text-white shadow-sm">
                      <Radio className="h-3.5 w-3.5 animate-pulse text-white" />
                      <span>{tr('liveTickerBadge', lang)}</span>
                    </span>
                    <span className="text-xs font-bold text-[#1b2a6b] dark:text-[#fce7f3] hidden md:inline">
                      {tr('keralaAkshayaFeeds', lang)}
                    </span>
                  </div>

                  <div className="relative flex-1 overflow-hidden">
                    <div className="animate-marquee whitespace-nowrap text-xs font-semibold text-[#0f1a3a] dark:text-[#e2d4f0]">
                      {SEEDED_NEWS_POSTS.map((post, idx) => (
                        <button
                          key={post.id}
                          type="button"
                          onClick={() => navigateTab('news')}
                          className={`inline-block px-4 hover:underline ${
                            idx % 2 === 1 ? 'text-[#9d174d] dark:text-[#f472b6]' : ''
                          }`}
                        >
                          {post.titleI18n?.[lang] || post.title}
                        </button>
                      ))}
                      {SEEDED_NEWS_POSTS.slice(0, 2).map((post, idx) => (
                        <button
                          key={`${post.id}-dup`}
                          type="button"
                          onClick={() => navigateTab('news')}
                          className={`inline-block px-4 hover:underline ${
                            idx % 2 === 1 ? 'text-[#9d174d] dark:text-[#f472b6]' : ''
                          }`}
                        >
                          {post.titleI18n?.[lang] || post.title}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigateTab('news')}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-[#9d174d]/30 bg-[#9d174d]/10 px-3.5 py-1.5 text-xs font-bold text-[#831843] backdrop-blur-md transition-colors hover:bg-[#9d174d]/20 shrink-0 dark:border-[#be185d]/40 dark:bg-[#9d174d]/25 dark:text-[#fbcfe8]"
                  >
                    <Newspaper className="h-4 w-4" />
                    <span>{tr('viewNewsPostersBtn', lang)}</span>
                  </button>
                </div>
              </section>

              {/* Citizens Live Poll Highlight */}
              <section className="overflow-hidden rounded-2xl border border-[#1b2a6b]/20 bg-gradient-to-r from-white/70 via-[#fdf2f8]/70 to-white/70 p-5 shadow-sm backdrop-blur-xl dark:border-[#be185d]/35 dark:from-[#0d1640]/80 dark:via-[#1c0e28]/80 dark:to-[#0d1640]/80">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4">
                    <img
                      src={SEEDED_POLLS[0].imageUrl}
                      alt={SEEDED_POLLS[0].questionI18n?.[lang] || SEEDED_POLLS[0].question}
                      className="hidden h-20 w-32 rounded-xl object-cover shadow-sm sm:block shrink-0"
                    />
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#1b2a6b]/15 px-2.5 py-0.5 text-xs font-bold text-[#1b2a6b] dark:bg-[#1b2a6b]/35 dark:text-[#93c5fd]">
                          <Vote className="h-3.5 w-3.5" />
                          <span>{tr('trendingPollBadge', lang)}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#9d174d]/15 px-2.5 py-0.5 text-xs font-bold text-[#831843] dark:bg-[#9d174d]/35 dark:text-[#f472b6]">
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>{tr('geminiInsightsBadge', lang)}</span>
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
                        {SEEDED_POLLS[0].questionI18n?.[lang] || SEEDED_POLLS[0].question}
                      </h3>
                      <p className="text-xs text-[#4a5585] dark:text-[#c7ccec]">
                        {SEEDED_POLLS[0].aiInsightsI18n?.sentiment?.[lang] || SEEDED_POLLS[0].aiInsights?.sentiment} · {SEEDED_POLLS[0].totalVotes} {tr('votesWord', lang)}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveVoteInitialPoll(SEEDED_POLLS[0]);
                        setActiveVotePollId(SEEDED_POLLS[0].id);
                      }}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1b2a6b] to-[#9d174d] px-4 py-2 text-xs font-bold text-white shadow-md transition-transform hover:scale-[1.02] shrink-0"
                    >
                      <Vote className="h-4 w-4" />
                      <span>{tr('voteSeeResultsBtn', lang)}</span>
                    </button>
                  </div>
                </div>
              </section>

              {/* Emergency Helplines */}
              <section>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
                    {tr('emergencyTitle', lang)}
                  </h2>
                  <span className="text-xs text-[#4a5585] dark:text-[#c7ccec]">
                    {tr('directDialHint', lang)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
                  {EMERGENCY_HELPLINES.map((h) => (
                    <a
                      key={h.number}
                      href={`tel:${h.number}`}
                      className="flex min-h-[56px] items-center justify-between rounded-2xl border border-red-300/60 bg-red-50/75 px-4 py-3 text-red-900 backdrop-blur-lg transition-colors hover:bg-red-100/85 dark:border-red-900/60 dark:bg-red-950/55 dark:text-red-100 dark:hover:bg-red-900/60"
                    >
                      <div>
                        <span className="font-mono-tabular block text-lg font-extrabold leading-none">
                          {h.emoji} {h.number}
                        </span>
                        <span className="mt-1 block text-xs font-semibold opacity-90">
                          {h.shortI18n[lang]}
                        </span>
                      </div>
                      <PhoneCall className="h-4 w-4 shrink-0 opacity-75" />
                    </a>
                  ))}
                </div>
              </section>

              {/* Core Modules Grid */}
              <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <button
                  type="button"
                  onClick={() => navigateTab('services')}
                  className="flex flex-col items-start rounded-2xl border border-[#9d174d]/20 bg-white/65 p-5 text-left backdrop-blur-xl transition-all hover:border-[#9d174d] hover:bg-white/85 dark:border-[#be185d]/35 dark:bg-[#0f1742]/70 dark:hover:border-[#f472b6]"
                >
                  <FileCheck2 className="h-6 w-6 text-[#1b2a6b] dark:text-[#fbcfe8]" />
                  <h3 className="mt-3 text-base font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
                    🏛️ {tr('navServices', lang)}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#4a5585] dark:text-[#c7ccec]">
                    {tr('modServicesDesc', lang)}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTab('news')}
                  className="flex flex-col items-start rounded-2xl border border-[#9d174d]/20 bg-white/65 p-5 text-left backdrop-blur-xl transition-all hover:border-[#9d174d] hover:bg-white/85 dark:border-[#be185d]/35 dark:bg-[#0f1742]/70 dark:hover:border-[#f472b6]"
                >
                  <Newspaper className="h-6 w-6 text-[#9d174d] dark:text-[#f472b6]" />
                  <h3 className="mt-3 text-base font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
                    📰 {tr('navNews', lang)}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#4a5585] dark:text-[#c7ccec]">
                    {tr('modNewsDesc', lang)}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTab('polls')}
                  className="flex flex-col items-start rounded-2xl border border-[#9d174d]/20 bg-white/65 p-5 text-left backdrop-blur-xl transition-all hover:border-[#9d174d] hover:bg-white/85 dark:border-[#be185d]/35 dark:bg-[#0f1742]/70 dark:hover:border-[#f472b6]"
                >
                  <Vote className="h-6 w-6 text-[#1b2a6b] dark:text-[#93c5fd]" />
                  <h3 className="mt-3 text-base font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
                    🗳️ {tr('navPolls', lang)}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#4a5585] dark:text-[#c7ccec]">
                    {tr('modPollsDesc', lang)}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTab('nearby')}
                  className="flex flex-col items-start rounded-2xl border border-[#9d174d]/20 bg-white/65 p-5 text-left backdrop-blur-xl transition-all hover:border-[#9d174d] hover:bg-white/85 dark:border-[#be185d]/35 dark:bg-[#0f1742]/70 dark:hover:border-[#f472b6]"
                >
                  <Compass className="h-6 w-6 text-[#9d174d] dark:text-[#f472b6]" />
                  <h3 className="mt-3 text-base font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
                    📍 {tr('navNearby', lang)}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#4a5585] dark:text-[#c7ccec]">
                    {tr('modNearbyDesc', lang)}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCommunitySubTab('help');
                    navigateTab('community');
                  }}
                  className="flex flex-col items-start rounded-2xl border border-[#9d174d]/20 bg-white/65 p-5 text-left backdrop-blur-xl transition-all hover:border-[#9d174d] hover:bg-white/85 dark:border-[#be185d]/35 dark:bg-[#0f1742]/70 dark:hover:border-[#f472b6]"
                >
                  <HeartHandshake className="h-6 w-6 text-[#1b2a6b] dark:text-[#fbcfe8]" />
                  <h3 className="mt-3 text-base font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
                    🤝 {tr('navCommunity', lang)}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#4a5585] dark:text-[#c7ccec]">
                    {tr('modCommunityDesc', lang)}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTab('crm')}
                  className="flex flex-col items-start rounded-2xl border border-[#9d174d]/20 bg-white/65 p-5 text-left backdrop-blur-xl transition-all hover:border-[#9d174d] hover:bg-white/85 dark:border-[#be185d]/35 dark:bg-[#0f1742]/70 dark:hover:border-[#f472b6]"
                >
                  <Building2 className="h-6 w-6 text-[#9d174d] dark:text-[#f472b6]" />
                  <h3 className="mt-3 text-base font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
                    💬 {tr('navCrm', lang)}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#4a5585] dark:text-[#c7ccec]">
                    {tr('modCrmDesc', lang)}
                  </p>
                </button>
              </section>

              {/* Visual Akshaya Services Preview */}
              <section className="space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-base font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
                    {tr('popularServicesHeading', lang)}
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigateTab('services')}
                    className="text-xs font-semibold text-[#9d174d] hover:underline whitespace-nowrap shrink-0 dark:text-[#f472b6]"
                  >
                    {tr('viewAllServicesLink', lang)}
                  </button>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {AKSHAYA_SERVICES.slice(0, 4).map((svc) => (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => navigateTab('services')}
                      className="group overflow-hidden rounded-2xl border border-[#9d174d]/20 bg-white/65 text-left backdrop-blur-xl transition-all hover:border-[#9d174d] hover:bg-white/85 dark:border-[#be185d]/35 dark:bg-[#0f1742]/70 dark:hover:border-[#f472b6]"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#1b2a6b]/10 dark:bg-[#0a1030]">
                        <img
                          src={svc.image}
                          alt={svc.names[lang]}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#060b24]/80 to-transparent"
                        />
                        <span aria-hidden="true" className="absolute bottom-2 left-3 text-xl">
                          {svc.emoji}
                        </span>
                      </div>
                      <div className="p-3.5">
                        <h3 className="text-sm font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
                          {svc.names[lang]}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs text-[#4a5585] dark:text-[#c7ccec]">
                          {svc.summaries[lang]}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              {/* Priority Care Callout */}
              <section className="rounded-2xl border border-[#9d174d]/20 bg-white/65 p-6 backdrop-blur-xl dark:border-[#be185d]/35 dark:bg-[#0f1742]/70">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="max-w-3xl">
                    <h2 className="text-base font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
                      {tr('priorityTitle', lang)}
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-[#2d3866] dark:text-[#e2d4f0]">
                      {tr('priorityDesc', lang)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleConnectInCrm({
                        serviceCategory: 'Priority Care (Disability / SC-ST / Elder / Widow)',
                        subject: 'Requesting priority home-visit or form assistance',
                      })
                    }
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#9d174d]/30 bg-[#9d174d]/12 px-4 py-2 text-sm font-semibold text-[#831843] backdrop-blur-md hover:bg-[#9d174d]/20 whitespace-nowrap shrink-0 dark:border-[#be185d]/45 dark:bg-[#9d174d]/28 dark:text-[#fbcfe8] dark:hover:bg-[#9d174d]/40"
                  >
                    <HeartHandshake className="h-4 w-4" />
                    <span>{tr('requestPriorityCareBtn', lang)}</span>
                  </button>
                </div>
              </section>
            </div>
          )}

          {tab === 'services' && (
            <ServicesView lang={lang} onAskCrm={handleAskServiceInCrm} />
          )}

          {tab === 'news' && (
            <AkshayaNewsView
              lang={lang}
              user={user}
              onSignIn={handleSignIn}
              onAskCrm={handleAskServiceInCrm}
            />
          )}

          {tab === 'polls' && (
            <CitizensPollsView
              lang={lang}
              user={user}
              onSignIn={handleSignIn}
              onNavigateNews={() => navigateTab('news')}
              onOpenVoteModal={(poll) => {
                setActiveVoteInitialPoll(poll);
                setActiveVotePollId(poll.id);
              }}
            />
          )}

          {tab === 'nearby' && (
            <NearbyLocator
              lang={lang}
              onLocationUpdated={(c) => setMyCoords({ lat: c.lat, lng: c.lng })}
            />
          )}

          {tab === 'community' && (
            <CommunityHub
              lang={lang}
              user={user}
              subTab={communitySubTab}
              onChangeSubTab={setCommunitySubTab}
              onSignIn={handleSignIn}
              onConnectCrm={handleConnectInCrm}
              myCoords={myCoords}
            />
          )}

          {tab === 'crm' && (
            <AkshayaCRM
              lang={lang}
              user={user}
              authReady={authReady}
              onSignIn={handleSignIn}
              prefill={crmPrefill}
              onClearPrefill={() => setCrmPrefill(null)}
            />
          )}

          {/* Branded Portal Footer */}
          <footer className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#9d174d]/20 bg-white/65 px-5 py-4 backdrop-blur-xl sm:flex-row sm:items-center dark:border-[#be185d]/35 dark:bg-[#0f1742]/70">
            <div className="flex items-center gap-3">
              <img
                src="/assets/aistudio/People_Link_Akshaya_Hastham_Emblem_1__b8fc390c.png"
                alt="People Link Akshaya Hastham Logo"
                referrerPolicy="no-referrer"
                className="h-10 w-10 rounded-full border border-[#9d174d]/30 bg-white/90 object-cover shrink-0 dark:border-[#be185d]/50"
              />
              <div>
                <p className="text-sm font-bold text-[#1b2a6b] dark:text-[#fce7f3]">
                  {tr('footerTitle', lang)}
                </p>
                <p className="text-xs text-[#4a5585] dark:text-[#c7ccec]">
                  {tr('footerSub', lang)}
                </p>
              </div>
            </div>
            <p className="text-xs font-medium text-[#9d174d] dark:text-[#f472b6]">
              {tr('footerTagline', lang)}
            </p>
          </footer>
        </main>

        {/* Mobile Bottom Thumb-Zone Navigation: smaller side tabs, big round glassy Main button at center */}
        <nav
          aria-label="Mobile navigation"
          className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#9d174d]/25 bg-white/75 backdrop-blur-xl md:hidden dark:border-[#be185d]/35 dark:bg-[#0b1236]/80"
        >
          <div className="grid h-14 grid-cols-5 items-center px-1">
            {mobileBarItems.map((item) => {
              if (item.kind === 'main') {
                const isMainHighlighted = mainMenuOpen || tab === 'crm';
                return (
                  <button
                    key="main-mobile"
                    type="button"
                    onClick={() => setMainMenuOpen(true)}
                    aria-label={item.label}
                    className="relative flex flex-col items-center justify-center"
                  >
                    <span
                      className={`-mt-6 flex h-14 w-14 items-center justify-center rounded-full border border-white/65 backdrop-blur-2xl transition-transform active:scale-95 shadow-[0_10px_28px_rgba(131,24,67,0.48)] ring-1 ring-white/40 ${
                        isMainHighlighted
                          ? 'bg-gradient-to-b from-[#9d174d] to-[#1b2a6b] text-white'
                          : 'bg-gradient-to-b from-[#9d174d]/95 to-[#1b2a6b]/95 text-white'
                      }`}
                    >
                      {item.icon}
                    </span>
                    <span className="mt-0.5 text-[10px] font-bold leading-none text-[#9d174d] dark:text-[#f472b6]">
                      {item.label}
                    </span>
                  </button>
                );
              }
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTab(item.id)}
                  className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                    active
                      ? 'font-semibold text-[#9d174d] dark:text-[#f472b6]'
                      : 'text-[#4a5585] dark:text-[#c7ccec]'
                  }`}
                >
                  {item.icon}
                  <span className="max-w-[58px] truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <MainMenuSheet
          open={mainMenuOpen}
          lang={lang}
          onClose={() => setMainMenuOpen(false)}
          onNavigateTab={handleNavigateFromMain}
          onLaunchCrm={handleConnectInCrm}
          onOpenAiImage={() => setAiImageOpen(true)}
        />

        <PeopleLinkEnquiryModal
          lang={lang}
          isOpen={peopleLinkModalOpen}
          onClose={() => setPeopleLinkModalOpen(false)}
          initialService={peopleLinkService}
          initialSubject={peopleLinkSubject}
        />

        <AiImageCreatorModal
          isOpen={aiImageOpen}
          onClose={() => setAiImageOpen(false)}
          lang={lang}
        />

        <PublicPollVoteModal
          pollId={activeVotePollId}
          initialPoll={activeVoteInitialPoll}
          lang={lang}
          onChangeLang={setLang}
          voterId={getVoterId()}
          onClose={handleClosePublicVoteModal}
          onExplorePortal={() => {
            handleClosePublicVoteModal();
            navigateTab('polls');
          }}
        />

        <OfflineIndicator />
      </div>
      </GoogleTypingProvider>
    </ErrorBoundary>
  );
}
