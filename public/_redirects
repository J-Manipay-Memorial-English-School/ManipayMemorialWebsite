import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { DEFAULT_SCHOOL_DATA } from '../data/defaultSchoolData';
import { useSchoolData } from '../context/SchoolDataContext';
import { pickText, resolveFreshAssetUrl } from '../utils/schoolHelpers';
import { SchoolCrest } from './SchoolCrest';

interface SplashScreenProps {
  isDataReady: boolean;
  onComplete: () => void;
}

const TARGET_TOTAL_SPLASH_MS = 1800;
const MIN_REVEAL_MS = 1500;

export const SplashScreen: React.FC<SplashScreenProps> = ({ isDataReady, onComplete }) => {
  const { data, language } = useSchoolData();
  const mountTimeRef = useRef<number>(Date.now());
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const completedRef = useRef(false);
  const skipRequestedRef = useRef(false);

  const [sessionToken] = useState<string>(() => String(Date.now()));
  const [revealDurationSec, setRevealDurationSec] = useState<number>(1.65);
  const [bannerLoadFailed, setBannerLoadFailed] = useState(false);
  const [triedDefaultBanner, setTriedDefaultBanner] = useState(false);

  const cacheVersion = data.updatedAt || sessionToken;

  const triggerComplete = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onCompleteRef.current();
  }, []);

  const primaryBannerSrc = useMemo(() => {
    const uploadedBanner = data.hero?.bannerUrl?.trim() || '';
    const candidate = uploadedBanner || DEFAULT_SCHOOL_DATA.hero.bannerUrl;
    return resolveFreshAssetUrl(candidate, cacheVersion);
  }, [data.hero?.bannerUrl, cacheVersion]);

  const fallbackBannerSrc = useMemo(
    () => resolveFreshAssetUrl(DEFAULT_SCHOOL_DATA.hero.bannerUrl, sessionToken),
    [sessionToken]
  );

  const activeBannerSrc = triedDefaultBanner ? fallbackBannerSrc : primaryBannerSrc;

  useEffect(() => {
    setBannerLoadFailed(false);
    setTriedDefaultBanner(false);
  }, [primaryBannerSrc]);

  const logoSrc = useMemo(() => {
    const uploadedLogo = data.schoolLogoUrl?.trim() || '';
    const candidate = uploadedLogo || DEFAULT_SCHOOL_DATA.schoolLogoUrl;
    return resolveFreshAssetUrl(candidate, cacheVersion);
  }, [data.schoolLogoUrl, cacheVersion]);

  useEffect(() => {
    if (!isDataReady) return;
    if (skipRequestedRef.current) {
      triggerComplete();
      return;
    }

    const elapsed = Date.now() - mountTimeRef.current;
    const remainingMs = Math.max(MIN_REVEAL_MS, TARGET_TOTAL_SPLASH_MS - elapsed);
    setRevealDurationSec(Math.max(1.35, Number(((remainingMs - 100) / 1000).toFixed(2))));

    const timer = window.setTimeout(() => {
      triggerComplete();
    }, remainingMs);

    return () => window.clearTimeout(timer);
  }, [isDataReady, triggerComplete]);

  const handleDismiss = useCallback(() => {
    if (isDataReady) {
      triggerComplete();
    } else {
      skipRequestedRef.current = true;
    }
  }, [isDataReady, triggerComplete]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleDismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDismiss]);

  const schoolName = pickText(data.schoolName, language);
  const schoolMotto = pickText(data.heritage?.motto, language);
  const heroEyebrow = pickText(data.hero?.eyebrow, language);

  const handleBannerError = () => {
    if (!triedDefaultBanner && primaryBannerSrc !== fallbackBannerSrc) {
      setTriedDefaultBanner(true);
    } else {
      setBannerLoadFailed(true);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.01 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      onClick={handleDismiss}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#FBF9F5] dark:bg-stone-950 px-4 py-6 sm:p-8 overflow-y-auto cursor-pointer select-none"
      role="status"
      aria-live="polite"
      aria-label={
        isDataReady
          ? schoolName
          : language === 'ta'
            ? 'பாடசாலை இணையத்தளம் ஏற்றப்படுகிறது'
            : 'Loading school portal'
      }
    >
      {/* Subtle Ambient Backdrop derived from latest Hero Banner once loaded */}
      {isDataReady && !bannerLoadFailed && activeBannerSrc && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="fixed inset-0 pointer-events-none overflow-hidden"
          aria-hidden="true"
        >
          <img
            src={activeBannerSrc}
            alt=""
            referrerPolicy="no-referrer"
            loading="eager"
            decoding="async"
            className="w-full h-full object-cover scale-110 blur-3xl opacity-[0.14] dark:opacity-[0.2]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#FBF9F5]/80 via-[#FBF9F5]/65 to-[#FBF9F5]/90 dark:from-stone-950/80 dark:via-stone-950/65 dark:to-stone-950/92" />
        </motion.div>
      )}

      {!isDataReady ? (
        /* Brief initial fetch skeleton — never displays stale/hardcoded logo or banner */
        <div className="relative z-10 w-full max-w-3xl rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-2xl overflow-hidden my-auto">
          <div className="w-full h-48 sm:h-64 md:h-72 bg-stone-200/70 dark:bg-stone-800/70 animate-pulse" />
          <div className="-mt-12 sm:-mt-14 flex justify-center">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-stone-100 dark:bg-stone-800 ring-4 ring-white dark:ring-stone-900 shadow-lg animate-pulse" />
          </div>
          <div className="px-6 sm:px-10 pt-5 pb-9 sm:pb-11 flex flex-col items-center gap-3">
            <div className="h-3.5 w-48 rounded bg-stone-200/70 dark:bg-stone-800 animate-pulse" />
            <div className="h-8 w-3/4 max-w-md rounded bg-stone-200 dark:bg-stone-800 animate-pulse" />
            <div className="h-0.5 w-16 rounded-full bg-stone-200 dark:bg-stone-700 my-1" />
            <div className="h-6 w-2/3 max-w-sm rounded bg-stone-200/80 dark:bg-stone-800/80 animate-pulse" />
          </div>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.988 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 w-full max-w-3xl rounded-2xl border border-stone-200/90 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-2xl overflow-hidden my-auto"
        >
          {/* 1. Hero Banner Visual */}
          <div className="relative w-full h-48 sm:h-64 md:h-72 overflow-hidden bg-stone-900">
            {!bannerLoadFailed && activeBannerSrc ? (
              <motion.div
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                  opacity: { duration: 0.45, ease: 'easeOut' },
                  scale: { duration: revealDurationSec, ease: [0.16, 1, 0.3, 1] },
                }}
                className="w-full h-full"
              >
                <img
                  src={activeBannerSrc}
                  alt={schoolName}
                  referrerPolicy="no-referrer"
                  loading="eager"
                  decoding="async"
                  onError={handleBannerError}
                  className="w-full h-full object-cover object-center"
                />
              </motion.div>
            ) : (
              <div
                className="w-full h-full"
                style={{
                  background:
                    'linear-gradient(135deg, var(--brand-primary) 0%, #1c1917 65%, #0c0a09 100%)',
                }}
                aria-hidden="true"
              />
            )}

            <div
              className="absolute inset-0 bg-gradient-to-t from-stone-950/75 via-stone-950/20 to-transparent pointer-events-none"
              aria-hidden="true"
            />
          </div>

          {/* 2. School Logo / Crest Medallion */}
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 -mt-12 sm:-mt-14 flex justify-center px-4"
          >
            <SchoolCrest
              srcOverride={logoSrc}
              className="w-24 h-24 sm:w-28 sm:h-28 shadow-xl ring-4 ring-white dark:ring-stone-900"
            />
          </motion.div>

          {/* 3. School Name & School Motto */}
          <div className="px-6 sm:px-10 pt-5 pb-7 sm:pb-9 text-center">
            {heroEyebrow && (
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="text-[11px] sm:text-xs font-medium tracking-wider uppercase text-stone-500 dark:text-stone-400 mb-2 break-words"
              >
                {heroEyebrow}
              </motion.p>
            )}

            <motion.h1
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-2xl sm:text-3xl md:text-4xl font-semibold text-stone-900 dark:text-stone-50 leading-snug tracking-tight break-words"
            >
              {schoolName}
            </motion.h1>

            {schoolMotto && (
              <>
                <motion.div
                  initial={{ opacity: 0, scaleX: 0 }}
                  animate={{ opacity: 1, scaleX: 1 }}
                  transition={{ duration: 0.36, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="w-20 h-[2px] mx-auto my-4 rounded-full origin-center"
                  style={{ backgroundColor: 'var(--brand-accent)' }}
                  aria-hidden="true"
                />

                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.42, delay: 0.62, ease: [0.16, 1, 0.3, 1] }}
                  className="font-display text-lg sm:text-xl md:text-2xl font-medium italic leading-relaxed break-words"
                  style={{ color: 'var(--brand-primary)' }}
                >
                  <span className="dark:text-[var(--brand-accent)]">“{schoolMotto}”</span>
                </motion.p>
              </>
            )}

            <p className="mt-5 text-[11px] text-stone-400 dark:text-stone-500 tracking-wide">
              {language === 'ta'
                ? 'தொடர எங்கும் தட்டவும்'
                : 'Click or tap anywhere to continue'}
            </p>
          </div>

          {/* 4. Smooth fast progress bar */}
          <div
            className="h-1 w-full bg-stone-100 dark:bg-stone-800/80 overflow-hidden"
            aria-hidden="true"
          >
            <motion.div
              className="h-full w-full origin-left"
              style={{
                background: 'linear-gradient(90deg, var(--brand-primary), var(--brand-accent))',
              }}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: revealDurationSec, ease: 'linear' }}
            />
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};
