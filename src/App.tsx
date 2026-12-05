import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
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
import {
  getPathForTab,
  getRouteSeoMeta,
  isAdminPathname,
  resolveTabFromLocation,
} from './utils/routes';

function RouteAnimatedPage({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.16 }}
    >
      {children}
    </motion.div>
  );
}

function AppShell() {
  const { data, isLoading, language, setLanguage } = useSchoolData();
  const location = useLocation();
  const navigate = useNavigate();

  const isAdminRoute = isAdminPathname(location.pathname);

  const routeInfo = useMemo(
    () => resolveTabFromLocation(location.pathname, location.search),
    [location.pathname, location.search]
  );

  const activeTab: PublicTab = routeInfo.tab;

  const [deepLinkItemId, setDeepLinkItemId] = useState<string | null>(() => {
    return routeInfo.itemId;
  });
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedNotice, setSelectedNotice] = useState<NoticeItem | null>(null);
  const [splashDone, setSplashDone] = useState<boolean>(() => {
    return isAdminPathname(window.location.pathname);
  });

  const handleSplashComplete = useCallback(() => {
    setSplashDone(true);
  }, []);

  // Sync URL query params (?lang=, ?item=, legacy ?tab=) cleanly with router state
  useEffect(() => {
    if (isAdminRoute) return;

    const params = new URLSearchParams(location.search);
    const urlLang = params.get('lang')?.toLowerCase();
    if (urlLang === 'ta' || urlLang === 'en') {
      setLanguage(urlLang);
    }

    if (routeInfo.itemId) {
      setDeepLinkItemId(routeInfo.itemId);
    }

    // Redirect legacy /?tab=... deep-links to clean URL paths while preserving item & lang params
    if (routeInfo.hasLegacyTabQuery) {
      const targetPath = getPathForTab(routeInfo.tab);
      const nextParams = new URLSearchParams(location.search);
      nextParams.delete('tab');
      const searchStr = nextParams.toString();
      navigate(`${targetPath}${searchStr ? `?${searchStr}` : ''}`, { replace: true });
    }
  }, [
    isAdminRoute,
    location.search,
    routeInfo.hasLegacyTabQuery,
    routeInfo.tab,
    routeInfo.itemId,
    navigate,
    setLanguage,
  ]);

  // Sync dynamic document.title, meta description, canonical link & OG metadata per route & language
  useEffect(() => {
    if (isLoading) return;
    const seo = getRouteSeoMeta({
      isAdminRoute,
      tab: activeTab,
      data,
      language,
    });

    const upsertMeta = (
      selector: string,
      attrName: 'name' | 'property',
      attrVal: string,
      content: string
    ) => {
      if (!content) return;
      let tag = document.querySelector<HTMLMetaElement>(selector);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attrName, attrVal);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    if (seo.title) {
      document.title = seo.title;
      upsertMeta('meta[property="og:title"]', 'property', 'og:title', seo.title);
      upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', seo.title);
    }
    if (seo.description) {
      upsertMeta('meta[name="description"]', 'name', 'description', seo.description);
      upsertMeta(
        'meta[property="og:description"]',
        'property',
        'og:description',
        seo.description
      );
      upsertMeta(
        'meta[name="twitter:description"]',
        'name',
        'twitter:description',
        seo.description
      );
    }

    const canonicalHref = `${window.location.origin}${
      isAdminRoute ? '/admin' : getPathForTab(activeTab)
    }`;
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalHref);

    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = canonicalHref;
  }, [isLoading, isAdminRoute, activeTab, data, language]);

  // Automatically open deep-linked Notice once data has finished loading
  useEffect(() => {
    if (isLoading || isAdminRoute || activeTab !== 'notices' || !deepLinkItemId) return;
    const match = data.notices.find((n) => n.id === deepLinkItemId);
    if (match) {
      setSelectedNotice(match);
    }
    setDeepLinkItemId(null);
    if (location.search) {
      navigate(location.pathname, { replace: true });
    }
  }, [
    isLoading,
    isAdminRoute,
    activeTab,
    deepLinkItemId,
    data.notices,
    location.pathname,
    location.search,
    navigate,
  ]);

  // Clean query parameters after deep-linking into Exam Results, Honours, or Gallery
  const clearDeepLink = useCallback(() => {
    setDeepLinkItemId(null);
    if (location.search) {
      navigate(location.pathname, { replace: true });
    }
  }, [location.pathname, location.search, navigate]);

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

  const handleSelectTab = useCallback(
    (tab: PublicTab) => {
      const targetPath = getPathForTab(tab);
      setDeepLinkItemId(null);
      if (location.pathname !== targetPath || location.search) {
        navigate(targetPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [location.pathname, location.search, navigate]
  );

  const navigateToAdmin = useCallback(() => {
    if (!isAdminPathname(location.pathname)) {
      navigate('/admin');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname, navigate]);

  const navigateToPublic = useCallback(() => {
    navigate('/');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [navigate]);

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
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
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
                  setSelectedNotice(notice);
                  setDeepLinkItemId(null);
                  navigate(getPathForTab('notices'));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />

              <main className="flex-1">
                <AnimatePresence mode="wait">
                  <Routes location={location} key={location.pathname}>
                    <Route
                      path="/"
                      element={
                        <RouteAnimatedPage>
                          <HeroSection onSelectTab={handleSelectTab} />
                          <StatsBar />
                          <MottoSpotlight />
                          <PrincipalDesk />
                          <HomeGallerySection />
                          <SmartSystemsSection />
                        </RouteAnimatedPage>
                      }
                    />
                    <Route
                      path="/heritage"
                      element={
                        <RouteAnimatedPage>
                          <HeritageSection />
                        </RouteAnimatedPage>
                      }
                    />
                    <Route
                      path="/academics"
                      element={
                        <RouteAnimatedPage>
                          <AcademicsSection />
                        </RouteAnimatedPage>
                      }
                    />
                    <Route
                      path="/staff"
                      element={
                        <RouteAnimatedPage>
                          <StaffSection />
                        </RouteAnimatedPage>
                      }
                    />
                    <Route
                      path="/former-principals"
                      element={
                        <RouteAnimatedPage>
                          <FormerPrincipalsSection />
                        </RouteAnimatedPage>
                      }
                    />
                    <Route
                      path="/exam-results"
                      element={
                        <RouteAnimatedPage>
                          <ExamResultsSection
                            highlightedItemId={deepLinkItemId}
                            onClearHighlight={clearDeepLink}
                          />
                        </RouteAnimatedPage>
                      }
                    />
                    <Route
                      path="/notices"
                      element={
                        <RouteAnimatedPage>
                          <NoticesSection
                            selectedNotice={selectedNotice}
                            onSelectNotice={setSelectedNotice}
                          />
                        </RouteAnimatedPage>
                      }
                    />
                    <Route
                      path="/honours"
                      element={
                        <RouteAnimatedPage>
                          <AchievementsSection
                            highlightedItemId={deepLinkItemId}
                            onClearHighlight={clearDeepLink}
                          />
                        </RouteAnimatedPage>
                      }
                    />
                    <Route
                      path="/achievements"
                      element={
                        <RouteAnimatedPage>
                          <AchievementsSection
                            highlightedItemId={deepLinkItemId}
                            onClearHighlight={clearDeepLink}
                          />
                        </RouteAnimatedPage>
                      }
                    />
                    <Route
                      path="/gallery"
                      element={
                        <RouteAnimatedPage>
                          <GallerySection
                            initialAlbumId={deepLinkItemId}
                            onClearInitialAlbum={clearDeepLink}
                          />
                        </RouteAnimatedPage>
                      }
                    />
                    <Route
                      path="/contact"
                      element={
                        <RouteAnimatedPage>
                          <ContactSection />
                        </RouteAnimatedPage>
                      }
                    />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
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
