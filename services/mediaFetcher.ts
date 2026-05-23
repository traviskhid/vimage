import { fetchTikTokData } from './tikwm';
import { fetchInstagramData } from './instagram';
import { fetchSnapchatData } from './snapchat';

export interface UnifiedMediaData {
  id: string;
  platform: 'tiktok' | 'instagram' | 'snapchat' | 'unknown';
  type: 'video' | 'image' | 'audio';
  title: string;
  thumbnail: string;
  downloadUrl?: string; // Optional since image posts might only have imageUrls
  imageUrls?: string[]; // Array of image URLs for carousels
  authorName?: string;
  authorAvatar?: string;
}

/**
 * Automatically detects the platform and fetches the media data
 * @param url The link pasted by the user
 * @param isAudioOnly If true, attempts to fetch only the audio
 */
export const fetchMediaInfo = async (inputUrl: string, isAudioOnly: boolean = false): Promise<UnifiedMediaData> => {
  // Normalize URL: strip common tracking params and trim
  const normalizeUrl = (raw: string) => {
    try {
      const u = new URL(raw.trim());
      // remove common tracking params
      ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','fbclid','igshid','_rdr'].forEach(p => u.searchParams.delete(p));
      return u.toString();
    } catch (e) {
      return raw.trim();
    }
  };

  const url = normalizeUrl(inputUrl);

  if (url.includes('tiktok.com')) {
    const data = await fetchTikTokData(url);
    
    const isImagePost = data.images && data.images.length > 0;
    
    return {
      id: data.id,
      platform: 'tiktok',
      type: isAudioOnly ? 'audio' : (isImagePost ? 'image' : 'video'),
      title: data.title,
      thumbnail: data.cover,
      downloadUrl: isAudioOnly ? data.music : (isImagePost ? undefined : data.play),
      imageUrls: isImagePost && !isAudioOnly ? data.images : undefined,
      authorName: data.author.nickname,
      authorAvatar: data.author.avatar,
    };
  } 
  
  // handle various Instagram hostnames (instagram.com, instagr.am)
  if (url.includes('instagram.com') || url.includes('instagr.am')) {
    const data = await fetchInstagramData(url, isAudioOnly);
    return {
      id: url, // Use URL as fallback ID
      platform: 'instagram',
      type: isAudioOnly ? 'audio' : data.type,
      title: data.title,
      thumbnail: data.thumbnail,
      downloadUrl: data.media, // if audio, data.media will contain audio url from cobalt
      imageUrls: data.type === 'image' && data.images && !isAudioOnly ? data.images : undefined,
    };
  }

  if (url.includes('snapchat.com')) {
    const data = await fetchSnapchatData(url, isAudioOnly);
    return {
      id: url,
      platform: 'snapchat',
      type: isAudioOnly ? 'audio' : data.type,
      title: data.title,
      thumbnail: data.thumbnail,
      downloadUrl: data.media,
    };
  }

  throw new Error('Unsupported platform. Please provide a TikTok, Instagram, or Snapchat link.');
};
