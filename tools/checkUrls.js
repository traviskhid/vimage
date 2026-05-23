const urls = [
  'https://www.instagram.com/reel/DTI50iCjX1m/?igsh=YTJxNWN4ZWp1ODNr',
  'https://snapchat.com/t/Q6dLK6z2'
];

const fetchUrl = (url) => `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
const metas = (html, regex) => {
  const m = html.match(regex);
  return m ? m[1] : null;
};

(async () => {
  for (const url of urls) {
    try {
      console.log('URL:', url);
      const res = await fetch(fetchUrl(url), {
        headers: { 'User-Agent': 'Mozilla/5.0' },
      });
      console.log('Status:', res.status);
      if (!res.ok) {
        console.log('Failed to fetch page');
        continue;
      }
      const html = await res.text();
      console.log('Length:', html.length);
      console.log('og:video:', metas(html, /<meta[^>]*property="og:video"[^>]*content="([^"]*)"/i));
      console.log('og:image:', metas(html, /<meta[^>]*property="og:image"[^>]*content="([^"]*)"/i));
      console.log('video_url:', metas(html, /"video_url":"([^"]*)"/i));
      console.log('-----');
    } catch (e) {
      console.error('Error fetching', url, e && e.message ? e.message : e);
    }
  }
})();
