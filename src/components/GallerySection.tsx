import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Expand, Images, Share2, X } from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import { GalleryCategory, GalleryPhoto } from '../types/school';
import { hasAnyText, pickText, sharePortalItem } from '../utils/schoolHelpers';
import { FormattedText } from './FormattedText';
import { MasonryGrid } from './MasonryGrid';
import { SafeImage } from './SafeImage';

type GalleryFilter = 'All' | GalleryCategory;

interface GallerySectionProps {
  initialAlbumId?: string | null;
  onClearInitialAlbum?: () => void;
}

export const GallerySection: React.FC<GallerySectionProps> = ({
  initialAlbumId,
  onClearInitialAlbum,
}) => {
  const { data, language, strings, showToast } = useSchoolData();
  const [filter, setFilter] = useState<GalleryFilter>('All');
  const [activeAlbumId, setActiveAlbumId] = useState<string | null>(null);
  const [albumPhotoIdx, setAlbumPhotoIdx] = useState(0);

  const openAlbum = (albumId: string, coverUrl: string, photos?: string[]) => {
    const list = photos && photos.length > 0 ? photos : [coverUrl];
    const startIndex = list.indexOf(coverUrl);
    setActiveAlbumId(albumId);
    setAlbumPhotoIdx(startIndex >= 0 ? startIndex : 0);
  };

  useEffect(() => {
    if (!initialAlbumId) return;
    const match = data.gallery.find((item) => item.id === initialAlbumId);
    if (!match) return;

    setFilter('All');
    openAlbum(match.id, match.url, match.photos);
    onClearInitialAlbum?.();
  }, [initialAlbumId, data.gallery, onClearInitialAlbum]);

  const filteredAlbums = useMemo(() => {
    if (filter === 'All') return data.gallery;
    return data.gallery.filter((p) => p.category === filter);
  }, [data.gallery, filter]);

  const categories: GalleryFilter[] = ['All', 'Seminars', 'Academics', 'Sports', 'Cultural', 'Other'];

  const activeAlbum = useMemo(
    () => filteredAlbums.find((p) => p.id === activeAlbumId) ?? null,
    [filteredAlbums, activeAlbumId]
  );

  const albumPhotos = useMemo(() => {
    if (!activeAlbum) return [];
    const list =
      activeAlbum.photos && activeAlbum.photos.length > 0
        ? activeAlbum.photos.map((u) => u?.trim()).filter(Boolean)
        : [activeAlbum.url];
    const unique = Array.from(new Set(list.filter(Boolean)));
    return unique.length > 0 ? unique : [activeAlbum.url].filter(Boolean);
  }, [activeAlbum]);

  useEffect(() => {
    if (!activeAlbum || albumPhotos.length === 0) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveAlbumId(null);
      } else if (e.key === 'ArrowRight' && albumPhotos.length > 1) {
        setAlbumPhotoIdx((prev) => (prev + 1) % albumPhotos.length);
      } else if (e.key === 'ArrowLeft' && albumPhotos.length > 1) {
        setAlbumPhotoIdx((prev) => (prev - 1 + albumPhotos.length) % albumPhotos.length);
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeAlbum, albumPhotos.length]);

  const handleShareAlbum = async (album: GalleryPhoto) => {
    const captionText = pickText(album.caption, language);
    const descriptionText = hasAnyText(album.description)
      ? pickText(album.description, language)
      : '';
    const outcome = await sharePortalItem({
      tab: 'gallery',
      itemId: album.id,
      title: captionText || strings.gallery.heading,
      text: descriptionText || captionText,
      lang: language,
    });
    if (outcome === 'copied') {
      showToast(strings.common.shareCopied);
    } else if (outcome === 'failed') {
      showToast(strings.common.shareFailed, 'error');
    }
  };

  const currentPhotoSrc = albumPhotos[albumPhotoIdx] || activeAlbum?.url || '';

  return (
    <section
      id="gallery"
      className="py-14 lg:py-20 bg-[#FBF9F5] dark:bg-stone-950 min-h-[72vh]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <p className="text-xs uppercase tracking-widest font-semibold text-stone-500 dark:text-stone-400 mb-2">
            {strings.gallery.kicker}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-stone-900 dark:text-stone-50 mb-3">
            {strings.gallery.heading}
          </h2>
          <p className="text-stone-600 dark:text-stone-300 text-base leading-relaxed">
            {strings.gallery.subtitle}
          </p>
        </div>

        {/* Centered Sub-Navigation Filter Row */}
        <div className="flex justify-center mb-10">
          <div
            className="flex flex-wrap justify-center gap-2 p-1.5 rounded-xl bg-stone-200/70 dark:bg-stone-900 border border-stone-200 dark:border-stone-800"
            role="tablist"
            aria-label={strings.gallery.heading}
          >
            {categories.map((cat) => {
              const active = filter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setFilter(cat);
                    setActiveAlbumId(null);
                  }}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white dark:bg-stone-800 text-stone-950 dark:text-white shadow-sm'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                  }`}
                >
                  {strings.gallery.categories[cat]}
                </button>
              );
            })}
          </div>
        </div>

        {filteredAlbums.length === 0 ? (
          <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-10 text-center text-sm text-stone-500 dark:text-stone-400">
            {strings.gallery.emptyState}
          </div>
        ) : (
          <MasonryGrid
            items={filteredAlbums}
            getKey={(album) => album.id}
            maxColumns={3}
            gapClassName="gap-6"
            columnGapClassName="gap-6"
            estimateHeight={(album) => {
              const captionLen = pickText(album.caption, language).length;
              const descLen = hasAnyText(album.description)
                ? pickText(album.description, language).length
                : 0;
              return 340 + Math.ceil((captionLen + descLen) * 0.55);
            }}
            renderItem={(album, idx) => {
              const captionText = pickText(album.caption, language);
              const descriptionText = hasAnyText(album.description)
                ? pickText(album.description, language)
                : '';
              const uniquePhotos = Array.from(
                new Set(
                  (album.photos && album.photos.length > 0
                    ? album.photos.map((u) => u?.trim()).filter(Boolean)
                    : [album.url]
                  ).filter(Boolean)
                )
              );
              const totalCount = uniquePhotos.length > 0 ? uniquePhotos.length : 1;

              return (
                <motion.article
                  id={`share-gallery-${album.id}`}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.15) }}
                  className="group rounded-xl overflow-hidden border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 flex flex-col hover:-translate-y-0.5 transition-transform duration-200"
                >
                  <button
                    type="button"
                    onClick={() => openAlbum(album.id, album.url, album.photos)}
                    className="block w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                  >
                    <div className="relative aspect-[4/3] max-h-72 w-full overflow-hidden bg-stone-200 dark:bg-stone-800 border-b border-stone-200/70 dark:border-stone-800">
                      <SafeImage
                        src={album.url}
                        alt={captionText}
                        className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                      />
                      {totalCount > 1 && (
                        <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-stone-950/75 text-white backdrop-blur-sm border border-white/15">
                          <Images className="w-3.5 h-3.5" aria-hidden="true" />
                          <span className="font-mono-num">
                            {totalCount} {strings.gallery.photosBadge}
                          </span>
                        </span>
                      )}
                      <div className="absolute inset-0 bg-stone-950/0 group-hover:bg-stone-950/25 transition-colors flex items-center justify-center">
                        <span className="opacity-0 group-hover:opacity-100 transition-opacity p-3 rounded-full bg-white/90 text-stone-900 shadow-lg">
                          <Expand className="w-4 h-4" aria-hidden="true" />
                        </span>
                      </div>
                    </div>
                  </button>

                  <div className="p-4 sm:p-5 flex flex-col gap-3">
                    <button
                      type="button"
                      onClick={() => openAlbum(album.id, album.url, album.photos)}
                      className="text-left cursor-pointer"
                    >
                      <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-stone-400 mb-1.5">
                        <span className="font-semibold text-[var(--brand-primary)] dark:text-[var(--brand-accent)]">
                          {strings.gallery.categories[album.category] || album.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <time className="font-mono-num" dateTime={album.date}>
                          {album.date}
                        </time>
                        {totalCount > 1 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-num">
                              {totalCount} {strings.gallery.photosBadge}
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="whitespace-pre-line text-sm sm:text-base font-semibold text-stone-900 dark:text-stone-50 leading-snug break-words">
                        {captionText}
                      </h3>
                      {descriptionText && (
                        <FormattedText
                          text={descriptionText}
                          className="space-y-1.5 text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed mt-2 break-words"
                        />
                      )}
                    </button>

                    <div className="pt-2.5 border-t border-stone-100 dark:border-stone-800 flex items-center justify-end">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleShareAlbum(album);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer whitespace-nowrap"
                        aria-label={`${strings.common.share}: ${captionText}`}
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
        )}
      </div>

      {/* Full-Screen Event Album Lightbox Modal */}
      <AnimatePresence>
        {activeAlbum && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-stone-950/92 backdrop-blur-md flex flex-col justify-between p-4 sm:p-8"
            onClick={() => setActiveAlbumId(null)}
            role="dialog"
            aria-modal="true"
            aria-label={pickText(activeAlbum.caption, language)}
          >
            <div
              className="flex items-center justify-between gap-3 text-white max-w-6xl w-full mx-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-xs sm:text-sm font-mono-num text-stone-300 truncate">
                {String(albumPhotoIdx + 1).padStart(2, '0')} /{' '}
                {String(albumPhotos.length).padStart(2, '0')} ·{' '}
                {strings.gallery.categories[activeAlbum.category] || activeAlbum.category} ·{' '}
                {activeAlbum.date}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleShareAlbum(activeAlbum)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{strings.common.share}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveAlbumId(null)}
                  className="p-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  aria-label={strings.gallery.close}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div
              className="relative flex-1 flex items-center justify-center max-w-6xl w-full mx-auto my-3"
              onClick={(e) => e.stopPropagation()}
            >
              {albumPhotos.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setAlbumPhotoIdx(
                      (albumPhotoIdx - 1 + albumPhotos.length) % albumPhotos.length
                    )
                  }
                  className="absolute left-2 sm:left-4 z-10 p-3 rounded-full bg-stone-900/75 hover:bg-stone-900 text-white border border-white/20 transition-colors cursor-pointer"
                  aria-label={strings.gallery.previous}
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              <motion.div
                key={`${activeAlbum.id}-${albumPhotoIdx}`}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2 }}
                className="max-h-[64vh] w-full flex items-center justify-center"
              >
                <SafeImage
                  src={currentPhotoSrc}
                  alt={pickText(activeAlbum.caption, language)}
                  className="max-h-[64vh] max-w-full w-auto object-contain rounded-xl shadow-2xl"
                />
              </motion.div>

              {albumPhotos.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setAlbumPhotoIdx((albumPhotoIdx + 1) % albumPhotos.length)
                  }
                  className="absolute right-2 sm:right-4 z-10 p-3 rounded-full bg-stone-900/75 hover:bg-stone-900 text-white border border-white/20 transition-colors cursor-pointer"
                  aria-label={strings.gallery.next}
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>

            <div
              className="max-w-4xl w-full mx-auto text-center text-white space-y-2.5"
              onClick={(e) => e.stopPropagation()}
            >
              <FormattedText
                text={pickText(activeAlbum.caption, language)}
                className="space-y-1.5 text-sm sm:text-base font-semibold text-white leading-snug break-words"
              />

              {hasAnyText(activeAlbum.description) && (
                <FormattedText
                  text={pickText(activeAlbum.description, language)}
                  className="space-y-1.5 text-xs sm:text-sm text-stone-300 leading-relaxed max-h-24 sm:max-h-32 overflow-y-auto px-2 break-words"
                />
              )}

              {albumPhotos.length > 1 && (
                <div className="flex items-center justify-center gap-2 overflow-x-auto py-1">
                  {albumPhotos.map((src, idx) => {
                    const active = idx === albumPhotoIdx;
                    return (
                      <button
                        key={`${src.slice(0, 24)}-${idx}`}
                        type="button"
                        onClick={() => setAlbumPhotoIdx(idx)}
                        aria-label={`Photo ${idx + 1} of ${albumPhotos.length}`}
                        className={`w-16 h-11 rounded-md overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                          active
                            ? 'border-[var(--brand-accent)] scale-105 opacity-100'
                            : 'border-white/20 opacity-55 hover:opacity-90'
                        }`}
                      >
                        <SafeImage
                          src={src}
                          alt={`${pickText(activeAlbum.caption, language)} (${idx + 1})`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

