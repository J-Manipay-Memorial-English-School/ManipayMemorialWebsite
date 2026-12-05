import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Globe, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import { NoticeItem, PublicTab } from '../types/school';
import { getPathForTab } from '../utils/routes';
import { hasAnyText, pickText } from '../utils/schoolHelpers';
import { SchoolCrest } from './SchoolCrest';

interface HeaderProps {
  activeTab: PublicTab;
  onSelectTab: (tab: PublicTab) => void;
  onOpenSearch: () => void;
  onSelectBulletinNotice?: (notice: NoticeItem) => void;
}

const PRIMARY_NAV_TABS: PublicTab[] = [
  'home',
  'heritage',
  'academics',
  'staff',
  'notices',
  'contact',
];

const SECONDARY_NAV_TABS: PublicTab[] = [
  'formerPrincipals',
  'examResults',
  'achievements',
  'gallery',
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  onOpenSearch,
  onSelectBulletinNotice,
}) => {
  const { data, language, toggleLanguage, themeMode, toggleThemeMode, strings } = useSchoolData();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  const pinnedBulletins = data.notices
    .filter((notice) => notice.pinned)
    .map((notice) => {
      const text = hasAnyText(notice.bulletinText)
        ? pickText(notice.bulletinText, language)
        : pickText(notice.title, language) || pickText(notice.summary, language);
      return {
        id: notice.id,
        text: text.trim(),
        notice,
      };
    })
    .filter((item) => item.text.length > 0);

  const navItems: { id: PublicTab; label: string }[] = [
    { id: 'home', label: strings.nav.home },
    { id: 'heritage', label: strings.nav.heritage },
    { id: 'academics', label: strings.nav.academics },
    { id: 'staff', label: strings.nav.staff },
    { id: 'formerPrincipals', label: strings.nav.formerPrincipals },
    { id: 'examResults', label: strings.nav.examResults },
    { id: 'notices', label: strings.nav.notices },
    { id: 'achievements', label: strings.nav.achievements },
    { id: 'gallery', label: strings.nav.gallery },
    { id: 'contact', label: strings.nav.contact },
  ];

  const primaryNavItems = navItems.filter((item) => PRIMARY_NAV_TABS.includes(item.id));
  const secondaryNavItems = navItems.filter((item) => SECONDARY_NAV_TABS.includes(item.id));
  const isSecondaryActive = SECONDARY_NAV_TABS.includes(activeTab);

  useEffect(() => {
    setMoreMenuOpen(false);
    setMobileMenuOpen(false);
  }, [activeTab]);

  useEffect(() => {
    if (!moreMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setMoreMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [moreMenuOpen]);

  const handleNavClick = (tab: PublicTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
    setMoreMenuOpen(false);
  };

  return (
    <>
      {/* Live Pinned-Notices Bulletin Ticker */}
      {pinnedBulletins.length > 0 && (
        <div
          className="w-full text-white text-xs sm:text-[13px] py-2 border-b border-white/15 overflow-hidden"
          style={{ backgroundColor: 'var(--brand-primary)' }}
        >
          <div className="max-w-7xl mx-auto px-3 sm:px-6 flex items-center gap-2.5 sm:gap-4">
            <span className="font-semibold tracking-wide shrink-0 uppercase text-[10px] sm:text-[11px] opacity-90 border-r border-white/25 pr-2.5 sm:pr-3">
              {pickText(data.headerTickerLabel, language) || strings.header.tickerLabel}
            </span>
            <div className="flex-1 overflow-hidden">
              <div className="animate-marquee">
                {[...pinnedBulletins, ...pinnedBulletins].map((item, idx) =>
                  onSelectBulletinNotice ? (
                    <button
                      key={`${item.id}-${idx}`}
                      type="button"
                      onClick={() => onSelectBulletinNotice(item.notice)}
                      className="inline-flex items-center whitespace-nowrap mr-12 text-white/95 hover:text-white hover:underline underline-offset-4 cursor-pointer rounded px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/85"
                    >
                      <span>{item.text}</span>
                      <span className="ml-12 opacity-40" aria-hidden="true">
                        ·
                      </span>
                    </button>
                  ) : (
                    <span
                      key={`${item.id}-${idx}`}
                      className="inline-flex items-center whitespace-nowrap mr-12 text-white/95"
                    >
                      <span>{item.text}</span>
                      <span className="ml-12 opacity-40" aria-hidden="true">
                        ·
                      </span>
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Glassmorphic Navbar */}
      <header className="sticky top-0 z-40 w-full backdrop-blur-xl bg-[#FBF9F5]/90 dark:bg-stone-950/90 border-b border-stone-200/80 dark:border-stone-800/80 transition-colors duration-200">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 h-16 flex items-center justify-between gap-2 lg:gap-4">
          {/* Brand Zone: Crest + Readable School Name */}
          <Link
            to={getPathForTab('home')}
            onClick={() => handleNavClick('home')}
            title={pickText(data.schoolName, language)}
            className="flex items-center gap-2.5 min-w-0 flex-1 lg:flex-none lg:shrink-0 text-left group cursor-pointer px-1.5 py-1 -ml-1.5 rounded-xl hover:bg-stone-100/80 dark:hover:bg-stone-900/70 transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            <SchoolCrest className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 transition-transform duration-150 group-hover:scale-105" />
            <span
              className={`font-display font-semibold tracking-tight text-stone-900 dark:text-stone-50 whitespace-nowrap truncate min-w-0 ${
                language === 'ta'
                  ? 'text-[12px] sm:text-[13px] lg:max-w-[205px] xl:max-w-[240px] 2xl:max-w-[200px]'
                  : 'text-xs sm:text-[15px] lg:max-w-[225px] xl:max-w-[260px] 2xl:max-w-[235px]'
              }`}
            >
              {pickText(data.shortName, language)}
            </span>
          </Link>

          {/* Compact Laptop Navigation (lg to xl: 6 primary links + accessible "More" dropdown) */}
          <nav
            className={`hidden lg:flex 2xl:hidden items-center justify-center min-w-0 ${
              language === 'ta' ? 'gap-2 xl:gap-3.5' : 'gap-2.5 xl:gap-4'
            }`}
            aria-label="Main navigation"
          >
            {primaryNavItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <Link
                  key={item.id}
                  to={getPathForTab(item.id)}
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-1.5 px-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    language === 'ta' ? 'text-[12px] xl:text-[13px]' : 'text-[13px] xl:text-sm'
                  } ${
                    isActive
                      ? 'font-semibold text-[var(--brand-primary)] dark:text-[var(--brand-accent)]'
                      : 'font-medium text-stone-600 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`absolute left-1.5 right-1.5 bottom-0 h-[2px] rounded-full transition-opacity duration-150 ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                    style={{ backgroundColor: 'var(--brand-primary)' }}
                    aria-hidden="true"
                  />
                </Link>
              );
            })}

            {/* Overflow "More" Dropdown for Secondary Sections */}
            <div ref={moreMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setMoreMenuOpen((prev) => !prev)}
                aria-expanded={moreMenuOpen}
                aria-haspopup="menu"
                className={`relative inline-flex items-center gap-1 py-1.5 px-2 rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  language === 'ta' ? 'text-[12px] xl:text-[13px]' : 'text-[13px] xl:text-sm'
                } ${
                  isSecondaryActive || moreMenuOpen
                    ? 'font-semibold text-[var(--brand-primary)] dark:text-[var(--brand-accent)] bg-stone-100/80 dark:bg-stone-900'
                    : 'font-medium text-stone-600 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white hover:bg-stone-100/60 dark:hover:bg-stone-900/60'
                }`}
              >
                <span>{strings.header.moreNav}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    moreMenuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence>
                {moreMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.14 }}
                    role="menu"
                    aria-label={strings.header.moreNav}
                    className="absolute right-0 mt-2 w-56 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-xl py-1.5 z-50"
                  >
                    {secondaryNavItems.map((item) => {
                      const isActive = activeTab === item.id;
                      return (
                        <Link
                          key={item.id}
                          role="menuitem"
                          to={getPathForTab(item.id)}
                          onClick={() => handleNavClick(item.id)}
                          aria-current={isActive ? 'page' : undefined}
                          className={`flex items-center justify-between px-4 py-2.5 text-xs xl:text-sm transition-colors ${
                            isActive
                              ? 'font-semibold text-[var(--brand-primary)] dark:text-[var(--brand-accent)] bg-stone-50 dark:bg-stone-800/70'
                              : 'font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-stone-800/60'
                          }`}
                        >
                          <span>{item.label}</span>
                          {isActive && (
                            <span
                              className="w-1.5 h-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: 'var(--brand-primary)' }}
                              aria-hidden="true"
                            />
                          )}
                        </Link>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* Wide Desktop Navigation (2xl+: all 10 routes cleanly inline) */}
          <nav
            className={`hidden 2xl:flex items-center justify-center min-w-0 ${
              language === 'ta' ? 'gap-2.5' : 'gap-4'
            }`}
            aria-label="Main navigation"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <Link
                  key={item.id}
                  to={getPathForTab(item.id)}
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-1.5 px-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    language === 'ta' ? 'text-[12.5px]' : 'text-sm'
                  } ${
                    isActive
                      ? 'font-semibold text-[var(--brand-primary)] dark:text-[var(--brand-accent)]'
                      : 'font-medium text-stone-600 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`absolute left-1.5 right-1.5 bottom-0 h-[2px] rounded-full transition-opacity duration-150 ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                    style={{ backgroundColor: 'var(--brand-primary)' }}
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </nav>

          {/* Utility Controls: Search, Bilingual Switch, Light/Dark Toggle */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              className="inline-flex items-center justify-center gap-1.5 p-2 xl:px-2.5 xl:py-1.5 rounded-lg text-xs font-medium text-stone-700 dark:text-stone-200 bg-stone-100/90 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              aria-label={strings.header.searchTitle}
            >
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden 2xl:inline font-mono-num text-[11px] text-stone-500 dark:text-stone-400">
                Ctrl+K
              </span>
            </button>

            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-stone-800 dark:text-stone-100 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              aria-label="Switch language between English and Tamil"
            >
              <Globe
                className="w-3.5 h-3.5 text-[var(--brand-primary)] dark:text-[var(--brand-accent)] shrink-0"
                aria-hidden="true"
              />
              <span>{language === 'en' ? 'தமிழ்' : 'English'}</span>
            </button>

            <button
              type="button"
              onClick={toggleThemeMode}
              className="p-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors cursor-pointer shrink-0"
              aria-label={strings.header.toggleTheme}
            >
              {themeMode === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4 text-stone-700" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors cursor-pointer shrink-0"
              aria-label={strings.header.openMenu}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.18 }}
              className="lg:hidden overflow-hidden border-t border-stone-200 dark:border-stone-800 bg-[#FBF9F5] dark:bg-stone-950"
              aria-label="Mobile navigation"
            >
              <div className="px-4 py-4 grid grid-cols-2 gap-2">
                {navItems.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <Link
                      key={item.id}
                      to={getPathForTab(item.id)}
                      onClick={() => handleNavClick(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`text-left px-3 py-2.5 rounded-lg font-medium leading-snug transition-colors cursor-pointer ${
                        language === 'ta' ? 'text-[13px]' : 'text-sm'
                      } ${
                        isActive
                          ? 'text-white font-semibold'
                          : 'text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-900'
                      }`}
                      style={isActive ? { backgroundColor: 'var(--brand-primary)' } : undefined}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </>
  );
};
