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
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0a1030]/60 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={tr('navMain', lang)}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border border-[#efd0de] bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6 dark:border-[#2a3478] dark:bg-[#141c4a]">
        {/* Top Grab Handle (mobile) & Header */}
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#e8bfd1] sm:hidden dark:bg-[#3a4696]" />
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-extrabold text-[#0f1a3a] sm:text-xl dark:text-[#fdeef3]">
              {tr('askHelpOrService', lang)}
            </h2>
            <p className="mt-0.5 text-xs text-[#525c8a] dark:text-[#b5bce0]">
              {tr('askHelpPrompt', lang)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close main menu"
            className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-[#efd0de] text-[#1b2a6b] hover:bg-[#fbdce7]/60 dark:border-[#2a3478] dark:text-[#f7a9c8] dark:hover:bg-[#232d6b]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 1. TOP PRIORITY: Ask a Help or Service */}
        <div className="mt-4 rounded-2xl border border-[#f2c4d6] bg-[#fbdce7]/55 p-4 dark:border-[#3a4696] dark:bg-[#0e153b]">
          <form onSubmit={handleAskServiceCrm} className="flex flex-col gap-2.5 sm:flex-row">
            <input
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="e.g. Need income certificate, pension help, or home visit…"
              className="min-h-[44px] flex-1 rounded-xl border border-[#e8bfd1] bg-white px-3.5 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#303c8a] dark:bg-[#141c4a] dark:text-[#fdeef3]"
            />
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#d93b75] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#c02d63] whitespace-nowrap shrink-0 dark:bg-[#ff7aa8] dark:text-[#0a1030] dark:hover:bg-[#f48cb6]"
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
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#efd0de] bg-white px-3 py-2 text-xs font-semibold text-[#1b2a6b] hover:bg-[#fbdce7]/60 dark:border-[#2a3478] dark:bg-[#141c4a] dark:text-[#fdeef3] dark:hover:bg-[#232d6b]"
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
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:bg-[#141c4a] dark:text-red-400 dark:hover:bg-red-950/40"
            >
              <Droplets className="h-4 w-4 shrink-0" />
              <span>Request Blood</span>
            </button>
            <a
              href="tel:112"
              className="col-span-2 inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700 sm:col-span-1"
            >
              <PhoneCall className="h-4 w-4 shrink-0" />
              <span>Emergency 112</span>
            </a>
          </div>
        </div>

        {/* 2. AKSHAYA CRM & ACCOUNT CONNECTION (moved from bottom bar) */}
        <div className="mt-5">
          <div className="mb-2.5 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
              💬 {tr('navCrm', lang)} &amp; Providers
            </h3>
            <span className="text-xs text-[#525c8a] dark:text-[#b5bce0]">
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
              className="flex min-h-[56px] items-center gap-3 rounded-2xl border border-[#efd0de] bg-[#fef9fb] p-3 text-left transition-colors hover:border-[#d93b75] hover:bg-[#fbdce7]/60 dark:border-[#2a3478] dark:bg-[#0e153b] dark:hover:border-[#ff7aa8]"
            >
              <MessageSquareText className="h-5 w-5 text-[#c82d63] shrink-0 dark:text-[#ff7aa8]" />
              <div>
                <p className="text-xs font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
                  Akshaya CRM Desk
                </p>
                <p className="text-[11px] text-[#525c8a] dark:text-[#b5bce0]">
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
              className="flex min-h-[56px] items-center gap-3 rounded-2xl border border-[#efd0de] bg-[#fef9fb] p-3 text-left transition-colors hover:border-[#d93b75] hover:bg-[#fbdce7]/60 dark:border-[#2a3478] dark:bg-[#0e153b] dark:hover:border-[#ff7aa8]"
            >
              <Building2 className="h-5 w-5 text-[#1b2a6b] shrink-0 dark:text-[#f7a9c8]" />
              <div>
                <p className="text-xs font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
                  Provider Camps
                </p>
                <p className="text-[11px] text-[#525c8a] dark:text-[#b5bce0]">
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
              className="flex min-h-[56px] items-center gap-3 rounded-2xl border border-[#efd0de] bg-[#fef9fb] p-3 text-left transition-colors hover:border-[#d93b75] hover:bg-[#fbdce7]/60 dark:border-[#2a3478] dark:bg-[#0e153b] dark:hover:border-[#ff7aa8]"
            >
              <Users className="h-5 w-5 text-[#1b2a6b] shrink-0 dark:text-[#f7a9c8]" />
              <div>
                <p className="text-xs font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
                  NGOs &amp; Help Groups
                </p>
                <p className="text-[11px] text-[#525c8a] dark:text-[#b5bce0]">
                  Social support directory
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* 3. SIDE-BY-SIDE SHORTCUTS TO MANY SERVICES */}
        <div className="mt-5">
          <div className="mb-2.5 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
              ⚡ {tr('quickShortcuts', lang)}
            </h3>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateTab('services');
              }}
              className="text-xs font-semibold text-[#c82d63] hover:underline dark:text-[#ff7aa8]"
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
                className="flex min-h-[54px] items-center gap-2.5 rounded-xl border border-[#efd0de] bg-white p-2.5 text-left transition-colors hover:border-[#d93b75] hover:bg-[#fbdce7]/50 dark:border-[#2a3478] dark:bg-[#0e153b] dark:hover:border-[#ff7aa8]"
              >
                <span className="text-xl shrink-0" aria-hidden="true">
                  {svc.emoji}
                </span>
                <span className="line-clamp-2 text-xs font-semibold leading-snug text-[#1b2a6b] dark:text-[#d9dff7]">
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
              className="flex min-h-[54px] items-center gap-2.5 rounded-xl border border-[#efd0de] bg-white p-2.5 text-left transition-colors hover:border-[#d93b75] hover:bg-[#fbdce7]/50 dark:border-[#2a3478] dark:bg-[#0e153b] dark:hover:border-[#ff7aa8]"
            >
              <Compass className="h-5 w-5 text-[#c82d63] shrink-0 dark:text-[#ff7aa8]" />
              <span className="text-xs font-semibold text-[#1b2a6b] dark:text-[#d9dff7]">
                📍 Nearest Akshaya GPS
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateTab('services');
              }}
              className="flex min-h-[54px] items-center gap-2.5 rounded-xl border border-[#efd0de] bg-white p-2.5 text-left transition-colors hover:border-[#d93b75] hover:bg-[#fbdce7]/50 dark:border-[#2a3478] dark:bg-[#0e153b] dark:hover:border-[#ff7aa8]"
            >
              <FileCheck2 className="h-5 w-5 text-[#1b2a6b] shrink-0 dark:text-[#f7a9c8]" />
              <span className="text-xs font-semibold text-[#1b2a6b] dark:text-[#d9dff7]">
                📋 Document Checklists
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
