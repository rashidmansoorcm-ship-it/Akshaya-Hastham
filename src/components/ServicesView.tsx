import React, { useMemo, useState } from 'react';
import { ExternalLink, MessageSquarePlus, Search } from 'lucide-react';
import { AKSHAYA_SERVICES, tr } from '../data/keralaData';
import { LangIndex } from '../types';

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
          <h2 className="text-xl font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
            🏛️ {tr('navServices', lang)} · Akshaya e-Governance
          </h2>
          <p className="mt-1 text-sm text-[#525c8a] dark:text-[#b5bce0]">
            Browse visual service cards, see what each service does, check required documents, or open a free CRM enquiry.
          </p>
        </div>
        <a
          href="https://akshaya.kerala.gov.in"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#e8bfd1] bg-white px-4 py-2 text-sm font-semibold text-[#1b2a6b] hover:bg-[#fbdce7]/60 whitespace-nowrap shrink-0 dark:border-[#2a3478] dark:bg-[#141c4a] dark:text-[#f7a9c8] dark:hover:bg-[#232d6b]"
        >
          <ExternalLink className="h-4 w-4 shrink-0" />
          <span>{tr('officialSite', lang)}</span>
        </a>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7a82ad]" />
          <input
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder={tr('searchServices', lang)}
            className="min-h-[44px] w-full rounded-xl border border-[#e8bfd1] bg-white py-2.5 pl-10 pr-4 text-sm text-[#0f1a3a] focus:border-[#d93b75] focus:outline-none dark:border-[#2a3478] dark:bg-[#141c4a] dark:text-[#fdeef3]"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-xl bg-[#fbdce7]/70 p-1.5 dark:bg-[#141c4a]">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === cat
                ? 'bg-[#1b2a6b] text-white shadow-sm dark:bg-[#f7a9c8] dark:text-[#0a1030]'
                : 'text-[#1b2a6b] hover:bg-white/60 dark:text-[#b5bce0] dark:hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#efd0de] bg-white p-8 text-center text-sm text-[#525c8a] dark:border-[#2a3478] dark:bg-[#141c4a] dark:text-[#b5bce0]">
          {tr('noItems', lang)}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((svc) => {
            const imgFailed = !!failedImages[svc.id];
            return (
              <article
                key={svc.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#efd0de] bg-white dark:border-[#2a3478] dark:bg-[#141c4a]"
              >
                <div>
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#fbdce7]/50 dark:bg-[#0e153b]">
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
                      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#fbdce7] to-[#e4e9fb] dark:from-[#1b2a6b] dark:to-[#0a1030]">
                        <span className="text-5xl" role="img" aria-label={svc.names[lang]}>
                          {svc.emoji}
                        </span>
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0a1030]/75 via-[#0a1030]/25 to-transparent"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute bottom-2.5 left-3.5 text-2xl drop-shadow"
                    >
                      {svc.emoji}
                    </span>
                  </div>

                  <div className="p-5 pb-2">
                    <div className="flex items-center gap-2 text-xs text-[#525c8a] dark:text-[#b5bce0]">
                      <span className="font-mono-tabular font-semibold text-[#c82d63] dark:text-[#ff7aa8]">
                        {svc.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{svc.category}</span>
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-[#0f1a3a] dark:text-[#fdeef3]">
                      {svc.emoji} {svc.names[lang]}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#354070] dark:text-[#d9dff7]">
                      {svc.summaries[lang]}
                    </p>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#525c8a] dark:text-[#b5bce0]">
                      <strong className="font-semibold text-[#1b2a6b] dark:text-[#f7a9c8]">
                        {tr('documentsLabel', lang)}:
                      </strong>{' '}
                      {svc.docs}
                    </p>
                  </div>
                </div>

                <div className="p-5 pt-3">
                  <button
                    type="button"
                    onClick={() => onAskCrm(svc.names[0])}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#f2c4d6] bg-[#fbdce7] px-3.5 py-2 text-xs font-semibold text-[#1b2a6b] transition-colors hover:bg-[#f7c8d9] dark:border-[#3a4696] dark:bg-[#232d6b] dark:text-[#f7a9c8] dark:hover:bg-[#2e3a85]"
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
