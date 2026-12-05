import { UI_STRINGS } from '../data/uiStrings';
import { Language, PublicTab, SchoolData } from '../types/school';
import { pickText } from './schoolHelpers';

export const CANONICAL_PUBLIC_ORIGIN = 'https://jmmes.edu.lk';

export const TAB_TO_PATH: Record<PublicTab, string> = {
  home: '/',
  heritage: '/heritage',
  academics: '/academics',
  staff: '/staff',
  formerPrincipals: '/former-principals',
  examResults: '/exam-results',
  notices: '/notices',
  achievements: '/honours',
  gallery: '/gallery',
  contact: '/contact',
};

const PATH_TO_TAB: Record<string, PublicTab> = {
  '/': 'home',
  '/heritage': 'heritage',
  '/academics': 'academics',
  '/staff': 'staff',
  '/former-principals': 'formerPrincipals',
  '/exam-results': 'examResults',
  '/notices': 'notices',
  '/honours': 'achievements',
  '/achievements': 'achievements',
  '/gallery': 'gallery',
  '/contact': 'contact',
};

export const VALID_PUBLIC_TABS: PublicTab[] = [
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

export function normalizePathname(pathname: string): string {
  const cleaned = (pathname || '/').replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned;
}

export function isAdminPathname(pathname: string): boolean {
  const normalized = normalizePathname(pathname);
  return normalized === '/admin' || normalized.startsWith('/admin/');
}

export function getPathForTab(tab: PublicTab): string {
  return TAB_TO_PATH[tab] || '/';
}

export function resolveTabFromPathname(pathname: string): PublicTab | null {
  const normalized = normalizePathname(pathname).toLowerCase();
  return PATH_TO_TAB[normalized] ?? null;
}

export function resolveTabFromLocation(pathname: string, search: string): {
  tab: PublicTab;
  itemId: string | null;
  hasLegacyTabQuery: boolean;
} {
  const params = new URLSearchParams(search);
  const rawTab = params.get('tab');
  const rawItem = params.get('item');
  const itemId = rawItem && rawItem.trim() ? rawItem.trim() : null;

  const pathTab = resolveTabFromPathname(pathname);
  if (pathTab && pathTab !== 'home') {
    return {
      tab: pathTab,
      itemId,
      hasLegacyTabQuery: Boolean(rawTab),
    };
  }

  if (rawTab && VALID_PUBLIC_TABS.includes(rawTab as PublicTab)) {
    return {
      tab: rawTab as PublicTab,
      itemId,
      hasLegacyTabQuery: true,
    };
  }

  return {
    tab: pathTab ?? 'home',
    itemId,
    hasLegacyTabQuery: Boolean(rawTab),
  };
}

function truncateDescription(text: string, maxLen = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

export function getRouteSeoMeta(params: {
  isAdminRoute: boolean;
  tab: PublicTab;
  data: SchoolData;
  language: Language;
}): { title: string; description: string } {
  const { isAdminRoute, tab, data, language } = params;
  const schoolName = pickText(data.schoolName, language) || 'J/Manipay Memorial English School';
  const strings = UI_STRINGS[language];

  if (isAdminRoute) {
    const adminLabel =
      pickText(data.footer?.adminPortalLabel, language) || strings.footer.adminPortal;
    return {
      title: `${adminLabel} | ${schoolName}`,
      description: truncateDescription(
        pickText(data.footer?.description, language) || strings.footer.description
      ),
    };
  }

  const baseDesc =
    pickText(data.hero?.subtitle, language) ||
    pickText(data.footer?.description, language) ||
    strings.footer.description;

  switch (tab) {
    case 'home':
      return {
        title: `${schoolName} — ${
          language === 'ta' ? 'மானிப்பாய், யாழ்ப்பாணம்' : 'Memorial Lane, Manipay, Jaffna'
        }`,
        description: truncateDescription(baseDesc),
      };
    case 'heritage':
      return {
        title: `${strings.nav.heritage} | ${schoolName}`,
        description: truncateDescription(
          pickText(data.heritage?.vision, language) || strings.heritage.subtitle
        ),
      };
    case 'academics':
      return {
        title: `${strings.nav.academics} | ${schoolName}`,
        description: truncateDescription(
          pickText(data.academicsConfig?.subtitle, language) || strings.academics.subtitle
        ),
      };
    case 'staff':
      return {
        title: `${strings.nav.staff} | ${schoolName}`,
        description: truncateDescription(strings.staff.subtitle),
      };
    case 'formerPrincipals':
      return {
        title: `${strings.nav.formerPrincipals} | ${schoolName}`,
        description: truncateDescription(strings.formerPrincipals.subtitle),
      };
    case 'examResults':
      return {
        title: `${strings.nav.examResults} | ${schoolName}`,
        description: truncateDescription(strings.examResults.subtitle),
      };
    case 'notices':
      return {
        title: `${strings.nav.notices} | ${schoolName}`,
        description: truncateDescription(strings.notices.subtitle),
      };
    case 'achievements':
      return {
        title: `${strings.nav.achievements} | ${schoolName}`,
        description: truncateDescription(strings.achievements.subtitle),
      };
    case 'gallery':
      return {
        title: `${strings.nav.gallery} | ${schoolName}`,
        description: truncateDescription(strings.gallery.subtitle),
      };
    case 'contact':
      return {
        title: `${strings.nav.contact} | ${schoolName}`,
        description: truncateDescription(
          pickText(data.contact?.subtitle, language) || strings.contact.subtitle
        ),
      };
    default:
      return {
        title: schoolName,
        description: truncateDescription(baseDesc),
      };
  }
}
