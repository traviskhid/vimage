async function test() {
  const url = 'https://www.instagram.com/p/DBkX2g1t9rF/';
  const body = new URLSearchParams();
  body.append('recaptchaToken', '');
  body.append('q', url);
  body.append('t', 'media');
  body.append('lang', 'en');

  try {
    const res = await fetch('https://v3.igdownloader.app/api/ajaxSearch', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString()
    });
    const text = await res.text();
    console.log(text);
  } catch (e) {
    console.error(e);
  }
}
test();
