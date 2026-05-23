import { fetchFromCobalt } from './cobalt';
import { fetchPageHtml, normalizeMediaUrl } from './publicScraper';

export interface SnapchatMediaData {
  title: string;
  thumbnail: string;
  media?: string;
  type: 'video' | 'image';
}

const parseSnapchatHtml = (html: string): SnapchatMediaData | null => {
  const normalize = normalizeMediaUrl;
  const meta = (regex: RegExp) => {
    const m = html.match(regex);
    return m && m[1] ? normalize(m[1]) : null;
  };

  const ogVideo = meta(/<meta[^>]*property="og:video"[^>]*content="([^"]*)"/i) || meta(/<meta[^>]*property="og:video:secure_url"[^>]*content="([^"]*)"/i) || meta(/<meta[^>]*name="twitter:player:stream"[^>]*content="([^"]*)"/i);
  const ogImage = meta(/<meta[^>]*property="og:image"[^>]*content="([^"]*)"/i) || meta(/<meta[^>]*name="twitter:image"[^>]*content="([^"]*)"/i);
  if (ogVideo) {
    return { title: 'Snapchat Video', thumbnail: ogImage || ogVideo, media: ogVideo, type: 'video' };
  }
  if (ogImage) {
    return { title: 'Snapchat Image', thumbnail: ogImage, media: ogImage, type: 'image' };
  }

  const ldMatch = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i);
  if (ldMatch && ldMatch[1]) {
    try {
      const ld = JSON.parse(ldMatch[1]);
      const queue: any[] = [ld];
      while (queue.length) {
        const node = queue.shift();
        if (!node || typeof node !== 'object') continue;
        if (typeof node.contentUrl === 'string') {
          const v = normalize(node.contentUrl);
          return { title: node.name || 'Snapchat Video', thumbnail: node.thumbnailUrl || ogImage || v, media: v, type: 'video' };
        }
        if (typeof node.secureUrl === 'string') {
          const v = normalize(node.secureUrl);
          return { title: node.name || 'Snapchat Video', thumbnail: node.thumbnailUrl || ogImage || v, media: v, type: 'video' };
        }
        if (typeof node.image === 'string' || (node.image && typeof node.image.url === 'string')) {
          const img = normalize(typeof node.image === 'string' ? node.image : node.image.url);
          return { title: node.name || 'Snapchat Image', thumbnail: img, media: img, type: 'image' };
        }
        if (Array.isArray(node['@graph'])) {
          queue.push(...node['@graph']);
        }
        Object.values(node).forEach((value) => {
          if (typeof value === 'object' && value !== null) queue.push(value);
        });
      }
    } catch (e) {
      // ignore
    }
  }

  return null;
};

/**
 * Fetches Snapchat media metadata with a fallback for web/CORS issues.
 */
export const fetchSnapchatData = async (url: string, isAudioOnly: boolean = false): Promise<SnapchatMediaData> => {
  try {
    // 1. Try Cobalt first
    const data = await fetchFromCobalt(url, isAudioOnly);
    if (data.url) {
      return {
        title: 'Snapchat Post',
        thumbnail: data.url,
        media: data.url,
        type: 'video',
      };
    }
  } catch (error) {
    console.warn('Cobalt failed for Snapchat, trying public page parser fallback...', error);
  }

  // 2. Fallback: Parse the Snapchat page directly via a public HTML proxy
  try {
    console.log('Cobalt failed, trying public page parser fallback...');
    const html = await fetchPageHtml(url);
    const pageData = parseSnapchatHtml(html);
    if (pageData) {
      return pageData;
    }
  } catch (pageError) {
    console.warn('Public page parser fallback failed, trying direct meta-tag fallback...', pageError);
  }

  // 3. Fallback: Parse meta tags directly
  try {
    const fetchUrl = typeof window !== 'undefined' && window.navigator && window.navigator.userAgent?.includes('Mozilla') 
      ? `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`
      : url;

    const response = await fetch(fetchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1'
      }
    });
    
    let html = '';
    if (fetchUrl.includes('allorigins')) {
      const json = await response.json();
      html = json.contents;
    } else {
      html = await response.text();
    }

    const pageData = parseSnapchatHtml(html);
    if (pageData) {
      return pageData;
    }

    throw new Error('Could not find media in Snapchat link.');
  } catch (fallbackError) {
    console.error('All fetch methods failed for Snapchat:', fallbackError);
    throw new Error('Unable to fetch Snapchat data.');
  }
};
