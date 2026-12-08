import React, { useMemo, useState } from 'react';
import { ExternalLink, MessageSquarePlus, Search } from 'lucide-react';
import { AKSHAYA_SERVICES, SERVICE_CATEGORIES_I18N, tr } from '../data/keralaData';
import { LangIndex } from '../types';
import { GoogleTypingBar, GoogleTypingInput } from './GoogleTypingField';

interface ServicesViewProps {
  lang: LangIndex;
  onAskCrm: (serviceName: string) => void;
}

export const ServicesView: React.FC<ServicesViewProps> = ({ lang, onAskCrm }) => {
  const [queryText, setQueryText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    AKSHAYA_SERVICES.forEach((s) => set.add(s.category));
    return Array.from(set);
  }, []);

  const filtered = useMemo(() => {
    const needle = queryText.trim().toLowerCase();
    return AKSHAYA_SERVICES.filter((svc) => {
      const catOk = selectedCategory === 'All' || svc.category === selectedCategory;
      const textOk =
        !needle ||
        svc.names.join(' ').toLowerCase().includes(needle) ||
        svc.summaries.join(' ').toLowerCase().includes(needle) ||
        svc.docs.toLowerCase().includes(needle) ||
        svc.category.toLowerCase().includes(needle);
      return catOk && textOk;
    });
  }, [queryText, selectedCategory]);

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
            🏛️ {tr('navServices', lang)}
          </h2>
          <p className="mt-1 text-sm text-[#4a5585] dark:text-[#c7ccec]">
            {tr('servicesSubHeading', lang)}
          </p>
        </div>
        <a
          href="https://akshaya.kerala.gov.in"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#9d174d]/25 bg-white/65 px-4 py-2 text-sm font-semibold text-[#1b2a6b] backdrop-blur-md transition-colors hover:bg-[#9d174d]/12 whitespace-nowrap shrink-0 dark:border-[#be185d]/35 dark:bg-[#0f1742]/70 dark:text-[#fbcfe8] dark:hover:bg-[#9d174d]/30"
        >
          <ExternalLink className="h-4 w-4 shrink-0" />
          <span>{tr('officialSite', lang)}</span>
        </a>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-[22px] z-10 h-4 w-4 -translate-y-1/2 text-[#7a6b8e] dark:text-[#c7ccec]" />
          <GoogleTypingInput
            type="search"
            value={queryText}
            onValueChange={setQueryText}
            placeholder={tr('searchServices', lang)}
            className="min-h-[44px] w-full rounded-xl border border-[#9d174d]/30 bg-white py-2.5 pl-10 pr-4 text-sm font-medium text-[#0a1128] placeholder:text-[#64748b] backdrop-blur-md focus:border-[#9d174d] focus:bg-white focus:text-[#000000] focus:ring-2 focus:ring-[#9d174d]/25 focus:outline-none dark:border-[#be185d]/45 dark:bg-[#0c1438] dark:text-[#ffffff] dark:placeholder:text-[#94a3b8] dark:focus:border-[#f472b6] dark:focus:bg-[#121d4d] dark:focus:text-[#ffffff] dark:focus:ring-2 dark:focus:ring-[#f472b6]/30"
          />
        </div>
        <GoogleTypingBar />
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#9d174d]/20 bg-white/50 p-1.5 backdrop-blur-md dark:border-[#be185d]/30 dark:bg-[#0a1030]/60">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === cat
                ? 'bg-gradient-to-r from-[#1b2a6b] to-[#9d174d] text-white shadow-sm dark:from-[#1e3282] dark:to-[#be185d]'
                : 'text-[#1b2a6b] hover:bg-white/70 dark:text-[#e2d4f0] dark:hover:bg-white/10'
            }`}
          >
            {SERVICE_CATEGORIES_I18N[cat]?.[lang] || cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#9d174d]/20 bg-white/65 p-8 text-center text-sm text-[#4a5585] backdrop-blur-xl dark:border-[#be185d]/35 dark:bg-[#0f1742]/70 dark:text-[#c7ccec]">
          {tr('noItems', lang)}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((svc) => {
            const imgFailed = !!failedImages[svc.id];
            return (
              <article
                key={svc.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#9d174d]/20 bg-white/65 backdrop-blur-xl transition-colors hover:border-[#9d174d]/45 dark:border-[#be185d]/35 dark:bg-[#0f1742]/70 dark:hover:border-[#db2777]/60"
              >
                <div>
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#9d174d]/10 dark:bg-[#0a1030]/75">
                    {!imgFailed ? (
                      <img
                        src={svc.image}
                        alt={svc.names[lang]}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [svc.id]: true }))
                        }
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#9d174d]/20 to-[#1b2a6b]/20 dark:from-[#1b2a6b] dark:to-[#831843]">
                        <span className="text-5xl" role="img" aria-label={svc.names[lang]}>
                          {svc.emoji}
                        </span>
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#060b24]/80 via-[#060b24]/30 to-transparent"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute bottom-2.5 left-3.5 text-2xl drop-shadow"
                    >
                      {svc.emoji}
                    </span>
                  </div>

                  <div className="p-5 pb-2">
                    <div className="flex items-center gap-2 text-xs text-[#4a5585] dark:text-[#c7ccec]">
                      <span className="font-mono-tabular font-semibold text-[#9d174d] dark:text-[#f472b6]">
                        {svc.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{SERVICE_CATEGORIES_I18N[svc.category]?.[lang] || svc.category}</span>
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-[#0f1a3a] dark:text-[#fce7f3]">
                      {svc.emoji} {svc.names[lang]}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#2d3866] dark:text-[#e2d4f0]">
                      {svc.summaries[lang]}
                    </p>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#4a5585] dark:text-[#c7ccec]">
                      <strong className="font-semibold text-[#831843] dark:text-[#f472b6]">
                        {tr('documentsLabel', lang)}:
                      </strong>{' '}
                      {svc.docsI18n[lang] || svc.docs}
                    </p>
                  </div>
                </div>

                <div className="p-5 pt-3">
                  <button
                    type="button"
                    onClick={() => onAskCrm(svc.names[0])}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#9d174d]/30 bg-[#9d174d]/12 px-3.5 py-2 text-xs font-semibold text-[#831843] backdrop-blur-md transition-colors hover:bg-[#9d174d] hover:text-white dark:border-[#be185d]/45 dark:bg-[#9d174d]/28 dark:text-[#fbcfe8] dark:hover:bg-[#be185d] dark:hover:text-white"
                  >
                    <MessageSquarePlus className="h-4 w-4 shrink-0" />
                    <span>{tr('askCrmBtn', lang)}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
