const PUBLIC_PROXY_BASE = 'https://api.allorigins.win/raw?url=';
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';

export const fetchPageHtml = async (url: string): Promise<string> => {
  const fetchUrl = typeof window !== 'undefined' && window.navigator && window.navigator.userAgent?.includes('Mozilla')
    ? `${PUBLIC_PROXY_BASE}${encodeURIComponent(url)}`
    : url;

  const response = await fetch(fetchUrl, {
    headers: {
      'User-Agent': USER_AGENT,
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    },
  });

  if (!response.ok) {
    throw new Error(`Public scraper request failed with status ${response.status}`);
  }

  return await response.text();
};

export const normalizeMediaUrl = (src: string | undefined): string | undefined => {
  if (!src) return undefined;
  let normalized = src.replace(/&amp;/g, '&').trim();
  if (normalized.startsWith('//')) normalized = 'https:' + normalized;
  return normalized;
};
