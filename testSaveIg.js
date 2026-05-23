async function test() {
  const url = 'https://www.instagram.com/p/DBkX2g1t9rF/';
  const body = new URLSearchParams();
  body.append('q', url);
  body.append('t', 'media');
  body.append('lang', 'en');

  try {
    const res = await fetch('https://saveig.app/api/ajaxSearch', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
      },
      body: body.toString()
    });
    const text = await res.text();
    console.log(text.substring(0, 500));
  } catch (e) {
    console.error(e);
  }
}
test();
