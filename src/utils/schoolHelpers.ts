import { BilingualText, Language, PublicTab } from '../types/school';
import { TAB_TO_PATH } from './routes';

/**
 * Normalizes Windows/legacy line endings (\r\n, \r) to Unix \n while preserving all line breaks.
 */
export function normalizeLineBreaks(text: string): string {
  return text.replace(/\r\n?/g, '\n');
}

/**
 * Splits multi-line CMS text on blank lines (\n\n) into distinct paragraph blocks,
 * preserving single line breaks (\n) inside each block.
 */
export function splitParagraphs(text: string | undefined): string[] {
  if (!text) return [];
  return normalizeLineBreaks(text)
    .split(/\n[ \t]*\n+/)
    .map((block) => block.replace(/^\n+|\n+$/g, ''))
    .filter((block) => block.trim().length > 0);
}

/**
 * Smart bilingual selector:
 * - Returns text in the active language if non-empty.
 * - Falls back to the other language if only one language was entered by admin.
 */
export function pickText(text: BilingualText | undefined, lang: Language): string {
  if (!text) return '';
  const primary = text[lang] ? normalizeLineBreaks(text[lang]).trim() : '';
  if (primary) return primary;
  const fallback: Language = lang === 'en' ? 'ta' : 'en';
  return text[fallback] ? normalizeLineBreaks(text[fallback]).trim() : '';
}

/**
 * Smart bilingual array selector (e.g. curriculum subjects, anthem verses):
 * - Returns non-empty entries in the active language if present.
 * - Falls back to the other language's array if active language array is empty.
 */
export function pickList(
  lists: { en: string[]; ta: string[] } | undefined,
  lang: Language
): string[] {
  if (!lists) return [];
  const primary = (lists[lang] || [])
    .map((item) => normalizeLineBreaks(item).trim())
    .filter(Boolean);
  if (primary.length > 0) return primary;
  const fallback: Language = lang === 'en' ? 'ta' : 'en';
  return (lists[fallback] || [])
    .map((item) => normalizeLineBreaks(item).trim())
    .filter(Boolean);
}

/**
 * Row-aligned bilingual array selector for academic card subjects.
 * Preserves per-row fallback when admins enter mixed or single-language subject items.
 */
export function pickSubjectList(
  lists: { en: string[]; ta: string[] } | undefined,
  lang: Language
): string[] {
  if (!lists) return [];
  const enArr = Array.isArray(lists.en) ? lists.en : [];
  const taArr = Array.isArray(lists.ta) ? lists.ta : [];
  const len = Math.max(enArr.length, taArr.length);
  const result: string[] = [];
  for (let i = 0; i < len; i += 1) {
    const picked = pickText({ en: enArr[i] || '', ta: taArr[i] || '' }, lang);
    if (picked) {
      result.push(picked);
    }
  }
  return result;
}

/**
 * Normalizes a bilingual form input without forcing both languages,
 * preserving internal line breaks and paragraph spacing.
 */
export function cleanBilingual(text: BilingualText | undefined): BilingualText {
  return {
    en: text?.en ? normalizeLineBreaks(text.en).trim() : '',
    ta: text?.ta ? normalizeLineBreaks(text.ta).trim() : '',
  };
}

export function hasAnyText(text: BilingualText | undefined): boolean {
  return Boolean(text?.en?.trim() || text?.ta?.trim());
}

/**
 * Reads an uploaded image from phone/desktop and compresses large photos cleanly
 * so multiple uploads fit reliably inside localStorage.
 */
export function readImageFileAsDataUrl(
  file: File,
  options: { maxDimension?: number; quality?: number } = {}
): Promise<string> {
  const { maxDimension = 1400, quality = 0.82 } = options;

  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read selected image file.'));
    reader.onload = () => {
      const rawDataUrl = reader.result;
      if (typeof rawDataUrl !== 'string') {
        reject(new Error('Unexpected file read result.'));
        return;
      }

      // Preserve crisp SVGs and small PNGs directly
      if (file.type === 'image/svg+xml' || (file.type === 'image/png' && file.size < 250 * 1024)) {
        resolve(rawDataUrl);
        return;
      }

      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }

        // Preserve transparency for PNG logos if resized
        if (file.type === 'image/png') {
          ctx.clearRect(0, 0, targetW, targetH);
          ctx.drawImage(img, 0, 0, targetW, targetH);
          resolve(canvas.toDataURL('image/png'));
        } else {
          ctx.drawImage(img, 0, 0, targetW, targetH);
          resolve(canvas.toDataURL('image/jpeg', quality));
        }
      };
      img.onerror = () => resolve(rawDataUrl);
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Reads a PDF or image document attachment into a data URL.
 */
export function readAttachmentFile(
  file: File,
  maxBytes = 4 * 1024 * 1024
): Promise<{ name: string; mimeType: string; dataUrl: string }> {
  return new Promise((resolve, reject) => {
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const isImage = file.type.startsWith('image/');
    if (!isPdf && !isImage) {
      reject(new Error('Please select a PDF document or image file.'));
      return;
    }

    if (isImage) {
      readImageFileAsDataUrl(file, { maxDimension: 1400, quality: 0.82 })
        .then((dataUrl) =>
          resolve({
            name: file.name,
            mimeType: file.type || 'image/jpeg',
            dataUrl,
          })
        )
        .catch(reject);
      return;
    }

    if (file.size > maxBytes) {
      reject(new Error('PDF file size must be under 4 MB.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read document file.'));
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Unexpected file read result.'));
        return;
      }
      resolve({
        name: file.name,
        mimeType: 'application/pdf',
        dataUrl: reader.result,
      });
    };
    reader.readAsDataURL(file);
  });
}

const AUDIO_EXTENSIONS = ['.mp3', '.wav', '.ogg', '.m4a', '.aac', '.webm'];

/**
 * Reads an audio recording file (MP3, WAV, M4A, OGG, AAC, WebM) into a data URL for upload.
 */
export function readAudioFile(
  file: File,
  maxBytes = 10 * 1024 * 1024
): Promise<{ name: string; mimeType: string; dataUrl: string }> {
  return new Promise((resolve, reject) => {
    const lowerName = file.name.toLowerCase();
    const isAudioMime = file.type.startsWith('audio/');
    const hasAudioExt = AUDIO_EXTENSIONS.some((ext) => lowerName.endsWith(ext));

    if (!isAudioMime && !hasAudioExt) {
      reject(new Error('Please select a valid audio file (MP3, WAV, M4A, OGG, or AAC).'));
      return;
    }

    if (file.size > maxBytes) {
      reject(new Error('Audio recording file size must be under 10 MB.'));
      return;
    }

    const inferredMime =
      file.type ||
      (lowerName.endsWith('.wav')
        ? 'audio/wav'
        : lowerName.endsWith('.ogg')
        ? 'audio/ogg'
        : lowerName.endsWith('.m4a')
        ? 'audio/mp4'
        : lowerName.endsWith('.aac')
        ? 'audio/aac'
        : lowerName.endsWith('.webm')
        ? 'audio/webm'
        : 'audio/mpeg');

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read audio recording file.'));
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Unexpected file read result.'));
        return;
      }
      resolve({
        name: file.name,
        mimeType: inferredMime,
        dataUrl: reader.result,
      });
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Builds a shareable direct deep-link URL targeting a clean public route, item ID, and optional language.
 */
export function buildShareUrl(tab: PublicTab, itemId: string, lang?: Language): string {
  if (typeof window === 'undefined') return '';
  const routePath = TAB_TO_PATH[tab] || '/';
  const url = new URL(`${window.location.origin}${routePath}`);
  url.searchParams.set('item', itemId);
  if (lang === 'ta') {
    url.searchParams.set('lang', 'ta');
  }
  return url.toString();
}

/**
 * Shares an individual notice, exam result, achievement, or gallery album via native Web Share API
 * with automatic clipboard copy fallback.
 */
export async function sharePortalItem(params: {
  tab: PublicTab;
  itemId: string;
  title: string;
  text?: string;
  lang?: Language;
}): Promise<'shared' | 'copied' | 'failed'> {
  const url = buildShareUrl(params.tab, params.itemId, params.lang);
  if (!url) return 'failed';

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: params.title,
        text: params.text || params.title,
        url,
      });
      return 'shared';
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return 'shared';
      }
      // Fall through to clipboard copy if share sheet fails or is restricted
    }
  }

  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      return 'copied';
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = url;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied ? 'copied' : 'failed';
  } catch {
    return 'failed';
  }
}

/**
 * Ensures dynamically uploaded/external image URLs bypass stale browser caches on reload
 * while leaving inline data:/blob: URLs, signed URLs, and bundled /src/assets files untouched.
 */
export function resolveFreshAssetUrl(
  rawUrl: string | undefined,
  cacheVersion?: string | number
): string {
  const value = rawUrl ? rawUrl.trim() : '';
  if (!value) return '';
  if (
    value.startsWith('data:') ||
    value.startsWith('blob:') ||
    value.startsWith('/src/assets/') ||
    value.startsWith('/assets/')
  ) {
    return value;
  }

  const version = cacheVersion ? String(cacheVersion).trim() : '';
  if (!version) return value;

  if (
    value.includes('X-Amz-Signature=') ||
    value.includes('Signature=') ||
    value.includes('GoogleAccessId=')
  ) {
    return value;
  }

  try {
    const base = typeof window !== 'undefined' ? window.location.origin : 'https://localhost';
    const parsed = new URL(value, base);
    parsed.searchParams.set('_v', version);
    if (value.startsWith('/')) {
      return `${parsed.pathname}${parsed.search}${parsed.hash}`;
    }
    return parsed.toString();
  } catch {
    const sep = value.includes('?') ? '&' : '?';
    return `${value}${sep}_v=${encodeURIComponent(version)}`;
  }
}



