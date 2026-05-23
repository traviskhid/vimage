async function fetchInstances() {
  try {
    const res = await fetch('https://instances.cobalt.best/api/instances', {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0'
      }
    });
    const text = await res.text();
    console.log(text.substring(0, 500));
  } catch (e) {
    console.error(e);
  }
}
fetchInstances();
