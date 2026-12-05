import React, { useEffect, useState } from 'react';
import {
  Building2,
  Compass,
  Droplets,
  FileCheck2,
  HeartHandshake,
  MessageSquarePlus,
  MessageSquareText,
  PhoneCall,
  Users,
  X,
} from 'lucide-react';
import { AKSHAYA_SERVICES, tr } from '../data/keralaData';
import { AppTab, CommunitySubTab, LangIndex } from '../types';
import { CrmPrefill } from './AkshayaCRM';

interface MainMenuSheetProps {
  open: boolean;
  lang: LangIndex;
  onClose: () => void;
  onNavigateTab: (tab: AppTab, subTab?: CommunitySubTab) => void;
  onLaunchCrm: (prefill?: CrmPrefill) => void;
}

export const MainMenuSheet: React.FC<MainMenuSheetProps> = ({
  open,
  lang,
  onClose,
  onNavigateTab,
  onLaunchCrm,
}) => {
  const [quickQuery, setQuickQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleAskServiceCrm = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = quickQuery.trim() || 'General Akshaya service or help enquiry';
    setQuickQuery('');
    onClose();
    onLaunchCrm({
      serviceCategory: AKSHAYA_SERVICES[0].names[0],
      subject,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#060b24]/65 backdrop-blur-md sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={tr('navMain', lang)}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border border-white/65 bg-white/80 p-5 shadow-2xl backdrop-blur-2xl sm:rounded-3xl sm:p-6 dark:border-[#be185d]/40 dark:bg-[#0d153e]/85">
        {/* Top Grab Handle (mobile) & Header */}
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#9d174d]/35 sm:hidden dark:bg-[#be185d]/50" />
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/People_Link_Akshaya_Hastham_Emblem_1__b8fc390c.png"
              alt="People Link Akshaya Hastham Logo"
              referrerPolicy="no-referrer"
              className="h-11 w-11 rounded-full border border-[#9d174d]/30 bg-white object-cover shadow-sm shrink-0 dark:border-[#be185d]/50"
            />
            <div>
              <h2 className="text-lg font-extrabold text-[#0f1a3a] sm:text-xl dark:text-[#fce7f3]">
                {tr('askHelpOrService', lang)}
              </h2>
              <p className="mt-0.5 text-xs text-[#4a5585] dark:text-[#c7ccec]">
                {tr('askHelpPrompt', lang)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close main menu"
            className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-[#9d174d]/25 bg-white/55 text-[#1b2a6b] backdrop-blur-md hover:bg-[#9d174d]/12 dark:border-[#be185d]/35 dark:bg-white/5 dark:text-[#fbcfe8] dark:hover:bg-[#9d174d]/30"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 1. TOP PRIORITY: Ask a Help or Service */}
        <div className="mt-4 rounded-2xl border border-[#9d174d]/25 bg-[#9d174d]/8 p-4 backdrop-blur-lg dark:border-[#be185d]/40 dark:bg-[#9d174d]/18">
          <form onSubmit={handleAskServiceCrm} className="flex flex-col gap-2.5 sm:flex-row">
            <input
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="e.g. Need income certificate, pension help, or home visit…"
              className="min-h-[44px] flex-1 rounded-xl border border-[#9d174d]/25 bg-white/75 px-3.5 text-sm text-[#0f1a3a] backdrop-blur-md focus:border-[#9d174d] focus:bg-white focus:outline-none dark:border-[#be185d]/40 dark:bg-[#0a1030]/75 dark:text-[#fce7f3]"
            />
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#9d174d] px-4 py-2 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-[#831843] whitespace-nowrap shrink-0 dark:bg-[#be185d] dark:text-white dark:hover:bg-[#9d174d]"
            >
              <MessageSquarePlus className="h-4 w-4 shrink-0" />
              <span>Ask Service (CRM)</span>
            </button>
          </form>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateTab('community', 'help');
              }}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#9d174d]/20 bg-white/70 px-3 py-2 text-xs font-semibold text-[#1b2a6b] backdrop-blur-md hover:bg-[#9d174d]/12 dark:border-[#be185d]/35 dark:bg-[#0f1742]/75 dark:text-[#fce7f3] dark:hover:bg-[#9d174d]/30"
            >
              <HeartHandshake className="h-4 w-4 text-emerald-600 shrink-0 dark:text-emerald-400" />
              <span>Ask Priority Help</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateTab('community', 'blood');
              }}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-red-300/60 bg-white/70 px-3 py-2 text-xs font-semibold text-red-700 backdrop-blur-md hover:bg-red-50/90 dark:border-red-700/50 dark:bg-[#0f1742]/75 dark:text-red-300 dark:hover:bg-red-950/50"
            >
              <Droplets className="h-4 w-4 shrink-0" />
              <span>Request Blood</span>
            </button>
            <a
              href="tel:112"
              className="col-span-2 inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-red-600/95 px-3 py-2 text-xs font-semibold text-white backdrop-blur-md hover:bg-red-700 sm:col-span-1"
            >
              <PhoneCall className="h-4 w-4 shrink-0" />
              <span>Emergency 112</span>
            </a>
          </div>
        </div>

        {/* 2. AKSHAYA CRM & ACCOUNT CONNECTION (moved from bottom bar) */}
        <div className="mt-5">
          <div className="mb-2.5 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
              💬 {tr('navCrm', lang)} &amp; Providers
            </h3>
            <span className="text-xs text-[#4a5585] dark:text-[#c7ccec]">
              Free Requester ↔ Provider Desk
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                onLaunchCrm();
              }}
              className="flex min-h-[56px] items-center gap-3 rounded-2xl border border-[#9d174d]/20 bg-white/60 p-3 text-left backdrop-blur-md transition-colors hover:border-[#9d174d] hover:bg-[#9d174d]/10 dark:border-[#be185d]/35 dark:bg-[#0a1030]/60 dark:hover:border-[#db2777] dark:hover:bg-[#9d174d]/25"
            >
              <MessageSquareText className="h-5 w-5 text-[#9d174d] shrink-0 dark:text-[#f472b6]" />
              <div>
                <p className="text-xs font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
                  Akshaya CRM Desk
                </p>
                <p className="text-[11px] text-[#4a5585] dark:text-[#c7ccec]">
                  Track enquiries &amp; chat
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateTab('community', 'offers');
              }}
              className="flex min-h-[56px] items-center gap-3 rounded-2xl border border-[#9d174d]/20 bg-white/60 p-3 text-left backdrop-blur-md transition-colors hover:border-[#9d174d] hover:bg-[#9d174d]/10 dark:border-[#be185d]/35 dark:bg-[#0a1030]/60 dark:hover:border-[#db2777] dark:hover:bg-[#9d174d]/25"
            >
              <Building2 className="h-5 w-5 text-[#1b2a6b] shrink-0 dark:text-[#93c5fd]" />
              <div>
                <p className="text-xs font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
                  Provider Camps
                </p>
                <p className="text-[11px] text-[#4a5585] dark:text-[#c7ccec]">
                  Free service desks
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateTab('community', 'groups');
              }}
              className="flex min-h-[56px] items-center gap-3 rounded-2xl border border-[#9d174d]/20 bg-white/60 p-3 text-left backdrop-blur-md transition-colors hover:border-[#9d174d] hover:bg-[#9d174d]/10 dark:border-[#be185d]/35 dark:bg-[#0a1030]/60 dark:hover:border-[#db2777] dark:hover:bg-[#9d174d]/25"
            >
              <Users className="h-5 w-5 text-[#1b2a6b] shrink-0 dark:text-[#93c5fd]" />
              <div>
                <p className="text-xs font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
                  NGOs &amp; Help Groups
                </p>
                <p className="text-[11px] text-[#4a5585] dark:text-[#c7ccec]">
                  Social support directory
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* 3. SIDE-BY-SIDE SHORTCUTS TO MANY SERVICES */}
        <div className="mt-5">
          <div className="mb-2.5 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
              ⚡ {tr('quickShortcuts', lang)}
            </h3>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateTab('services');
              }}
              className="text-xs font-semibold text-[#9d174d] hover:underline dark:text-[#f472b6]"
            >
              View full details →
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
            {AKSHAYA_SERVICES.map((svc) => (
              <button
                key={svc.id}
                type="button"
                onClick={() => {
                  onClose();
                  onLaunchCrm({
                    serviceCategory: svc.names[0],
                    subject: `Enquiry for ${svc.names[0]}`,
                  });
                }}
                className="flex min-h-[54px] items-center gap-2.5 rounded-xl border border-[#9d174d]/20 bg-white/65 p-2.5 text-left backdrop-blur-md transition-colors hover:border-[#9d174d] hover:bg-[#9d174d]/12 dark:border-[#be185d]/35 dark:bg-[#0a1030]/60 dark:hover:border-[#db2777] dark:hover:bg-[#9d174d]/25"
              >
                <span className="text-xl shrink-0" aria-hidden="true">
                  {svc.emoji}
                </span>
                <span className="line-clamp-2 text-xs font-semibold leading-snug text-[#1b2a6b] dark:text-[#e2d4f0]">
                  {svc.names[lang]}
                </span>
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateTab('nearby');
              }}
              className="flex min-h-[54px] items-center gap-2.5 rounded-xl border border-[#9d174d]/20 bg-white/65 p-2.5 text-left backdrop-blur-md transition-colors hover:border-[#9d174d] hover:bg-[#9d174d]/12 dark:border-[#be185d]/35 dark:bg-[#0a1030]/60 dark:hover:border-[#db2777] dark:hover:bg-[#9d174d]/25"
            >
              <Compass className="h-5 w-5 text-[#9d174d] shrink-0 dark:text-[#f472b6]" />
              <span className="text-xs font-semibold text-[#1b2a6b] dark:text-[#e2d4f0]">
                📍 Nearest Akshaya GPS
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateTab('services');
              }}
              className="flex min-h-[54px] items-center gap-2.5 rounded-xl border border-[#9d174d]/20 bg-white/65 p-2.5 text-left backdrop-blur-md transition-colors hover:border-[#9d174d] hover:bg-[#9d174d]/12 dark:border-[#be185d]/35 dark:bg-[#0a1030]/60 dark:hover:border-[#db2777] dark:hover:bg-[#9d174d]/25"
            >
              <FileCheck2 className="h-5 w-5 text-[#1b2a6b] shrink-0 dark:text-[#93c5fd]" />
              <span className="text-xs font-semibold text-[#1b2a6b] dark:text-[#e2d4f0]">
                📋 Document Checklists
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
