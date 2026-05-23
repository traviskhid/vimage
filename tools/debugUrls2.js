const urls = [
  'https://www.instagram.com/reel/DTI50iCjX1m/?igsh=YTJxNWN4ZWp1ODNr',
  'https://snapchat.com/t/Q6dLK6z2'
];

const proxies = [
  (url) => `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
  (url) => `https://thingproxy.freeboard.io/fetch/${url}`,
  (url) => `https://r.jina.ai/http://${url.replace(/^https?:\/\//, '')}`,
];

const extractJsonLd = (html) => {
  const m = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i);
  if (!m) return null;
  try { return JSON.parse(m[1].trim()); } catch (e) { return null; }
};

const find = (html, regex) => {
  const m = html.match(regex);
  return m ? m[1].slice(0, 500) : null;
};

(async () => {
  for (const url of urls) {
    console.log('===', url, '===');
    for (const proxy of proxies) {
      try {
        const proxyUrl = proxy(url);
        console.log('Proxy:', proxyUrl.slice(0, 80) + (proxyUrl.length > 80 ? '...' : ''));
        const res = await fetch(proxyUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } });
        console.log('Status:', res.status);
        if (!res.ok) continue;
        const html = await res.text();
        console.log('Length:', html.length);
        const jsonLd = extractJsonLd(html);
        console.log('JSON-LD present:', jsonLd ? 'yes' : 'no');
        if (jsonLd) {
          console.log('JSON-LD keys:', Object.keys(jsonLd));
          const v = JSON.stringify(jsonLd).match(/"(contentUrl|url|video_versions|display_url|secure_url)"\s*:\s*"([^"]*)"/g);
          console.log('JSON-LD media candidate matches:', v ? v.slice(0, 10) : []);
        }
        const checks = [
          ['og:video', /<meta[^>]*property="og:video"[^>]*content="([^"]*)"/i],
          ['og:image', /<meta[^>]*property="og:image"[^>]*content="([^"]*)"/i],
          ['video_url', /"video_url":"([^"]*)"/i],
          ['display_url', /"display_url":"([^"]*)"/i],
          ['video_versions', /"video_versions":\[([\s\S]*?)\]/i],
          ['contentUrl', /"contentUrl":"([^"]*)"/i],
          ['secure_url', /"secure_url":"([^"]*)"/i],
          ['preview', /preview\/[^"\s]+/i],
          ['snap', /snap[a-zA-Z0-9_\-:\/\.]+/g],
        ];
        for (const [name, regex] of checks) {
          console.log(name + ':', find(html, regex));
        }
      } catch (e) {
        console.log('Proxy error:', e.message);
      }
      console.log('---');
    }
    console.log('\n');
  }
})();
