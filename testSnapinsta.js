async function test() {
  const url = 'https://www.instagram.com/p/DBkX2g1t9rF/';
  const formData = new FormData();
  formData.append('url', url);
  formData.append('action', 'post');

  try {
    const res = await fetch('https://snapinsta.app/action.php', {
      method: 'POST',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        'Origin': 'https://snapinsta.app',
        'Referer': 'https://snapinsta.app/'
      },
      body: formData
    });
    const text = await res.text();
    console.log(text.substring(0, 500));
    // extract video URL from text
    const videoMatch = text.match(/href=\\"(.*?)\\"/);
    console.log('Match:', videoMatch ? videoMatch[1].replace(/\\/g, '') : 'None');
  } catch (e) {
    console.error(e);
  }
}
test();
