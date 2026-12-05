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
  PhoneCall,
  Sun,
  Users,
} from 'lucide-react';
import { AkshayaCRM, CrmPrefill } from './components/AkshayaCRM';
import { CommunityHub } from './components/CommunityHub';
import { ErrorBoundary } from './components/ErrorBoundary';
import { MainMenuSheet } from './components/MainMenuSheet';
import { NearbyLocator } from './components/NearbyLocator';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { ServicesView } from './components/ServicesView';
import {
  AKSHAYA_SERVICES,
  EMERGENCY_HELPLINES,
  LANG_CODES,
  LANG_LABELS,
  tr,
} from './data/keralaData';
import { auth, FIREBASE_PROJECT_ID, signInWithGoogle, signOutUser } from './firebase';
import { AppTab, CommunitySubTab, LangIndex } from './types';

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
    setCrmPrefill({
      serviceCategory: serviceName,
      subject: `Enquiry about ${serviceName}`,
    });
    navigateTab('crm');
  };

  const handleConnectInCrm = (prefill?: CrmPrefill) => {
    setCrmPrefill(prefill ?? null);
    navigateTab('crm');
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
    setHomeAskQuery('');
    handleConnectInCrm({
      serviceCategory: AKSHAYA_SERVICES[0].names[0],
      subject,
    });
  };

  type BarItem =
    | { kind: 'tab'; id: AppTab; label: string; icon: React.ReactNode }
    | { kind: 'main'; label: string; icon: React.ReactNode };

  const barItems: BarItem[] = [
    { kind: 'tab', id: 'home', label: tr('navHome', lang), icon: <Home className="h-4 w-4" /> },
    { kind: 'tab', id: 'services', label: tr('navServices', lang), icon: <FileCheck2 className="h-4 w-4" /> },
    { kind: 'main', label: tr('navMain', lang), icon: <LayoutGrid className="h-6 w-6" /> },
    { kind: 'tab', id: 'nearby', label: tr('navNearby', lang), icon: <Compass className="h-4 w-4" /> },
    { kind: 'tab', id: 'community', label: tr('navCommunity', lang), icon: <Users className="h-4 w-4" /> },
  ];

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#fdf3f7] text-[#0f1a3a] transition-colors dark:bg-[#0a1030] dark:text-[#fdeef3]">
        {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
        <header className="sticky top-0 z-30 border-b border-[#efd0de] bg-white/90 backdrop-blur-md dark:border-[#2a3478] dark:bg-[#141c4a]/90">
          <div className="mx-auto flex h-13 max-w-6xl items-center justify-between gap-8 px-4 sm:h-16 sm:px-6">
            {/* Zone 1: Brand lockup */}
            <button
              type="button"
              onClick={() => navigateTab('home')}
              className="flex min-h-[40px] items-center gap-2.5 text-left whitespace-nowrap shrink-0"
            >
              <img
                src="/assets/aistudio/People_Link_Community_Service_Logo_b14afb35.png"
                alt="People Link Akshaya Hastham"
                referrerPolicy="no-referrer"
                className="h-8 w-8 rounded-lg border border-[#e8bfd1] object-cover dark:border-[#3a4696]"
              />
              <span className="font-display text-base font-bold tracking-tight text-[#1b2a6b] whitespace-nowrap shrink-0 dark:text-[#fdeef3]">
                {tr('brandShort', lang)}
              </span>
            </button>

            {/* Zone 2: Smaller side nav links with glassy round Main at center */}
            <nav
              aria-label="Primary navigation"
              className="hidden items-center gap-5 md:flex"
            >
              {barItems.map((item) => {
                if (item.kind === 'main') {
                  return (
                    <button
                      key="main-desktop"
                      type="button"
                      onClick={() => setMainMenuOpen(true)}
                      className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/50 px-4 py-2 text-sm font-bold backdrop-blur-xl transition-all whitespace-nowrap shrink-0 shadow-[0_6px_20px_rgba(217,59,117,0.3)] ${
                        mainMenuOpen || tab === 'crm'
                          ? 'bg-gradient-to-r from-[#d93b75] to-[#1b2a6b] text-white ring-2 ring-[#f7a9c8]/70 dark:from-[#ff7aa8] dark:to-[#f7a9c8] dark:text-[#0a1030]'
                          : 'bg-gradient-to-r from-[#1b2a6b]/90 to-[#d93b75]/90 text-white hover:from-[#1b2a6b] hover:to-[#d93b75] dark:from-[#f7a9c8]/90 dark:to-[#ff7aa8]/90 dark:text-[#0a1030]'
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
                        ? 'border-[#d93b75] font-semibold text-[#c82d63] dark:border-[#ff7aa8] dark:text-[#ff7aa8]'
                        : 'border-transparent text-[#354070] hover:text-[#1b2a6b] dark:text-[#b5bce0] dark:hover:text-[#fdeef3]'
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
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#1b2a6b] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#131e52] whitespace-nowrap shrink-0 dark:bg-[#f7a9c8] dark:text-[#0a1030] dark:hover:bg-[#f48cb6]"
                >
                  <span className="max-w-[120px] truncate">
                    {user.displayName?.split(' ')[0] || 'Account'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSignIn}
                  className="inline-flex min-h-[40px] items-center rounded-xl bg-[#d93b75] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#c02d63] whitespace-nowrap shrink-0 dark:bg-[#ff7aa8] dark:text-[#0a1030] dark:hover:bg-[#f48cb6]"
                >
                  {tr('signIn', lang)}
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Workspace Utility Toolbar (below top bar) */}
        <div className="border-b border-[#efd0de]/80 bg-[#fbdce7]/35 dark:border-[#2a3478]/80 dark:bg-[#141c4a]/60">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
            <div className="flex items-center gap-2">
              <div
                role="group"
                aria-label="Language selector"
                className="flex items-center rounded-lg bg-[#fbdce7]/80 p-0.5 dark:bg-[#0e153b]"
              >
                {LANG_LABELS.map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setLang(idx as LangIndex)}
                    className={`min-h-[34px] rounded-md px-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      lang === idx
                        ? 'bg-[#1b2a6b] text-white shadow-sm dark:bg-[#f7a9c8] dark:text-[#0a1030]'
                        : 'text-[#1b2a6b] hover:bg-white/60 dark:text-[#b5bce0] dark:hover:text-white'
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
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-[#e8bfd1] bg-white text-[#1b2a6b] hover:bg-[#fbdce7]/60 dark:border-[#2a3478] dark:bg-[#0e153b] dark:text-[#f7a9c8] dark:hover:bg-[#232d6b]"
              >
                {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <PWAInstallButton label={tr('installAndroid', lang)} compact />
              {user && (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="min-h-[36px] rounded-lg px-2.5 text-xs font-semibold text-[#354070] hover:bg-[#fbdce7]/60 hover:text-[#1b2a6b] whitespace-nowrap shrink-0 dark:text-[#b5bce0] dark:hover:bg-[#232d6b] dark:hover:text-white"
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
            <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
              <p className="font-semibold">{authError}</p>
              {unauthorizedDomainHost && (
                <div className="mt-2.5 space-y-2 text-xs text-red-800 dark:text-red-200">
                  <p>
                    Open Firebase Console → <strong>Authentication</strong> →{' '}
                    <strong>Settings</strong> → <strong>Authorized domains</strong>, add{' '}
                    <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono-tabular font-semibold text-red-950 dark:bg-[#0e153b] dark:text-red-100">
                      {unauthorizedDomainHost}
                    </code>
                    , then sign in again.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard?.writeText(unauthorizedDomainHost);
                        setCopiedDomain(true);
                      }}
                      className="min-h-[36px] rounded-lg border border-red-300 bg-white px-3 py-1.5 font-semibold text-red-900 hover:bg-red-100 dark:border-red-800 dark:bg-[#0e153b] dark:text-red-100"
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
                <div className="flex flex-col justify-between rounded-3xl border border-[#efd0de] bg-white p-6 sm:p-8 lg:col-span-7 dark:border-[#2a3478] dark:bg-[#141c4a]">
                  <div>
                    <p className="text-xs font-semibold tracking-wide text-[#c82d63] dark:text-[#ff7aa8]">
                      {tr('title', lang)} · {tr('subtitle', lang)}
                    </p>
                    <h1
                      className="mt-2.5 text-3xl font-extrabold leading-tight tracking-tight text-[#0f1a3a] sm:text-4xl dark:text-[#fdeef3]"
                      style={{ textWrap: 'balance' }}
                    >
                      {tr('askHelpOrService', lang)}
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#354070] sm:text-base dark:text-[#d9dff7]">
                      {tr('askHelpPrompt', lang)}
                    </p>

                    <form onSubmit={handleHomeAskSubmit} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                      <input
                        type="text"
                        value={homeAskQuery}
                        onChange={(e) => setHomeAskQuery(e.target.value)}
                        placeholder="e.g. Income certificate, Aadhaar update, pension, or home visit…"
                        className="min-h-[46px] flex-1 rounded-xl border border-[#e8bfd1] bg-[#fef9fb] px-4 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:bg-white focus:outline-none dark:border-[#303c8a] dark:bg-[#0e153b] dark:text-[#fdeef3]"
                      />
                      <button
                        type="submit"
                        className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#d93b75] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#c02d63] whitespace-nowrap shrink-0 dark:bg-[#ff7aa8] dark:text-[#0a1030] dark:hover:bg-[#f48cb6]"
                      >
                        <MessageSquarePlus className="h-4 w-4 shrink-0" />
                        <span>Ask Service (CRM)</span>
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
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#f2c4d6] bg-[#fbdce7]/60 px-4 py-2 text-xs font-semibold text-[#1b2a6b] transition-colors hover:bg-[#fbdce7] whitespace-nowrap shrink-0 dark:border-[#3a4696] dark:bg-[#232d6b] dark:text-[#f7a9c8] dark:hover:bg-[#2e3a85]"
                    >
                      <HeartHandshake className="h-4 w-4 text-emerald-600 shrink-0 dark:text-emerald-400" />
                      <span>Ask Priority Help</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCommunitySubTab('blood');
                        navigateTab('community');
                      }}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-red-200 bg-red-50/80 px-4 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 whitespace-nowrap shrink-0 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                    >
                      <Droplets className="h-4 w-4 shrink-0" />
                      <span>Request Blood</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTab('nearby')}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#e8bfd1] bg-white px-4 py-2 text-xs font-semibold text-[#1b2a6b] transition-colors hover:bg-[#fbdce7]/50 whitespace-nowrap shrink-0 dark:border-[#2a3478] dark:bg-[#0e153b] dark:text-[#fdeef3] dark:hover:bg-[#232d6b]"
                    >
                      <Compass className="h-4 w-4 shrink-0" />
                      <span>{tr('findNearbyCta', lang)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTab('crm')}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#e8bfd1] bg-white px-4 py-2 text-xs font-semibold text-[#1b2a6b] transition-colors hover:bg-[#fbdce7]/50 whitespace-nowrap shrink-0 dark:border-[#2a3478] dark:bg-[#0e153b] dark:text-[#fdeef3] dark:hover:bg-[#232d6b]"
                    >
                      <MessageSquareText className="h-4 w-4 shrink-0" />
                      <span>{tr('openCrmCta', lang)}</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-col justify-between overflow-hidden rounded-3xl border border-[#efd0de] bg-white lg:col-span-5 dark:border-[#2a3478] dark:bg-[#141c4a]">
                  <div className="relative min-h-[260px] flex-1 bg-[#fbdce7]/50 dark:bg-[#0e153b]">
                    {!heroImgFailed ? (
                      <img
                        src="/src/assets/images/hero_akshaya_care_hug_1796469156725.jpg"
                        alt="Akshaya centre staff hugging and comforting a distressed person"
                        referrerPolicy="no-referrer"
                        onError={() => setHeroImgFailed(true)}
                        className="h-full w-full object-cover lg:h-full"
                      />
                    ) : (
                      <div className="flex h-full min-h-[260px] flex-col items-center justify-center bg-gradient-to-br from-[#fbdce7] to-[#e4e9fb] p-6 text-center dark:from-[#1b2a6b] dark:to-[#0a1030]">
                        <span className="text-5xl" role="img" aria-label="Care and support">
                          🤗
                        </span>
                        <p className="mt-2 text-sm font-bold text-[#1b2a6b] dark:text-[#fdeef3]">
                          Akshaya Staff Care &amp; Support
                        </p>
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a1030]/90 via-[#0a1030]/35 to-transparent"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                      <p className="text-xs font-semibold text-[#f7a9c8]">
                        People Link · Akshaya Hastham
                      </p>
                      <p className="mt-1 text-sm font-bold leading-snug">
                        Compassionate human support first — Akshaya staff standing beside every citizen in distress.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 border-t border-[#efd0de] p-4 dark:border-[#2a3478]">
                    <button
                      type="button"
                      onClick={() => setMainMenuOpen(true)}
                      className="rounded-xl border border-[#efd0de] bg-[#fef9fb] p-3 text-left transition-colors hover:border-[#d93b75] hover:bg-[#fbdce7]/50 dark:border-[#2a3478] dark:bg-[#0e153b] dark:hover:border-[#ff7aa8]"
                    >
                      <p className="text-xs font-semibold text-[#1b2a6b] dark:text-[#f7a9c8]">
                        ⚡ Quick Shortcuts
                      </p>
                      <p className="mt-0.5 text-xs text-[#525c8a] dark:text-[#b5bce0]">
                        Ask help or pick a service
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCommunitySubTab('blood');
                        navigateTab('community');
                      }}
                      className="rounded-xl border border-[#efd0de] bg-[#fef9fb] p-3 text-left transition-colors hover:border-[#d93b75] hover:bg-[#fbdce7]/50 dark:border-[#2a3478] dark:bg-[#0e153b] dark:hover:border-[#ff7aa8]"
                    >
                      <p className="text-xs font-semibold text-[#c82d63] dark:text-[#ff7aa8]">
                        🩸 Blood &amp; Care
                      </p>
                      <p className="mt-0.5 text-xs text-[#525c8a] dark:text-[#b5bce0]">
                        Donors &amp; priority welfare
                      </p>
                    </button>
                  </div>
                </div>
              </section>

              {/* Emergency Helplines */}
              <section>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
                    {tr('emergencyTitle', lang)}
                  </h2>
                  <span className="text-xs text-[#525c8a] dark:text-[#b5bce0]">
                    Direct dial on mobile &amp; Android
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
                  {EMERGENCY_HELPLINES.map((h) => (
                    <a
                      key={h.number}
                      href={`tel:${h.number}`}
                      className="flex min-h-[56px] items-center justify-between rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-red-900 transition-colors hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-100 dark:hover:bg-red-900/50"
                    >
                      <div>
                        <span className="font-mono-tabular block text-lg font-extrabold leading-none">
                          {h.emoji} {h.number}
                        </span>
                        <span className="mt-1 block text-xs font-semibold opacity-90">
                          {h.short}
                        </span>
                      </div>
                      <PhoneCall className="h-4 w-4 shrink-0 opacity-75" />
                    </a>
                  ))}
                </div>
              </section>

              {/* Core Modules Grid */}
              <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <button
                  type="button"
                  onClick={() => navigateTab('services')}
                  className="flex flex-col items-start rounded-2xl border border-[#efd0de] bg-white p-5 text-left transition-colors hover:border-[#d93b75] dark:border-[#2a3478] dark:bg-[#141c4a] dark:hover:border-[#ff7aa8]"
                >
                  <FileCheck2 className="h-6 w-6 text-[#1b2a6b] dark:text-[#f7a9c8]" />
                  <h3 className="mt-3 text-base font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
                    🏛️ {tr('navServices', lang)}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#525c8a] dark:text-[#b5bce0]">
                    12 core Akshaya certificates, pensions, Aadhaar, UDID, and document checklists.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTab('nearby')}
                  className="flex flex-col items-start rounded-2xl border border-[#efd0de] bg-white p-5 text-left transition-colors hover:border-[#d93b75] dark:border-[#2a3478] dark:bg-[#141c4a] dark:hover:border-[#ff7aa8]"
                >
                  <Compass className="h-6 w-6 text-[#c82d63] dark:text-[#ff7aa8]" />
                  <h3 className="mt-3 text-base font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
                    📍 {tr('navNearby', lang)}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#525c8a] dark:text-[#b5bce0]">
                    Live GPS triangulation across 57 Kerala towns &amp; 14 districts with Android Maps.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCommunitySubTab('help');
                    navigateTab('community');
                  }}
                  className="flex flex-col items-start rounded-2xl border border-[#efd0de] bg-white p-5 text-left transition-colors hover:border-[#d93b75] dark:border-[#2a3478] dark:bg-[#141c4a] dark:hover:border-[#ff7aa8]"
                >
                  <HeartHandshake className="h-6 w-6 text-[#1b2a6b] dark:text-[#f7a9c8]" />
                  <h3 className="mt-3 text-base font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
                    🤝 {tr('navCommunity', lang)}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#525c8a] dark:text-[#b5bce0]">
                    Blood donors, priority welfare help, NGO directory, and free provider camps.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTab('crm')}
                  className="flex flex-col items-start rounded-2xl border border-[#efd0de] bg-white p-5 text-left transition-colors hover:border-[#d93b75] dark:border-[#2a3478] dark:bg-[#141c4a] dark:hover:border-[#ff7aa8]"
                >
                  <Building2 className="h-6 w-6 text-[#c82d63] dark:text-[#ff7aa8]" />
                  <h3 className="mt-3 text-base font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
                    💬 {tr('navCrm', lang)}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#525c8a] dark:text-[#b5bce0]">
                    Free Citizen &amp; Provider accounts, real-time enquiry desk, CSV &amp; CRM webhook sync.
                  </p>
                </button>
              </section>

              {/* Visual Akshaya Services Preview */}
              <section className="space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-base font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
                    🏛️ Popular Akshaya Services
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigateTab('services')}
                    className="text-xs font-semibold text-[#c82d63] hover:underline whitespace-nowrap shrink-0 dark:text-[#ff7aa8]"
                  >
                    View all 12 services →
                  </button>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {AKSHAYA_SERVICES.slice(0, 4).map((svc) => (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => navigateTab('services')}
                      className="group overflow-hidden rounded-2xl border border-[#efd0de] bg-white text-left transition-colors hover:border-[#d93b75] dark:border-[#2a3478] dark:bg-[#141c4a] dark:hover:border-[#ff7aa8]"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#fbdce7]/50 dark:bg-[#0e153b]">
                        <img
                          src={svc.image}
                          alt={svc.names[lang]}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#0a1030]/75 to-transparent"
                        />
                        <span aria-hidden="true" className="absolute bottom-2 left-3 text-xl">
                          {svc.emoji}
                        </span>
                      </div>
                      <div className="p-3.5">
                        <h3 className="text-sm font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
                          {svc.names[lang]}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs text-[#525c8a] dark:text-[#b5bce0]">
                          {svc.summaries[lang]}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              {/* Priority Care Callout */}
              <section className="rounded-2xl border border-[#efd0de] bg-white p-6 dark:border-[#2a3478] dark:bg-[#141c4a]">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="max-w-3xl">
                    <h2 className="text-base font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
                      {tr('priorityTitle', lang)}
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-[#354070] dark:text-[#d9dff7]">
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
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#f2c4d6] bg-[#fbdce7] px-4 py-2 text-sm font-semibold text-[#1b2a6b] hover:bg-[#f7c8d9] whitespace-nowrap shrink-0 dark:border-[#3a4696] dark:bg-[#232d6b] dark:text-[#f7a9c8] dark:hover:bg-[#2e3a85]"
                  >
                    <HeartHandshake className="h-4 w-4" />
                    <span>Request Priority Care</span>
                  </button>
                </div>
              </section>
            </div>
          )}

          {tab === 'services' && (
            <ServicesView lang={lang} onAskCrm={handleAskServiceInCrm} />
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
        </main>

        {/* Mobile Bottom Thumb-Zone Navigation: smaller side tabs, big round glassy Main button at center */}
        <nav
          aria-label="Mobile navigation"
          className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#efd0de] bg-white/85 backdrop-blur-lg md:hidden dark:border-[#2a3478] dark:bg-[#141c4a]/85"
        >
          <div className="grid h-14 grid-cols-5 items-center px-1">
            {barItems.map((item) => {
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
                      className={`-mt-6 flex h-14 w-14 items-center justify-center rounded-full border border-white/60 backdrop-blur-xl transition-transform active:scale-95 shadow-[0_10px_28px_rgba(232,70,124,0.42)] ring-1 ring-pink-200/50 ${
                        isMainHighlighted
                          ? 'bg-gradient-to-b from-[#d93b75] to-[#1b2a6b] text-white dark:from-[#ff7aa8] dark:to-[#1b2a6b] dark:text-white'
                          : 'bg-gradient-to-b from-[#e8467c]/90 to-[#1b2a6b]/95 text-white dark:from-[#ff7aa8]/95 dark:to-[#1b2a6b]/95 dark:text-white'
                      }`}
                    >
                      {item.icon}
                    </span>
                    <span className="mt-0.5 text-[10px] font-bold leading-none text-[#c82d63] dark:text-[#ff7aa8]">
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
                      ? 'font-semibold text-[#c82d63] dark:text-[#ff7aa8]'
                      : 'text-[#525c8a] dark:text-[#b5bce0]'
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
        />

        <OfflineIndicator />
      </div>
    </ErrorBoundary>
  );
}
