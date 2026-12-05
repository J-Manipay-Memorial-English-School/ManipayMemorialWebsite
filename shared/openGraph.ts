export type OgLanguage = 'en' | 'ta';

export type OgPublicTab =
  | 'home'
  | 'heritage'
  | 'academics'
  | 'staff'
  | 'formerPrincipals'
  | 'examResults'
  | 'notices'
  | 'achievements'
  | 'gallery'
  | 'contact';

interface BilingualTextLike {
  en?: unknown;
  ta?: unknown;
}

interface NoticeAttachmentLike {
  name?: unknown;
  mimeType?: unknown;
  dataUrl?: unknown;
}

interface NoticeItemLike {
  id?: unknown;
  title?: BilingualTextLike;
  summary?: BilingualTextLike;
  content?: BilingualTextLike;
  category?: unknown;
  date?: unknown;
  referenceCode?: unknown;
  attachment?: NoticeAttachmentLike;
}

interface AchievementItemLike {
  id?: unknown;
  title?: BilingualTextLike;
  recipient?: BilingualTextLike;
  description?: BilingualTextLike;
  category?: unknown;
  year?: unknown;
  distinction?: BilingualTextLike;
  photoUrl?: unknown;
}

interface ExamTopPerformerLike {
  photoUrl?: unknown;
}

interface ExamResultItemLike {
  id?: unknown;
  category?: unknown;
  year?: unknown;
  passPercentage?: unknown;
  summary?: BilingualTextLike;
  topPerformers?: ExamTopPerformerLike[];
  photos?: unknown[];
}

interface GalleryPhotoLike {
  id?: unknown;
  url?: unknown;
  photos?: unknown[];
  caption?: BilingualTextLike;
  description?: BilingualTextLike;
  category?: unknown;
  date?: unknown;
}

interface SchoolDataLike {
  schoolName?: BilingualTextLike;
  schoolLogoUrl?: unknown;
  hero?: {
    title?: BilingualTextLike;
    subtitle?: BilingualTextLike;
    bannerUrl?: unknown;
  };
  principal?: {
    summaryMessage?: BilingualTextLike;
  };
  heritage?: {
    vision?: BilingualTextLike;
  };
  contact?: {
    subtitle?: BilingualTextLike;
  };
  footer?: {
    description?: BilingualTextLike;
  };
  notices?: NoticeItemLike[];
  achievements?: AchievementItemLike[];
  examResults?: ExamResultItemLike[];
  gallery?: GalleryPhotoLike[];
}

export interface HeaderLookup {
  get(name: string): string | null;
}

export interface ResolvedOpenGraphMeta {
  lang: OgLanguage;
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  ogUrl: string;
  ogImage: string;
  ogImageType: 'image/jpeg' | 'image/png';
  ogImageWidth?: string;
  ogImageHeight?: string;
  faviconUrl: string;
}

export const KV_SCHOOL_DATA_KEY = 'jmmes_school_data_v1';

const DEFAULT_LOGO_PATH = '/src/assets/images/school_crest_logo_1794895909249.jpg';
const DEFAULT_BANNER_PATH = '/src/assets/images/hero_school_campus_1794888811093.jpg';

const DEFAULT_SCHOOL_NAME: Record<OgLanguage, string> = {
  en: 'J/Manipay Memorial English School',
  ta: 'யா/மானிப்பாய் மெமோறியல் ஆங்கிலப் பாடசாலை',
};

const DEFAULT_DESCRIPTION: Record<OgLanguage, string> = {
  en: 'Official bilingual (Tamil & English) academic portal for J/Manipay Memorial English School — 1C Provincial School (Medium of Instruction: Tamil), Memorial Lane, Manipay, Jaffna.',
  ta: 'யாழ்ப்பாணம் மானிப்பாயில் அமைந்துள்ள 1C மாகாணப் பாடசாலையான யா/மானிப்பாய் மெமோறியல் ஆங்கிலப் பாடசாலையின் உத்தியோகபூர்வ தமிழ் & ஆங்கில இணையத்தளம்.',
};

const TAB_TITLES: Record<OgPublicTab, Record<OgLanguage, string>> = {
  home: { en: 'Home', ta: 'முகப்பு' },
  heritage: { en: 'Heritage & History', ta: 'பாரம்பரியமும் வரலாறும்' },
  academics: { en: 'Academics & Streams', ta: 'கல்விப் பிரிவுகள்' },
  staff: { en: 'Staff Directory', ta: 'பணியாளர் குழாம்' },
  formerPrincipals: { en: 'Former Principals', ta: 'முன்னாள் அதிபர்கள்' },
  examResults: { en: 'Exam Results', ta: 'தேர்வு பெறுபேறுகள்' },
  notices: { en: 'School Notices', ta: 'அறிவிப்புகள்' },
  achievements: { en: 'Honours & Achievements', ta: 'சாதனைகள்' },
  gallery: { en: 'Photo Gallery', ta: 'படத்தொகுப்பு' },
  contact: { en: 'Contact & Location', ta: 'தொடர்பு' },
};

const TAB_TO_PATH: Record<OgPublicTab, string> = {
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

const PATH_TO_TAB: Record<string, OgPublicTab> = {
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

const EXAM_CATEGORY_LABELS: Record<string, Record<OgLanguage, string>> = {
  Scholarship: { en: 'Grade 5 Scholarship', ta: 'தரம் 5 புலமைப்பரிசில்' },
  'O/L': { en: 'GCE O/L Examination', ta: 'க.பொ.த சாதாரண தரம்' },
  'A/L': { en: 'GCE A/L Examination', ta: 'க.பொ.த உயர்தரம்' },
};

function asTrimmedString(val: unknown): string {
  return typeof val === 'string' ? val.trim() : '';
}

function pickBilingual(
  text: BilingualTextLike | undefined,
  lang: OgLanguage,
  fallbackEn = '',
  fallbackTa = ''
): string {
  const en = asTrimmedString(text?.en);
  const ta = asTrimmedString(text?.ta);
  if (lang === 'ta') {
    return ta || en || fallbackTa || fallbackEn;
  }
  return en || ta || fallbackEn || fallbackTa;
}

function truncateClean(text: string, maxLen = 190): string {
  const singleLine = text.replace(/\s+/g, ' ').trim();
  if (singleLine.length <= maxLen) return singleLine;
  return `${singleLine.slice(0, maxLen - 1).trimEnd()}…`;
}

function isLocalHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return lower === 'localhost' || lower === '127.0.0.1' || lower === '0.0.0.0' || lower.endsWith('.local');
}

export function resolvePublicOrigin(requestUrl: string, headers?: HeaderLookup): string {
  try {
    const parsed = new URL(requestUrl);
    const forwardedHost = headers?.get('x-forwarded-host')?.split(',')[0]?.trim();
    const hostHeader = headers?.get('host')?.split(',')[0]?.trim();
    const host = forwardedHost || hostHeader || parsed.host;
    const hostname = host.split(':')[0] || parsed.hostname;
    const forwardedProto = headers?.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase();

    if (isLocalHostname(hostname)) {
      const protocol = forwardedProto === 'https' || parsed.protocol === 'https:' ? 'https' : 'http';
      return `${protocol}://${host}`;
    }

    // Force https:// for all public / deployed origins so social crawlers always receive HTTPS OG URLs
    return `https://${host}`;
  } catch {
    return 'https://localhost';
  }
}

function isImageMimeOrExt(mimeType: string, urlOrName: string): boolean {
  if (mimeType.toLowerCase().startsWith('image/')) return true;
  const cleanPath = urlOrName.split('?')[0].toLowerCase();
  return /\.(jpe?g|png|webp|gif|bmp|avif|svg)$/.test(cleanPath);
}

/**
 * Converts a stored image URL (CMS logo, Cloudinary image, external HTTPS image, or relative path)
 * into a lightweight, full https:// JPG/PNG URL compatible with WhatsApp, Facebook, X, and Telegram link previews.
 * Rejects inline data: URIs so fallback URLs can be selected cleanly.
 */
export function toSocialPreviewImageUrl(
  rawUrl: unknown,
  origin: string,
  options: { isLogo?: boolean } = {}
): string | null {
  const value = asTrimmedString(rawUrl);
  if (!value || value.startsWith('data:') || value.startsWith('blob:')) {
    return null;
  }

  let resolved = value;
  if (resolved.startsWith('//')) {
    resolved = `https:${resolved}`;
  } else if (resolved.startsWith('/')) {
    resolved = `${origin}${resolved}`;
  } else if (!/^https?:\/\//i.test(resolved)) {
    resolved = `${origin}/${resolved.replace(/^\/+/, '')}`;
  }

  let url: URL;
  try {
    url = new URL(resolved);
  } catch {
    return null;
  }

  if (!isLocalHostname(url.hostname) && url.protocol === 'http:') {
    url.protocol = 'https:';
  }

  const pathnameLower = url.pathname.toLowerCase();

  // Rewrite Cloudinary raster/SVG URLs to lightweight WhatsApp-safe JPEG transforms
  if (url.hostname.toLowerCase().includes('cloudinary.com') && url.pathname.includes('/image/upload/')) {
    const marker = '/image/upload/';
    const idx = url.pathname.indexOf(marker);
    const prefix = url.pathname.slice(0, idx + marker.length);
    const remainder = url.pathname.slice(idx + marker.length);

    const ogTransform = options.isLogo
      ? 'f_jpg,q_auto:good,w_800,h_800,c_pad,b_rgb:fbf9f5'
      : 'f_jpg,q_auto:good,w_1200,c_limit';

    const segments = remainder.split('/');
    while (segments.length > 1) {
      const seg = segments[0] || '';
      const isTransformSegment =
        seg.includes(',') ||
        /^(a_|b_|c_|co_|d_|dl_|dn_|dpr_|e_|f_|fl_|g_|h_|l_|o_|q_|r_|t_|u_|w_|x_|y_|z_)/.test(seg);
      if (!isTransformSegment) break;
      segments.shift();
    }

    const restPath = segments.join('/');
    url.pathname = `${prefix}${ogTransform}/${restPath}`;
    return url.toString();
  }

  // WhatsApp & most link crawlers ignore bare SVG files from non-Cloudinary origins
  if (pathnameLower.endsWith('.svg')) {
    return null;
  }

  return url.toString();
}

function detectOgImageMimeType(imageUrl: string): 'image/jpeg' | 'image/png' {
  const lower = imageUrl.toLowerCase();
  if (lower.includes('/f_jpg,') || lower.includes('/f_jpg/')) {
    return 'image/jpeg';
  }
  const cleanPath = lower.split('?')[0];
  if (cleanPath.endsWith('.png')) {
    return 'image/png';
  }
  return 'image/jpeg';
}

export function resolveOpenGraphMeta(params: {
  requestUrl: string;
  schoolDataJson?: string | SchoolDataLike | null;
  headers?: HeaderLookup;
}): ResolvedOpenGraphMeta {
  const origin = resolvePublicOrigin(params.requestUrl, params.headers);

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(params.requestUrl);
  } catch {
    parsedUrl = new URL(`${origin}/`);
  }

  let schoolData: SchoolDataLike = {};
  if (typeof params.schoolDataJson === 'string' && params.schoolDataJson.trim()) {
    try {
      const obj = JSON.parse(params.schoolDataJson) as unknown;
      if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
        schoolData = obj as SchoolDataLike;
      }
    } catch {
      schoolData = {};
    }
  } else if (params.schoolDataJson && typeof params.schoolDataJson === 'object') {
    schoolData = params.schoolDataJson;
  }

  const rawLang = parsedUrl.searchParams.get('lang')?.toLowerCase();
  const lang: OgLanguage = rawLang === 'ta' ? 'ta' : 'en';

  const normalizedPath = (parsedUrl.pathname || '/').replace(/\/+$/, '').toLowerCase() || '/';
  const pathTab = PATH_TO_TAB[normalizedPath];
  const queryTab = parsedUrl.searchParams.get('tab') as OgPublicTab | null;
  const tab: OgPublicTab =
    pathTab && pathTab !== 'home'
      ? pathTab
      : queryTab && queryTab in TAB_TITLES
        ? queryTab
        : pathTab ?? 'home';
  const itemId = parsedUrl.searchParams.get('item')?.trim() || '';

  const schoolName = pickBilingual(
    schoolData.schoolName,
    lang,
    DEFAULT_SCHOOL_NAME.en,
    DEFAULT_SCHOOL_NAME.ta
  );

  const heroSubtitle = pickBilingual(schoolData.hero?.subtitle, lang);
  const footerDesc = pickBilingual(schoolData.footer?.description, lang);
  const defaultDesc = heroSubtitle || footerDesc || DEFAULT_DESCRIPTION[lang];

  const cmsLogoUrl =
    toSocialPreviewImageUrl(schoolData.schoolLogoUrl, origin, { isLogo: true }) ||
    toSocialPreviewImageUrl(DEFAULT_LOGO_PATH, origin, { isLogo: true }) ||
    `${origin}${DEFAULT_LOGO_PATH}`;

  const heroBannerFallback =
    toSocialPreviewImageUrl(schoolData.hero?.bannerUrl, origin) ||
    toSocialPreviewImageUrl(DEFAULT_BANNER_PATH, origin) ||
    cmsLogoUrl;

  const defaultSiteImage =
    toSocialPreviewImageUrl(schoolData.schoolLogoUrl, origin, { isLogo: true }) ||
    heroBannerFallback;

  let ogTitle = schoolName;
  let ogDescription = truncateClean(defaultDesc);
  let ogImage = defaultSiteImage;
  let ogImageIsSquareLogo = Boolean(
    toSocialPreviewImageUrl(schoolData.schoolLogoUrl, origin, { isLogo: true }) &&
      ogImage === toSocialPreviewImageUrl(schoolData.schoolLogoUrl, origin, { isLogo: true })
  );

  if (tab === 'notices' && itemId && Array.isArray(schoolData.notices)) {
    const match = schoolData.notices.find((n) => n?.id === itemId);
    if (match) {
      const itemTitle = pickBilingual(match.title, lang);
      const itemSummary =
        pickBilingual(match.summary, lang) || pickBilingual(match.content, lang);
      const ref = asTrimmedString(match.referenceCode);
      const date = asTrimmedString(match.date);
      const metaPrefix = [ref, date].filter(Boolean).join(' · ');
      const descText = [metaPrefix, itemSummary].filter(Boolean).join(' — ');

      if (itemTitle) {
        ogTitle = `${itemTitle} | ${schoolName}`;
      }
      if (descText) {
        ogDescription = truncateClean(descText);
      }

      const attachmentUrl = asTrimmedString(match.attachment?.dataUrl);
      const attachmentMime = asTrimmedString(match.attachment?.mimeType);
      const attachmentName = asTrimmedString(match.attachment?.name);
      const attachmentImg =
        attachmentUrl && isImageMimeOrExt(attachmentMime, attachmentName || attachmentUrl)
          ? toSocialPreviewImageUrl(attachmentUrl, origin)
          : null;

      if (attachmentImg) {
        ogImage = attachmentImg;
        ogImageIsSquareLogo = false;
      }
    }
  } else if (tab === 'achievements' && itemId && Array.isArray(schoolData.achievements)) {
    const match = schoolData.achievements.find((a) => a?.id === itemId);
    if (match) {
      const itemTitle = pickBilingual(match.title, lang);
      const distinction = pickBilingual(match.distinction, lang);
      const recipient = pickBilingual(match.recipient, lang);
      const description = pickBilingual(match.description, lang);
      const year = asTrimmedString(match.year);

      if (itemTitle) {
        ogTitle = `${itemTitle} | ${schoolName}`;
      }

      const details = [year, distinction, recipient, description].filter(Boolean).join(' · ');
      if (details) {
        ogDescription = truncateClean(details);
      }

      const itemImg = toSocialPreviewImageUrl(match.photoUrl, origin);
      if (itemImg) {
        ogImage = itemImg;
        ogImageIsSquareLogo = false;
      }
    }
  } else if (tab === 'examResults' && itemId && Array.isArray(schoolData.examResults)) {
    const match = schoolData.examResults.find((r) => r?.id === itemId);
    if (match) {
      const catKey = asTrimmedString(match.category);
      const catLabel = EXAM_CATEGORY_LABELS[catKey]?.[lang] || catKey || TAB_TITLES.examResults[lang];
      const year = asTrimmedString(match.year);
      const passPct = asTrimmedString(match.passPercentage);
      const summary = pickBilingual(match.summary, lang);

      ogTitle = `${[catLabel, year].filter(Boolean).join(' — ')}${passPct ? ` (${passPct})` : ''} | ${schoolName}`;
      if (summary) {
        ogDescription = truncateClean(summary);
      }

      const firstPhoto = Array.isArray(match.photos)
        ? match.photos.map((p) => toSocialPreviewImageUrl(p, origin)).find(Boolean) ?? null
        : null;
      const performerPhoto = Array.isArray(match.topPerformers)
        ? match.topPerformers
            .map((tp) => toSocialPreviewImageUrl(tp?.photoUrl, origin))
            .find(Boolean) ?? null
        : null;

      const chosenImg = firstPhoto || performerPhoto;
      if (chosenImg) {
        ogImage = chosenImg;
        ogImageIsSquareLogo = false;
      }
    }
  } else if (tab === 'gallery' && itemId && Array.isArray(schoolData.gallery)) {
    const match = schoolData.gallery.find((g) => g?.id === itemId);
    if (match) {
      const caption = pickBilingual(match.caption, lang);
      const description = pickBilingual(match.description, lang);
      const date = asTrimmedString(match.date);
      if (caption) {
        ogTitle = `${truncateClean(caption, 72)} | ${schoolName}`;
        ogDescription = truncateClean([date, description || caption].filter(Boolean).join(' · '));
      } else if (description) {
        ogDescription = truncateClean([date, description].filter(Boolean).join(' · '));
      }

      const coverImg = toSocialPreviewImageUrl(match.url, origin);
      const albumFirstImg = Array.isArray(match.photos)
        ? match.photos.map((p) => toSocialPreviewImageUrl(p, origin)).find(Boolean) ?? null
        : null;
      const chosenImg = coverImg || albumFirstImg;
      if (chosenImg) {
        ogImage = chosenImg;
        ogImageIsSquareLogo = false;
      }
    }
  } else if (tab !== 'home') {
    const sectionLabel = TAB_TITLES[tab][lang];
    ogTitle = `${sectionLabel} | ${schoolName}`;

    if (tab === 'heritage') {
      const vision = pickBilingual(schoolData.heritage?.vision, lang);
      if (vision) ogDescription = truncateClean(vision);
    } else if (tab === 'contact') {
      const contactSub = pickBilingual(schoolData.contact?.subtitle, lang);
      if (contactSub) ogDescription = truncateClean(contactSub);
    }
  }

  const canonicalPath =
    normalizedPath === '/admin' ? '/admin' : TAB_TO_PATH[tab] || '/';
  const canonicalUrl = new URL(`${origin}${canonicalPath}`);
  if (itemId) canonicalUrl.searchParams.set('item', itemId);
  if (rawLang === 'ta' || rawLang === 'en') canonicalUrl.searchParams.set('lang', rawLang);

  const ogImageType = detectOgImageMimeType(ogImage);
  const isCloudinaryPaddedLogo =
    ogImageIsSquareLogo &&
    ogImage.includes('cloudinary.com') &&
    ogImage.includes('w_800,h_800,c_pad');

  const faviconUrl =
    asTrimmedString(schoolData.schoolLogoUrl) &&
    !asTrimmedString(schoolData.schoolLogoUrl).startsWith('data:')
      ? toSocialPreviewImageUrl(schoolData.schoolLogoUrl, origin, { isLogo: true }) || cmsLogoUrl
      : cmsLogoUrl;

  return {
    lang,
    title: ogTitle,
    description: ogDescription,
    ogTitle,
    ogDescription,
    ogUrl: canonicalUrl.toString(),
    ogImage,
    ogImageType,
    ogImageWidth: isCloudinaryPaddedLogo ? '800' : undefined,
    ogImageHeight: isCloudinaryPaddedLogo ? '800' : undefined,
    faviconUrl,
  };
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function upsertMetaTag(
  headHtml: string,
  attrType: 'name' | 'property',
  attrValue: string,
  content: string
): string {
  const escapedContent = escapeHtmlAttr(content);
  const tagHtml = `<meta ${attrType}="${attrValue}" content="${escapedContent}" />`;
  const regex = new RegExp(
    `<meta\\b[^>]*\\b${attrType}\\s*=\\s*["']${attrValue.replace(/[:.]/g, '\\$&')}["'][^>]*\\/?>`,
    'i'
  );
  if (regex.test(headHtml)) {
    return headHtml.replace(regex, () => tagHtml);
  }
  return `${headHtml}\n    ${tagHtml}`;
}

function removeMetaTag(headHtml: string, attrType: 'name' | 'property', attrValue: string): string {
  const regex = new RegExp(
    `\\s*<meta\\b[^>]*\\b${attrType}\\s*=\\s*["']${attrValue.replace(/[:.]/g, '\\$&')}["'][^>]*\\/?>`,
    'gi'
  );
  return headHtml.replace(regex, '');
}

export function injectOpenGraphMeta(html: string, meta: ResolvedOpenGraphMeta): string {
  const headCloseIdx = html.search(/<\/head>/i);
  if (headCloseIdx === -1) return html;

  let headAndBefore = html.slice(0, headCloseIdx);
  const restAfterHead = html.slice(headCloseIdx);

  // Sync <html lang="...">
  headAndBefore = headAndBefore.replace(
    /<html\b([^>]*?)\blang\s*=\s*["'][^"']*["']/i,
    `<html$1lang="${meta.lang}"`
  );

  // Sync <title>
  const escapedTitle = escapeHtmlText(meta.title);
  if (/<title\b[^>]*>[\s\S]*?<\/title>/i.test(headAndBefore)) {
    headAndBefore = headAndBefore.replace(
      /<title\b[^>]*>[\s\S]*?<\/title>/i,
      () => `<title>${escapedTitle}</title>`
    );
  } else {
    headAndBefore = `${headAndBefore}\n    <title>${escapedTitle}</title>`;
  }

  // Update icon & apple-touch-icon href when latest CMS logo is resolved
  const escapedFavicon = escapeHtmlAttr(meta.faviconUrl);
  headAndBefore = headAndBefore.replace(
    /(<link\b[^>]*\brel\s*=\s*["']icon["'][^>]*\bhref\s*=\s*["'])[^"']*["']/i,
    `$1${escapedFavicon}"`
  );
  headAndBefore = headAndBefore.replace(
    /(<link\b[^>]*\brel\s*=\s*["']apple-touch-icon["'][^>]*\bhref\s*=\s*["'])[^"']*["']/i,
    `$1${escapedFavicon}"`
  );

  // Upsert core description, Open Graph & Twitter tags
  headAndBefore = upsertMetaTag(headAndBefore, 'name', 'description', meta.description);
  headAndBefore = upsertMetaTag(headAndBefore, 'property', 'og:title', meta.ogTitle);
  headAndBefore = upsertMetaTag(headAndBefore, 'property', 'og:description', meta.ogDescription);
  headAndBefore = upsertMetaTag(headAndBefore, 'property', 'og:url', meta.ogUrl);
  headAndBefore = upsertMetaTag(headAndBefore, 'property', 'og:type', 'website');
  headAndBefore = upsertMetaTag(headAndBefore, 'property', 'og:image', meta.ogImage);
  headAndBefore = upsertMetaTag(headAndBefore, 'property', 'og:image:secure_url', meta.ogImage);
  headAndBefore = upsertMetaTag(headAndBefore, 'property', 'og:image:type', meta.ogImageType);

  if (meta.ogImageWidth && meta.ogImageHeight) {
    headAndBefore = upsertMetaTag(headAndBefore, 'property', 'og:image:width', meta.ogImageWidth);
    headAndBefore = upsertMetaTag(headAndBefore, 'property', 'og:image:height', meta.ogImageHeight);
  } else {
    headAndBefore = removeMetaTag(headAndBefore, 'property', 'og:image:width');
    headAndBefore = removeMetaTag(headAndBefore, 'property', 'og:image:height');
  }

  headAndBefore = upsertMetaTag(headAndBefore, 'name', 'twitter:card', 'summary_large_image');
  headAndBefore = upsertMetaTag(headAndBefore, 'name', 'twitter:title', meta.ogTitle);
  headAndBefore = upsertMetaTag(headAndBefore, 'name', 'twitter:description', meta.ogDescription);
  headAndBefore = upsertMetaTag(headAndBefore, 'name', 'twitter:image', meta.ogImage);

  return `${headAndBefore}\n  ${restAfterHead}`;
}
