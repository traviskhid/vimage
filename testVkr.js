async function test() {
  const url = 'https://www.instagram.com/p/DBkX2g1t9rF/';
  try {
    const res = await fetch(`https://api.vkrdownloader.co/server?vkr=${encodeURIComponent(url)}`);
    const data = await res.json();
    console.log(data);
  } catch (e) {
    console.error(e);
  }
}
test();
