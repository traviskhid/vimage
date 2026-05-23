async function test() {
  const url = 'https://www.instagram.com/p/DBkX2g1t9rF/';
  try {
    const res = await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15'
      }
    });
    const html = await res.text();
    const videoMatch = html.match(/"video_url":"([^"]*)"/) || html.match(/property="og:video" content="([^"]*)"/);
    console.log('Video:', videoMatch ? videoMatch[1] : null);
  } catch (e) {
    console.error(e);
  }
}
test();
