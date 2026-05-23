async function test() {
  const url = 'https://www.instagram.com/p/DBkX2g1t9rF/';
  try {
    const res = await fetch(`https://dlpanda.com/ig?url=${encodeURIComponent(url)}`);
    const html = await res.text();
    const videoMatch = html.match(/<video[^>]*src="([^"]*)"/);
    const imageMatch = html.match(/<img[^>]*src="([^"]*)"/);
    console.log('Video:', videoMatch ? videoMatch[1] : null);
  } catch (e) {
    console.error(e);
  }
}
test();
