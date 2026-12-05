import React, { useCallback, useEffect, useState } from 'react';
import { ExternalLink, RefreshCw } from 'lucide-react';
import type { InitiativeItem, LanguageCode } from '../data/puneSeed';
import type { TranslationPack } from '../translations';

export function InitiativesView({
  t,
  language,
}: {
  t: TranslationPack;
  language: LanguageCode;
}) {
  const [items, setItems] = useState<InitiativeItem[]>([]);
  const [disclaimer, setDisclaimer] = useState('');
  const [loading, setLoading] = useState(true);
  const [cooldownNote, setCooldownNote] = useState(false);

  const loadInitiatives = useCallback(
    async (force = false) => {
      setLoading(true);
      setCooldownNote(false);
      try {
        const resp = await fetch(
          `/api/initiatives?lang=${language}${force ? '&force=true' : ''}`
        );
        if (resp.ok) {
          const data = (await resp.json()) as {
            items: InitiativeItem[];
            disclaimer: string;
            cooldownActive?: boolean;
          };
          setItems(data.items || []);
          setDisclaimer(data.disclaimer || '');
          if (data.cooldownActive) setCooldownNote(true);
        }
      } finally {
        setLoading(false);
      }
    },
    [language]
  );

  useEffect(() => {
    void loadInitiatives(false);
  }, [loadInitiatives]);

  return (
    <div className="space-y-4">
      <section className="glass-panel rounded-3xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-editorial text-2xl font-bold">
              {t.initiativesTitle}
            </h1>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              {t.initiativesSub}
            </p>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => void loadInitiatives(true)}
            className="min-h-[44px] px-4 rounded-xl bg-[#1f7a4f] hover:bg-[#23895a] disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-2 shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{t.refreshBtn}</span>
          </button>
        </div>

        {cooldownNote && (
          <p className="text-xs text-amber-800 dark:text-amber-300">
            {t.cooldownMsg}
          </p>
        )}

        {disclaimer && (
          <p className="text-xs text-[var(--text-secondary)] border-t border-[var(--border-hairline)] pt-2.5">
            {disclaimer}
          </p>
        )}
      </section>

      {loading && items.length === 0 ? (
        <div className="glass-panel rounded-3xl p-8 text-center text-sm text-[var(--text-secondary)]">
          Loading Pune & Maharashtra initiatives...
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {items.map((item, idx) => (
            <article
              key={idx}
              className="glass-panel rounded-3xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-[#1f7a4f] dark:text-[#34b378]">
                  {item.run_by}
                </div>
                <h2 className="font-editorial text-lg font-bold leading-snug text-balance">
                  {item.title}
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  {item.summary}
                </p>

                <div className="pt-2.5 border-t border-[var(--border-hairline)] space-y-1">
                  <div className="text-[11px] font-bold text-[var(--text-secondary)]">
                    {t.whatYouCanDo}
                  </div>
                  <p className="text-xs leading-relaxed">
                    {item.what_you_can_do}
                  </p>
                </div>
              </div>

              <a
                href={item.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[42px] px-4 rounded-xl bg-white/70 dark:bg-emerald-950/50 border border-[var(--border-hairline)] hover:border-[#1f7a4f]/60 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <span>{t.officialSource}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
