async function test() {
  const url = 'https://www.instagram.com/p/DBkX2g1t9rF/';
  const res = await fetch('https://api.cobalt.tools/', {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36',
      'Origin': 'https://cobalt.tools',
      'Referer': 'https://cobalt.tools/',
    },
    body: JSON.stringify({
      url: url,
    })
  });
  console.log(res.status);
  const text = await res.text();
  console.log(text);
}
test();
