const instances = [
  'https://cobalt.api.vanyia.ru/',
  'https://cobalt.lucas.sh/',
  'https://cobalt-api.peppe8o.com/',
  'https://co.wuk.sh/',
  'https://api.cobalt.tools/api/json'
];

async function test() {
  for (const instance of instances) {
    try {
      console.log('Testing', instance);
      const res = await fetch(instance, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: 'https://www.instagram.com/p/DBkX2g1t9rF/' })
      });
      const data = await res.json();
      console.log(instance, data.status);
      if (data.status === 'success' || data.url || data.status === 'tunnel' || data.status === 'redirect') {
         console.log('WORKED:', instance);
      }
    } catch(e) {
      console.log('FAILED:', instance, e.message);
    }
  }
}
test();
