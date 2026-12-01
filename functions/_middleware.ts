import { KV_SCHOOL_DATA_KEY, injectOpenGraphMeta, resolveOpenGraphMeta } from '../shared/openGraph';
import { PagesContext } from './api/_auth';

const STATIC_ASSET_EXT_RE =
  /\.(js|mjs|css|map|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|eot|json|mp3|wav|ogg|m4a|aac|webm|pdf|txt|xml)$/i;

export async function onRequest(context: PagesContext): Promise<Response> {
  const method = context.request.method.toUpperCase();
  const url = new URL(context.request.url);

  if (
    (method !== 'GET' && method !== 'HEAD') ||
    url.pathname === '/api' ||
    url.pathname.startsWith('/api/') ||
    STATIC_ASSET_EXT_RE.test(url.pathname)
  ) {
    return context.next();
  }

  const response = await context.next();
  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  if (!contentType.includes('text/html')) {
    return response;
  }

  const headers = new Headers(response.headers);
  headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
  headers.set('Pragma', 'no-cache');
  headers.set('Expires', '0');
  headers.set('CDN-Cache-Control', 'no-store');
  headers.set('Cloudflare-CDN-Cache-Control', 'no-store');

  if (method === 'HEAD') {
    return new Response(null, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }

  const html = await response.text();
  if (!html.includes('</head>')) {
    return new Response(html, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }

  let schoolDataJson: string | null = null;
  if (context.env.SCHOOL_KV) {
    try {
      schoolDataJson = await context.env.SCHOOL_KV.get(KV_SCHOOL_DATA_KEY);
    } catch {
      schoolDataJson = null;
    }
  }

  const meta = resolveOpenGraphMeta({
    requestUrl: context.request.url,
    schoolDataJson,
    headers: context.request.headers,
  });
  const rewrittenHtml = injectOpenGraphMeta(html, meta);

  headers.delete('content-length');
  headers.delete('content-range');
  headers.set('Content-Type', 'text/html; charset=utf-8');

  return new Response(rewrittenHtml, {
    status: response.status === 206 ? 200 : response.status,
    statusText: response.status === 206 ? 'OK' : response.statusText,
    headers,
  });
}
