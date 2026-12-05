import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Loader2 } from 'lucide-react';
import { AcademicsSection } from './components/AcademicsSection';
import { AchievementsSection } from './components/AchievementsSection';
import { AdminPortal } from './components/admin/AdminPortal';
import { CommandSearchModal } from './components/CommandSearchModal';
import { ContactSection } from './components/ContactSection';
import { ExamResultsSection } from './components/ExamResultsSection';
import { Footer } from './components/Footer';
import { FormerPrincipalsSection } from './components/FormerPrincipalsSection';
import { GallerySection } from './components/GallerySection';
import { Header } from './components/Header';
import { HeritageSection } from './components/HeritageSection';
import { HeroSection } from './components/HeroSection';
import { HomeGallerySection } from './components/HomeGallerySection';
import { MottoSpotlight } from './components/MottoSpotlight';
import { NoticesSection } from './components/NoticesSection';
import { PrincipalDesk } from './components/PrincipalDesk';
import { SmartSystemsSection } from './components/SmartSystemsSection';
import { SplashScreen } from './components/SplashScreen';
import { StaffSection } from './components/StaffSection';
import { StatsBar } from './components/StatsBar';
import { ToastContainer } from './components/ToastContainer';
import { SchoolDataProvider, useSchoolData } from './context/SchoolDataContext';
import { NoticeItem, PublicTab } from './types/school';

const VALID_PUBLIC_TABS: PublicTab[] = [
  'home',
  'heritage',
  'academics',
  'staff',
  'formerPrincipals',
  'examResults',
  'notices',
  'achievements',
  'gallery',
  'contact',
];

function parseDeepLinkFromLocation(): { tab: PublicTab; itemId: string | null } {
  const params = new URLSearchParams(window.location.search);
  const rawTab = params.get('tab');
  const rawItem = params.get('item');
  const validTab = VALID_PUBLIC_TABS.includes(rawTab as PublicTab)
    ? (rawTab as PublicTab)
    : 'home';
  return {
    tab: validTab,
    itemId: rawItem && rawItem.trim() ? rawItem.trim() : null,
  };
}

function AppShell() {
  const { data, isLoading, language, setLanguage } = useSchoolData();
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => {
    return window.location.pathname.replace(/\/+$/, '') === '/admin';
  });
  const [activeTab, setActiveTab] = useState<PublicTab>(() => {
    return parseDeepLinkFromLocation().tab;
  });
  const [deepLinkItemId, setDeepLinkItemId] = useState<string | null>(() => {
    return parseDeepLinkFromLocation().itemId;
  });
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedNotice, setSelectedNotice] = useState<NoticeItem | null>(null);
  const [splashDone, setSplashDone] = useState<boolean>(() => {
    return window.location.pathname.replace(/\/+$/, '') === '/admin';
  });

  const handleSplashComplete = useCallback(() => {
    setSplashDone(true);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const nextAdmin = window.location.pathname.replace(/\/+$/, '') === '/admin';
      setIsAdminRoute(nextAdmin);
      if (!nextAdmin) {
        const parsed = parseDeepLinkFromLocation();
        setActiveTab(parsed.tab);
        setDeepLinkItemId(parsed.itemId);
        const urlLang = new URLSearchParams(window.location.search).get('lang')?.toLowerCase();
        if (urlLang === 'ta' || urlLang === 'en') {
          setLanguage(urlLang);
        }
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [setLanguage]);

  // Automatically open deep-linked Notice once data has finished loading
  useEffect(() => {
    if (isLoading || isAdminRoute || activeTab !== 'notices' || !deepLinkItemId) return;
    const match = data.notices.find((n) => n.id === deepLinkItemId);
    if (match) {
      setSelectedNotice(match);
    }
    setDeepLinkItemId(null);
    if (window.location.search) {
      window.history.replaceState({}, '', '/');
    }
  }, [isLoading, isAdminRoute, activeTab, deepLinkItemId, data.notices]);

  // Clean query parameters when deep-linked into Exam Results, Achievements, or Gallery
  const clearDeepLink = useCallback(() => {
    setDeepLinkItemId(null);
    if (window.location.search) {
      window.history.replaceState({}, '', '/');
    }
  }, []);

  // Global Ctrl+K shortcut for quick academic search on public view
  useEffect(() => {
    if (isAdminRoute) return;
    const handleKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isAdminRoute]);

  const handleSelectTab = useCallback((tab: PublicTab) => {
    setActiveTab(tab);
    setDeepLinkItemId(null);
    if (window.location.search) {
      window.history.replaceState({}, '', '/');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateToAdmin = useCallback(() => {
    if (window.location.pathname !== '/admin') {
      window.history.pushState({}, '', '/admin');
    }
    setIsAdminRoute(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const navigateToPublic = useCallback(() => {
    if (window.location.pathname !== '/' || window.location.search) {
      window.history.pushState({}, '', '/');
    }
    setIsAdminRoute(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  if (isAdminRoute && isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FBF9F5] dark:bg-stone-950 text-stone-900 dark:text-stone-100 px-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <Loader2
            className="w-8 h-8 animate-spin text-[var(--brand-primary)] dark:text-[var(--brand-accent)]"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-stone-600 dark:text-stone-300">
            {language === 'ta' ? 'தகவல்கள் ஏற்றப்படுகின்றன...' : 'Loading Admin Portal...'}
          </p>
        </div>
      </div>
    );
  }

  const showSplash = !isAdminRoute && !splashDone;

  return (
    <>
      {!showSplash && (
        <motion.div
          key="portal-main"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          {isAdminRoute ? (
            <AdminPortal onBackToSite={navigateToPublic} />
          ) : (
            <div className="min-h-screen flex flex-col bg-[#FBF9F5] dark:bg-stone-950 text-stone-900 dark:text-stone-100">
          <Header
            activeTab={activeTab}
            onSelectTab={handleSelectTab}
            onOpenSearch={() => setIsSearchOpen(true)}
            onSelectBulletinNotice={(notice) => {
              setActiveTab('notices');
              setSelectedNotice(notice);
              setDeepLinkItemId(null);
              if (window.location.search) {
                window.history.replaceState({}, '', '/');
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />

          <main className="flex-1">
            <AnimatePresence mode="wait">
              {activeTab === 'home' && (
                <motion.div
                  key="tab-home"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                >
                  <HeroSection onSelectTab={handleSelectTab} />
                  <StatsBar />
                  <MottoSpotlight />
                  <PrincipalDesk />
                  <HomeGallerySection />
                  <SmartSystemsSection />
                </motion.div>
              )}

              {activeTab === 'heritage' && (
                <motion.div
                  key="tab-heritage"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                >
                  <HeritageSection />
                </motion.div>
              )}

              {activeTab === 'academics' && (
                <motion.div
                  key="tab-academics"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                >
                  <AcademicsSection />
                </motion.div>
              )}

              {activeTab === 'staff' && (
                <motion.div
                  key="tab-staff"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                >
                  <StaffSection />
                </motion.div>
              )}

              {activeTab === 'formerPrincipals' && (
                <motion.div
                  key="tab-former-principals"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                >
                  <FormerPrincipalsSection />
                </motion.div>
              )}

              {activeTab === 'examResults' && (
                <motion.div
                  key="tab-exam-results"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                >
                  <ExamResultsSection
                    highlightedItemId={deepLinkItemId}
                    onClearHighlight={clearDeepLink}
                  />
                </motion.div>
              )}

              {activeTab === 'notices' && (
                <motion.div
                  key="tab-notices"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                >
                  <NoticesSection
                    selectedNotice={selectedNotice}
                    onSelectNotice={setSelectedNotice}
                  />
                </motion.div>
              )}

              {activeTab === 'achievements' && (
                <motion.div
                  key="tab-achievements"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                >
                  <AchievementsSection
                    highlightedItemId={deepLinkItemId}
                    onClearHighlight={clearDeepLink}
                  />
                </motion.div>
              )}

              {activeTab === 'gallery' && (
                <motion.div
                  key="tab-gallery"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                >
                  <GallerySection
                    initialAlbumId={deepLinkItemId}
                    onClearInitialAlbum={clearDeepLink}
                  />
                </motion.div>
              )}

              {activeTab === 'contact' && (
                <motion.div
                  key="tab-contact"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                >
                  <ContactSection />
                </motion.div>
              )}
            </AnimatePresence>
          </main>

          <Footer onSelectTab={handleSelectTab} onOpenAdmin={navigateToAdmin} />

          <CommandSearchModal
            isOpen={isSearchOpen}
            onClose={() => setIsSearchOpen(false)}
            onSelectTab={handleSelectTab}
            onSelectNotice={(notice) => {
              setSelectedNotice(notice);
            }}
          />
            </div>
          )}
        </motion.div>
      )}

      <AnimatePresence>
        {showSplash && (
          <SplashScreen
            key="portal-splash"
            isDataReady={!isLoading}
            onComplete={handleSplashComplete}
          />
        )}
      </AnimatePresence>

      <ToastContainer />
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SchoolDataProvider>
        <AppShell />
      </SchoolDataProvider>
    </MotionConfig>
  );
}
