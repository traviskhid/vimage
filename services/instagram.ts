import { fetchFromCobalt } from './cobalt';
import { fetchPageHtml, normalizeMediaUrl } from './publicScraper';

export interface InstagramMediaData {
  title: string;
  thumbnail: string;
  media?: string;
  images?: string[];
  type: 'video' | 'image';
}

const parseInstagramHtml = (html: string): InstagramMediaData | null => {
  const normalize = normalizeMediaUrl;

  // 1) JSON-LD
  const ldMatch = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i);
  if (ldMatch && ldMatch[1]) {
    try {
      const ld = JSON.parse(ldMatch[1].trim());
      if (ld && ld.video && (ld.video.contentUrl || ld.video.url)) {
        const mediaUrl = normalize(ld.video.contentUrl || ld.video.url);
        return { title: ld.name || 'Instagram Video', thumbnail: ld.thumbnailUrl || mediaUrl, media: mediaUrl, type: 'video' };
      }
      if (ld && (ld.image || ld.image?.url)) {
        const mediaUrl = normalize(ld.image.url || (Array.isArray(ld.image) ? ld.image[0] : ld.image));
        return { title: ld.name || 'Instagram Image', thumbnail: mediaUrl, media: mediaUrl, type: 'image' };
      }
    } catch (e) {
      // ignore JSON parse errors and continue
    }
  }

  // 2) window._sharedData (older Instagram pages)
  const sharedMatch = html.match(/window\._sharedData\s*=\s*(\{[\s\S]*?\})<\//i) || html.match(/window\.__additionalDataLoaded\('[^']+',\s*(\{[\s\S]*?\})\);/i);
  if (sharedMatch && sharedMatch[1]) {
    try {
      const shared = JSON.parse(sharedMatch[1]);
      const findMedia = (obj: any): any => {
        if (!obj || typeof obj !== 'object') return null;
        if (obj.video_url || obj.display_url || obj.display_resources) return obj;
        for (const k of Object.keys(obj)) {
          const found = findMedia(obj[k]);
          if (found) return found;
        }
        return null;
      };
      const mediaObj = findMedia(shared);
      if (mediaObj) {
        if (mediaObj.video_url) {
          const mediaUrl = normalize(mediaObj.video_url);
          return { title: 'Instagram Video', thumbnail: mediaObj.display_url || mediaObj.thumbnail_src || mediaUrl, media: mediaUrl, type: 'video' };
        }
        if (mediaObj.display_resources || mediaObj.display_url) {
          const images = mediaObj.display_resources ? mediaObj.display_resources.map((r: any) => normalize(r.src || r.display_url || r)) : [normalize(mediaObj.display_url)];
          return { title: 'Instagram Image', thumbnail: images[0], images, type: 'image' };
        }
      }
    } catch (e) {
      // ignore
    }
  }

  // 3) Meta tags
  const ogVideo = html.match(/<meta[^>]*property="og:video"[^>]*content="([^"]*)"/i) || html.match(/<meta[^>]*name="video"[^>]*content="([^"]*)"/i);
  const ogImage = html.match(/<meta[^>]*property="og:image"[^>]*content="([^"]*)"/i);
  if (ogVideo && ogVideo[1]) {
    const mediaUrl = normalize(ogVideo[1]);
    return { title: 'Instagram Video', thumbnail: ogImage ? normalize(ogImage[1]) : mediaUrl, media: mediaUrl, type: 'video' };
  }
  if (ogImage && ogImage[1]) {
    const mediaUrl = normalize(ogImage[1]);
    return { title: 'Instagram Image', thumbnail: mediaUrl, media: mediaUrl, type: 'image' };
  }

  // 3b) Instagram video_versions JSON payload
  const videoVersionsMatch = html.match(/"video_versions"\s*:\s*(\[[^\]]*\])/i);
  if (videoVersionsMatch && videoVersionsMatch[1]) {
    try {
      const versions = JSON.parse(videoVersionsMatch[1]);
      if (Array.isArray(versions) && versions.length > 0 && versions[0].url) {
        const mediaUrl = normalize(versions[0].url);
        return { title: 'Instagram Video', thumbnail: ogImage ? normalize(ogImage[1]) : mediaUrl, media: mediaUrl, type: 'video' };
      }
    } catch (e) {
      // ignore malformed JSON
    }
  }

  // 4) Fallback simple tags
  const videoMatch = html.match(/<video[^>]*src="([^\"]*)"/i) || html.match(/<source[^>]*src="([^\"]*)"/i) || html.match(/<a[^>]*href="([^"]*)"[^>]*>Download Video<\/a>/i);
  const imageMatch = html.match(/<img[^>]*src="([^"]*)"/i) || html.match(/<a[^>]*href="([^"]*)"[^>]*>Download Photo<\/a>/i);
  const thumbMatch = html.match(/poster="([^"]*)"/i);

  const isUiImage = (src: string) => !src || src.includes('dlpanda.com') || src.includes('logo');
  if (videoMatch && videoMatch[1] && !isUiImage(videoMatch[1])) {
    const mediaUrl = normalize(videoMatch[1]);
    return { title: 'Instagram Video', thumbnail: thumbMatch ? normalize(thumbMatch[1]) : mediaUrl, media: mediaUrl, type: 'video' };
  }
  if (imageMatch && imageMatch[1] && !isUiImage(imageMatch[1])) {
    const mediaUrl = normalize(imageMatch[1]);
    return { title: 'Instagram Image', thumbnail: mediaUrl, media: mediaUrl, type: 'image' };
  }

  return null;
};

/**
 * Fetches Instagram media metadata with a fallback for web/CORS issues.
 */
export const fetchInstagramData = async (url: string, isAudioOnly: boolean = false): Promise<InstagramMediaData> => {
  try {
    // 1. Try the Cobalt API first (Best for carousels/high quality/audio)
    const data = await fetchFromCobalt(url, isAudioOnly);

    if (data.status === 'picker' && data.picker) {
      return {
        title: 'Instagram Post',
        thumbnail: data.picker[0].url,
        images: data.picker.map(item => item.url),
        type: 'image',
      };
    }

    if (data.url) {
      return {
        title: 'Instagram Post',
        thumbnail: data.url,
        media: data.url,
        type: 'video',
      };
    }
  } catch (error) {
    console.warn('Cobalt failed, trying public page parser fallback...', error);
  }

  // 2. Fallback: Parse the Instagram page directly via a public HTML proxy
  try {
    console.log('Cobalt failed, trying public page parser fallback...');
    const html = await fetchPageHtml(url);
    const pageData = parseInstagramHtml(html);
    if (pageData) {
      return pageData;
    }
  } catch (pageError) {
    console.warn('Public page parser fallback failed, trying DLPanda...', pageError);
  }

  // 3. Fallback: Parse via DLPanda (Highly reliable GET request)
  try {
    console.log('Cobalt failed, trying DLPanda fallback...');
    
    // Use an allorigins proxy if on web to bypass CORS, otherwise fetch directly
    const targetUrl = `https://dlpanda.com/ig?url=${url}`;
    const fetchUrl = typeof window !== 'undefined' && window.navigator && window.navigator.userAgent?.includes('Mozilla') 
      ? `https://api.allorigins.win/get?url=${encodeURIComponent(targetUrl)}`
      : targetUrl;

    const response = await fetch(fetchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      }
    });
    
    let html = '';
    if (fetchUrl.includes('allorigins')) {
      const json = await response.json();
      html = json.contents;
    } else {
      html = await response.text();
    }

    if (!html) throw new Error('Empty response from DLPanda');

    const pageData = parseInstagramHtml(html);
    if (pageData) {
      return pageData;
    }

    throw new Error('Could not find any media in this Instagram link.');
  } catch (fallbackError) {
    console.error('All fetch methods failed:', fallbackError);
    throw new Error('Unable to fetch Instagram data. The post might be private, or the service is temporarily unavailable.');
  }
};
