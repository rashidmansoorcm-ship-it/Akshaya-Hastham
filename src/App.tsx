import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  Building2,
  Compass,
  FileCheck2,
  HeartHandshake,
  Home,
  MessageSquareText,
  Moon,
  PhoneCall,
  Sun,
  Users,
} from 'lucide-react';
import { AkshayaCRM, CrmPrefill } from './components/AkshayaCRM';
import { CommunityHub } from './components/CommunityHub';
import { ErrorBoundary } from './components/ErrorBoundary';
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
import { auth, signInWithGoogle, signOutUser } from './firebase';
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
  const [crmPrefill, setCrmPrefill] = useState<CrmPrefill | null>(null);
  const [myCoords, setMyCoords] = useState<{ lat: number; lng: number } | null>(null);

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
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to complete Google sign-in.'
      );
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

  const handleConnectInCrm = (prefill: CrmPrefill) => {
    setCrmPrefill(prefill);
    navigateTab('crm');
  };

  const navItems: { id: AppTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: tr('navHome', lang), icon: <Home className="h-5 w-5" /> },
    { id: 'services', label: tr('navServices', lang), icon: <FileCheck2 className="h-5 w-5" /> },
    { id: 'nearby', label: tr('navNearby', lang), icon: <Compass className="h-5 w-5" /> },
    { id: 'community', label: tr('navCommunity', lang), icon: <Users className="h-5 w-5" /> },
    { id: 'crm', label: tr('navCrm', lang), icon: <MessageSquareText className="h-5 w-5" /> },
  ];

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
        {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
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
                className="h-8 w-8 rounded-lg border border-slate-200 object-cover dark:border-slate-700"
              />
              <span className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-white">
                {tr('brandShort', lang)}
              </span>
            </button>

            {/* Zone 2: Single-line navigation links */}
            <nav
              aria-label="Primary navigation"
              className="hidden items-center gap-6 md:flex"
            >
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTab(item.id)}
                  className={`min-h-[40px] border-b-2 px-1 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    tab === item.id
                      ? 'border-[#0f2d7a] text-[#0f2d7a] dark:border-sky-400 dark:text-sky-400'
                      : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            {/* Zone 3: Single Primary Action */}
            <div className="flex items-center shrink-0">
              {user ? (
                <button
                  type="button"
                  onClick={() => navigateTab('crm')}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                >
                  <span className="max-w-[120px] truncate">
                    {user.displayName?.split(' ')[0] || 'Account'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSignIn}
                  className="inline-flex min-h-[40px] items-center rounded-xl bg-[#0f2d7a] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-900 whitespace-nowrap shrink-0 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                >
                  {tr('signIn', lang)}
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Workspace Utility Toolbar (below top bar) */}
        <div className="border-b border-slate-200/80 bg-white/60 dark:border-slate-800/80 dark:bg-slate-900/40">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
            <div className="flex items-center gap-2">
              <div
                role="group"
                aria-label="Language selector"
                className="flex items-center rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800"
              >
                {LANG_LABELS.map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setLang(idx as LangIndex)}
                    className={`min-h-[34px] rounded-md px-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      lang === idx
                        ? 'bg-white text-[#0f2d7a] shadow-sm dark:bg-slate-900 dark:text-sky-400'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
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
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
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
                  className="min-h-[36px] rounded-lg px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap shrink-0 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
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
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
              {authError}
            </div>
          )}

          {tab === 'home' && (
            <div className="space-y-8">
              {/* Hero Split */}
              <section className="grid items-stretch gap-6 lg:grid-cols-12">
                <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
                  <div>
                    <p className="text-xs font-semibold tracking-wide text-[#0f2d7a] dark:text-sky-400">
                      {tr('title', lang)} · {tr('subtitle', lang)}
                    </p>
                    <h1
                      className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl dark:text-white"
                      style={{ textWrap: 'balance' }}
                    >
                      {user
                        ? `${tr('welcome', lang)}, ${user.displayName?.split(' ')[0] || 'Friend'}`
                        : tr('heroTitle', lang)}
                    </h1>
                    <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                      {tr('heroDesc', lang)}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => navigateTab('nearby')}
                      className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#0f2d7a] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-900 whitespace-nowrap shrink-0 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                    >
                      <Compass className="h-4 w-4 shrink-0" />
                      <span>{tr('findNearbyCta', lang)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTab('crm')}
                      className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                    >
                      <MessageSquareText className="h-4 w-4 shrink-0" />
                      <span>{tr('openCrmCta', lang)}</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center gap-4">
                    <img
                      src="/assets/aistudio/People_Link_Community_Service_Logo_b14afb35.png"
                      alt="People Link Akshaya Hastham Official Logo"
                      referrerPolicy="no-referrer"
                      className="h-24 w-24 rounded-2xl border border-slate-200 object-cover dark:border-slate-700"
                    />
                    <div>
                      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                        People Link · Akshaya Hastham
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        Offline-cached web portal &amp; installable Android app backed by distributed cloud sync.
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setCommunitySubTab('offers');
                        navigateTab('community');
                      }}
                      className="rounded-xl border border-slate-200 p-3 text-left transition-colors hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"
                    >
                      <p className="text-xs font-semibold text-[#0f2d7a] dark:text-sky-400">
                        Provider Camps
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                        Free Akshaya outreach desks
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCommunitySubTab('blood');
                        navigateTab('community');
                      }}
                      className="rounded-xl border border-slate-200 p-3 text-left transition-colors hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"
                    >
                      <p className="text-xs font-semibold text-red-700 dark:text-red-400">
                        Blood &amp; Care
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                        Donors &amp; priority welfare
                      </p>
                    </button>
                  </div>
                </div>
              </section>

              {/* Emergency Helplines */}
              <section>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {tr('emergencyTitle', lang)}
                  </h2>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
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
                  className="flex flex-col items-start rounded-2xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-[#0f2d7a] dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-400"
                >
                  <FileCheck2 className="h-6 w-6 text-[#0f2d7a] dark:text-sky-400" />
                  <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                    🏛️ {tr('navServices', lang)}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    12 core Akshaya certificates, pensions, Aadhaar, UDID, and document checklists.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTab('nearby')}
                  className="flex flex-col items-start rounded-2xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-[#0f2d7a] dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-400"
                >
                  <Compass className="h-6 w-6 text-[#0f2d7a] dark:text-sky-400" />
                  <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                    📍 {tr('navNearby', lang)}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    Live GPS triangulation across 57 Kerala towns &amp; 14 districts with Android Maps.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCommunitySubTab('help');
                    navigateTab('community');
                  }}
                  className="flex flex-col items-start rounded-2xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-[#0f2d7a] dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-400"
                >
                  <HeartHandshake className="h-6 w-6 text-[#0f2d7a] dark:text-sky-400" />
                  <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                    🤝 {tr('navCommunity', lang)}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    Blood donors, priority welfare help, NGO directory, and free provider camps.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTab('crm')}
                  className="flex flex-col items-start rounded-2xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-[#0f2d7a] dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-400"
                >
                  <Building2 className="h-6 w-6 text-[#0f2d7a] dark:text-sky-400" />
                  <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                    💬 {tr('navCrm', lang)}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    Free Citizen &amp; Provider accounts, real-time enquiry desk, CSV &amp; CRM webhook sync.
                  </p>
                </button>
              </section>

              {/* Visual Akshaya Services Preview */}
              <section className="space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    🏛️ Popular Akshaya Services
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigateTab('services')}
                    className="text-xs font-semibold text-[#0f2d7a] hover:underline whitespace-nowrap shrink-0 dark:text-sky-400"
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
                      className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left transition-colors hover:border-[#0f2d7a] dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-400"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                        <img
                          src={svc.image}
                          alt={svc.names[lang]}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/55 to-transparent"
                        />
                        <span aria-hidden="true" className="absolute bottom-2 left-3 text-xl">
                          {svc.emoji}
                        </span>
                      </div>
                      <div className="p-3.5">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          {svc.names[lang]}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                          {svc.summaries[lang]}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              {/* Priority Care Callout */}
              <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="max-w-3xl">
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      {tr('priorityTitle', lang)}
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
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
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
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

        {/* Mobile Bottom Thumb-Zone Navigation (md:hidden, compact 60px) */}
        <nav
          aria-label="Mobile navigation"
          className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden dark:border-slate-800 dark:bg-slate-900/95"
        >
          <div className="grid h-15 grid-cols-5 items-center">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTab(item.id)}
                  className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
                    active
                      ? 'text-[#0f2d7a] dark:text-sky-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {item.icon}
                  <span className="max-w-[64px] truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <OfflineIndicator />
      </div>
    </ErrorBoundary>
  );
}
