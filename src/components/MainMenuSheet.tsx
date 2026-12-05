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
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={tr('navMain', lang)}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border border-slate-200 bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        {/* Top Grab Handle (mobile) & Header */}
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-300 sm:hidden dark:bg-slate-700" />
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl dark:text-white">
              {tr('askHelpOrService', lang)}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
              {tr('askHelpPrompt', lang)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close main menu"
            className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 1. TOP PRIORITY: Ask a Help or Service */}
        <div className="mt-4 rounded-2xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900/60 dark:bg-blue-950/40">
          <form onSubmit={handleAskServiceCrm} className="flex flex-col gap-2.5 sm:flex-row">
            <input
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="e.g. Need income certificate, pension help, or home visit…"
              className="min-h-[44px] flex-1 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#0f2d7a] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0f2d7a] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-900 whitespace-nowrap shrink-0 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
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
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <HeartHandshake className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Ask Priority Help</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateTab('community', 'blood');
              }}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:bg-slate-900 dark:text-red-400"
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
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              💬 {tr('navCrm', lang)} &amp; Providers
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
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
              className="flex min-h-[56px] items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 text-left transition-colors hover:border-[#0f2d7a] hover:bg-blue-50/60 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-sky-400"
            >
              <MessageSquareText className="h-5 w-5 text-[#0f2d7a] shrink-0 dark:text-sky-400" />
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  Akshaya CRM Desk
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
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
              className="flex min-h-[56px] items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 text-left transition-colors hover:border-[#0f2d7a] hover:bg-blue-50/60 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-sky-400"
            >
              <Building2 className="h-5 w-5 text-emerald-700 shrink-0 dark:text-emerald-400" />
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  Provider Camps
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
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
              className="flex min-h-[56px] items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 text-left transition-colors hover:border-[#0f2d7a] hover:bg-blue-50/60 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-sky-400"
            >
              <Users className="h-5 w-5 text-[#0f2d7a] shrink-0 dark:text-sky-400" />
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  NGOs &amp; Help Groups
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Social support directory
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* 3. SIDE-BY-SIDE SHORTCUTS TO MANY SERVICES */}
        <div className="mt-5">
          <div className="mb-2.5 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              ⚡ {tr('quickShortcuts', lang)}
            </h3>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateTab('services');
              }}
              className="text-xs font-semibold text-[#0f2d7a] hover:underline dark:text-sky-400"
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
                className="flex min-h-[54px] items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-2.5 text-left transition-colors hover:border-[#0f2d7a] hover:bg-blue-50/50 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-sky-400"
              >
                <span className="text-xl shrink-0" aria-hidden="true">
                  {svc.emoji}
                </span>
                <span className="line-clamp-2 text-xs font-semibold leading-snug text-slate-800 dark:text-slate-200">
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
              className="flex min-h-[54px] items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-2.5 text-left transition-colors hover:border-[#0f2d7a] hover:bg-blue-50/50 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-sky-400"
            >
              <Compass className="h-5 w-5 text-[#0f2d7a] shrink-0 dark:text-sky-400" />
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                📍 Nearest Akshaya GPS
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateTab('services');
              }}
              className="flex min-h-[54px] items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-2.5 text-left transition-colors hover:border-[#0f2d7a] hover:bg-blue-50/50 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-sky-400"
            >
              <FileCheck2 className="h-5 w-5 text-[#0f2d7a] shrink-0 dark:text-sky-400" />
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                📋 Document Checklists
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
