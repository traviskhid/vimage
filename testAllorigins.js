async function test() {
  const url = 'https://www.instagram.com/p/DBkX2g1t9rF/';
  try {
    const res = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(url)}`);
    const data = await res.json();
    const html = data.contents;
    const videoMatch = html.match(/"video_url":"(.*?)"/) || html.match(/property="og:video" content="(.*?)"/);
    console.log('Video:', videoMatch ? videoMatch[1] : null);
  } catch (e) {
    console.error(e);
  }
}
test();
