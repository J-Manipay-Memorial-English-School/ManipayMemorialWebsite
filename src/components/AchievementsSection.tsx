import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Award, BookOpen, Medal, Share2, Trophy } from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import { AchievementCategory, AchievementItem } from '../types/school';
import { pickText, sharePortalItem } from '../utils/schoolHelpers';
import { FormattedText } from './FormattedText';
import { MasonryGrid } from './MasonryGrid';
import { SafeImage } from './SafeImage';

type AchievementFilter = 'All' | AchievementCategory;

interface AchievementsSectionProps {
  highlightedItemId?: string | null;
  onClearHighlight?: () => void;
}

export const AchievementsSection: React.FC<AchievementsSectionProps> = ({
  highlightedItemId,
  onClearHighlight,
}) => {
  const { data, language, strings, showToast } = useSchoolData();
  const [filter, setFilter] = useState<AchievementFilter>('All');
  const [activeHighlightId, setActiveHighlightId] = useState<string | null>(null);

  useEffect(() => {
    if (!highlightedItemId) return;
    const exists = data.achievements.some((item) => item.id === highlightedItemId);
    if (!exists) return;

    setFilter('All');
    setActiveHighlightId(highlightedItemId);

    const scrollTimer = window.setTimeout(() => {
      const el = document.getElementById(`share-achievements-${highlightedItemId}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);

    const clearTimer = window.setTimeout(() => {
      setActiveHighlightId(null);
      onClearHighlight?.();
    }, 3600);

    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(clearTimer);
    };
  }, [highlightedItemId, data.achievements, onClearHighlight]);

  const filtered = useMemo(() => {
    if (filter === 'All') return data.achievements;
    return data.achievements.filter((a) => a.category === filter);
  }, [data.achievements, filter]);

  const categories: AchievementFilter[] = ['All', 'Academic', 'Sports', 'Co-Curricular'];

  const getIcon = (cat: AchievementCategory) => {
    if (cat === 'Sports') return Trophy;
    if (cat === 'Co-Curricular') return Award;
    return BookOpen;
  };

  const handleShareAchievement = async (item: AchievementItem) => {
    const titleText = pickText(item.title, language);
    const descText = pickText(item.description, language);
    const outcome = await sharePortalItem({
      tab: 'achievements',
      itemId: item.id,
      title: titleText,
      text: descText || titleText,
      lang: language,
    });
    if (outcome === 'copied') {
      showToast(strings.common.shareCopied);
    } else if (outcome === 'failed') {
      showToast(strings.common.shareFailed, 'error');
    }
  };

  return (
    <section id="achievements" className="py-14 lg:py-20 bg-[#FBF9F5] dark:bg-stone-950 min-h-[72vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <p className="text-xs uppercase tracking-widest font-semibold text-stone-500 dark:text-stone-400 mb-2">
            {strings.achievements.kicker}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-stone-900 dark:text-stone-50 mb-3">
            {strings.achievements.heading}
          </h2>
          <p className="text-stone-600 dark:text-stone-300 text-base leading-relaxed">
            {strings.achievements.subtitle}
          </p>
        </div>

        {/* Centered Sub-Navigation Filter Row */}
        <div className="flex justify-center mb-10">
          <div
            className="flex flex-wrap justify-center gap-2 p-1.5 rounded-xl bg-stone-200/70 dark:bg-stone-900 border border-stone-200 dark:border-stone-800"
            role="tablist"
            aria-label={strings.achievements.heading}
          >
            {categories.map((cat) => {
              const active = filter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(cat)}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-150 active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white dark:bg-stone-800 text-stone-950 dark:text-white shadow-sm'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                  }`}
                >
                  {strings.achievements.categories[cat]}
                </button>
              );
            })}
          </div>
        </div>

        <MasonryGrid
          items={filtered}
          getKey={(item) => item.id}
          maxColumns={2}
          gapClassName="gap-6"
          columnGapClassName="gap-6"
          estimateHeight={(item) => {
            const titleLen = pickText(item.title, language).length;
            const descLen = pickText(item.description, language).length;
            const recLen = pickText(item.recipient, language).length;
            return (
              (item.photoUrl ? 220 : 0) +
              160 +
              Math.ceil((titleLen + descLen + recLen) * 0.45)
            );
          }}
          renderItem={(item, idx) => {
            const Icon = getIcon(item.category);
            const titleText = pickText(item.title, language);
            const distinctionText = pickText(item.distinction, language);
            const descriptionText = pickText(item.description, language);
            const recipientText = pickText(item.recipient, language);

            return (
              <motion.article
                id={`share-achievements-${item.id}`}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-30px' }}
                transition={{ duration: 0.22, delay: Math.min(idx * 0.025, 0.14) }}
                className={`rounded-xl border bg-white dark:bg-stone-900 overflow-hidden flex flex-col transition-shadow ${
                  activeHighlightId === item.id
                    ? 'border-[var(--brand-primary)] dark:border-[var(--brand-accent)] ring-2 ring-[var(--brand-primary)]/40 dark:ring-[var(--brand-accent)]/40'
                    : 'border-stone-200 dark:border-stone-800'
                }`}
              >
                {item.photoUrl && (
                  <div className="aspect-[16/9] w-full bg-stone-100 dark:bg-stone-800 overflow-hidden border-b border-stone-200 dark:border-stone-800">
                    <SafeImage
                      src={item.photoUrl}
                      alt={titleText}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="p-5 sm:p-7 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className="text-xs text-stone-500 dark:text-stone-400 flex flex-wrap items-center gap-2 min-w-0">
                        <span className="font-semibold text-[var(--brand-primary)] dark:text-[var(--brand-accent)]">
                          {strings.achievements.categories[item.category]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">{item.year}</span>
                        {distinctionText && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="break-words">{distinctionText}</span>
                          </>
                        )}
                      </div>
                      <div
                        className="p-2 rounded-lg text-[var(--brand-primary)] dark:text-[var(--brand-accent)] shrink-0"
                        style={{ backgroundColor: 'var(--brand-primary-soft)' }}
                      >
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </div>
                    </div>

                    <h3 className="font-display text-lg sm:text-xl font-semibold text-stone-900 dark:text-stone-50 mb-2 break-words">
                      {titleText}
                    </h3>

                    <FormattedText
                      text={descriptionText}
                      className="space-y-2.5 text-sm text-stone-600 dark:text-stone-300 leading-relaxed mb-5 break-words"
                    />
                  </div>

                  <div className="pt-4 border-t border-stone-100 dark:border-stone-800 flex flex-wrap items-center justify-between gap-3">
                    {recipientText ? (
                      <div className="flex items-center gap-2 text-xs font-medium text-stone-700 dark:text-stone-200 min-w-0 flex-1">
                        <Medal className="w-4 h-4 text-[var(--brand-accent)] shrink-0" aria-hidden="true" />
                        <span className="break-words">{recipientText}</span>
                      </div>
                    ) : (
                      <span />
                    )}

                    <button
                      type="button"
                      onClick={() => void handleShareAchievement(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 ml-auto"
                      aria-label={`${strings.common.share}: ${titleText}`}
                    >
                      <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{strings.common.share}</span>
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          }}
        />
      </div>
    </section>
  );
};

