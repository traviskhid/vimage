const { fetchFromCobalt } = require('./services/cobalt.ts');

async function test() {
  try {
    const res = await fetchFromCobalt('https://www.instagram.com/p/DBkX2g1t9rF/');
    console.log(res);
  } catch (e) {
    console.error(e);
  }
}

test();
