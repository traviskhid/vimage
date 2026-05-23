async function test() {
  const url = 'https://www.instagram.com/p/DBkX2g1t9rF/embed/captioned/';
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36'
      }
    });
    const html = await res.text();
    const videoMatch = html.match(/"video_url":"(.*?)"/);
    const imageMatch = html.match(/"display_url":"(.*?)"/);
    console.log('Video:', videoMatch ? videoMatch[1].replace(/\\u0026/g, '&') : null);
    console.log('Image:', imageMatch ? imageMatch[1].replace(/\\u0026/g, '&') : null);
  } catch (e) {
    console.error(e);
  }
}
test();
