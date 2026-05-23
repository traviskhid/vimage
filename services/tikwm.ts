export interface TikTokVideoData {
  id: string;
  title: string;
  cover: string;
  play: string; // Direct link to video (No Watermark)
  wmplay: string; // Video with Watermark
  music: string;
  images?: string[]; // Array of image URLs for photo carousels
  author: {
    nickname: string;
    unique_id: string;
    avatar: string;
  };
}

export interface TikWMResponse {
  code: number;
  msg: string;
  data: TikTokVideoData;
}

const TIKWM_API_URL = 'https://www.tikwm.com/api/';

/**
 * Fetches video metadata and download links from TikWM
 * @param url The TikTok video URL
 */
export const fetchTikTokData = async (url: string): Promise<TikTokVideoData> => {
  try {
    const response = await fetch(`${TIKWM_API_URL}?url=${encodeURIComponent(url)}`);
    const json: TikWMResponse = await response.json();

    if (json.code !== 0) {
      throw new Error(json.msg || 'Failed to fetch video data');
    }

    return json.data;
  } catch (error) {
    console.error('Error fetching TikTok data:', error);
    throw error;
  }
};
