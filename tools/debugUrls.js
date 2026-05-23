const urls = [
  'https://www.instagram.com/reel/DTI50iCjX1m/?igsh=YTJxNWN4ZWp1ODNr',
  'https://snapchat.com/t/Q6dLK6z2'
];

const fetchUrl = (url) => `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;

const find = (html, regex, name) => {
  const m = html.match(regex);
  console.log(name + ':', m ? m[1].slice(0, 300) : null);
};

(async () => {
  for (const url of urls) {
    try {
      console.log('===', url, '===');
      const res = await fetch(fetchUrl(url), {
        headers: { 'User-Agent': 'Mozilla/5.0' },
      });
      console.log('Status:', res.status);
      const html = await res.text();
      find(html, /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i, 'JSON-LD');
      find(html, /window\._sharedData\s*=\s*(\{[\s\S]*?\})<\//i, 'window._sharedData');
      find(html, /window\.__additionalDataLoaded\('[^']+',\s*(\{[\s\S]*?\})\);/i, 'window.__additionalDataLoaded');
      find(html, /window\.__INITIAL_STATE__\s*=\s*(\{[\s\S]*?\})<\//i, 'window.__INITIAL_STATE__');
      find(html, /<meta[^>]*property="og:video"[^>]*content="([^"]*)"/i, 'og:video');
      find(html, /<meta[^>]*property="og:image"[^>]*content="([^"]*)"/i, 'og:image');
      find(html, /"video_url":"([^"]*)"/i, 'video_url');
      find(html, /"display_url":"([^"]*)"/i, 'display_url');
      find(html, /"video_versions":\[([\s\S]*?)\]/i, 'video_versions');
      find(html, /<title>([^<]*)<\/title>/i, 'title');
      console.log('\n');
    } catch (e) {
      console.error('Error fetching', url, e.message);
    }
  }
})();
