const fs = require('fs');

const normalize = (src) => {
  if (!src) return src;
  let s = src.replace(/&amp;/g, '&').trim();
  if (s.startsWith('//')) s = 'https:' + s;
  return s;
};

function parseInstagramHtml(html) {
  // JSON-LD
  const ldMatch = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i);
  if (ldMatch && ldMatch[1]) {
    try {
      const ld = JSON.parse(ldMatch[1].trim());
      if (ld && ld.video && (ld.video.contentUrl || ld.video.url)) {
        const mediaUrl = normalize(ld.video.contentUrl || ld.video.url);
        return { title: ld.name || 'Instagram Video', thumbnail: ld.thumbnailUrl || mediaUrl, media: mediaUrl, type: 'video' };
      }
      if (ld && (ld.image || ld.image?.url)) {
        const mediaUrl = normalize(ld.image.url || (Array.isArray(ld.image) ? ld.image[0] : ld.image));
        return { title: ld.name || 'Instagram Image', thumbnail: mediaUrl, media: mediaUrl, type: 'image' };
      }
    } catch (e) {}
  }

  // window._sharedData
  const sharedMatch = html.match(/window\._sharedData\s*=\s*(\{[\s\S]*?\})<\//i) || html.match(/window\.__additionalDataLoaded\('[^']+',\s*(\{[\s\S]*?\})\);/i);
  if (sharedMatch && sharedMatch[1]) {
    try {
      const shared = JSON.parse(sharedMatch[1]);
      const findMedia = (obj) => {
        if (!obj || typeof obj !== 'object') return null;
        if (obj.video_url || obj.display_url || obj.display_resources) return obj;
        for (const k of Object.keys(obj)) {
          const v = obj[k];
          const found = findMedia(v);
          if (found) return found;
        }
        return null;
      };
      const mediaObj = findMedia(shared);
      if (mediaObj) {
        if (mediaObj.video_url) {
          const mediaUrl = normalize(mediaObj.video_url);
          return { title: 'Instagram Video', thumbnail: mediaObj.display_url || mediaObj.thumbnail_src || mediaUrl, media: mediaUrl, type: 'video'};
        }
        if (mediaObj.display_resources || mediaObj.display_url) {
          const images = mediaObj.display_resources ? mediaObj.display_resources.map(r => normalize(r.src || r.display_url || r)) : [normalize(mediaObj.display_url)];
          return { title: 'Instagram Image', thumbnail: images[0], images, type: 'image' };
        }
      }
    } catch (e) {}
  }

  // Meta tags
  const ogVideo = html.match(/<meta[^>]*property="og:video"[^>]*content="([^"]*)"/i) || html.match(/<meta[^>]*name="video"[^>]*content="([^"]*)"/i);
  const ogImage = html.match(/<meta[^>]*property="og:image"[^>]*content="([^"]*)"/i);
  if (ogVideo && ogVideo[1]) {
    const mediaUrl = normalize(ogVideo[1]);
    return { title: 'Instagram Video', thumbnail: ogImage ? normalize(ogImage[1]) : mediaUrl, media: mediaUrl, type: 'video' };
  }
  if (ogImage && ogImage[1]) {
    const mediaUrl = normalize(ogImage[1]);
    return { title: 'Instagram Image', thumbnail: mediaUrl, media: mediaUrl, type: 'image' };
  }

  // Fallback tags
  const videoMatch = html.match(/<video[^>]*src="([^"]*)"/i) || html.match(/<source[^>]*src="([^"]*)"/i) || html.match(/<a[^>]*href="([^"]*)"[^>]*>Download Video<\/a>/i);
  const imageMatch = html.match(/<img[^>]*src="([^"]*)"/i) || html.match(/<a[^>]*href="([^"]*)"[^>]*>Download Photo<\/a>/i);
  const thumbMatch = html.match(/poster="([^"]*)"/i);

  const isUiImage = (src) => !src || src.includes('dlpanda.com') || src.includes('logo');

  if (videoMatch && videoMatch[1] && !isUiImage(videoMatch[1])) {
    const mediaUrl = normalize(videoMatch[1]);
    return { title: 'Instagram Video', thumbnail: thumbMatch ? normalize(thumbMatch[1]) : mediaUrl, media: mediaUrl, type: 'video' };
  }
  if (imageMatch && imageMatch[1] && !isUiImage(imageMatch[1])) {
    const mediaUrl = normalize(imageMatch[1]);
    return { title: 'Instagram Image', thumbnail: mediaUrl, media: mediaUrl, type: 'image' };
  }

  return null;
}

function parseSnapchatHtml(html) {
  const meta = (regex) => {
    const m = html.match(regex);
    return m && m[1] ? normalize(m[1]) : null;
  };
  const ogVideo = meta(/<meta[^>]*property="og:video"[^>]*content="([^"]*)"/i) || meta(/<meta[^>]*property="og:video:secure_url"[^>]*content="([^"]*)"/i) || meta(/<meta[^>]*name="twitter:player:stream"[^>]*content="([^"]*)"/i);
  const ogImage = meta(/<meta[^>]*property="og:image"[^>]*content="([^"]*)"/i) || meta(/<meta[^>]*name="twitter:image"[^>]*content="([^"]*)"/i);
  if (ogVideo) return { title: 'Snapchat Video', thumbnail: ogImage || ogVideo, media: ogVideo, type: 'video' };
  if (ogImage) return { title: 'Snapchat Image', thumbnail: ogImage, media: ogImage, type: 'image' };

  const ldMatch = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i);
  if (ldMatch && ldMatch[1]) {
    try {
      const ld = JSON.parse(ldMatch[1]);
      if (ld && ld.video && (ld.video.contentUrl || ld.video.url)) {
        const v = normalize(ld.video.contentUrl || ld.video.url);
        return { title: ld.name || 'Snapchat Video', thumbnail: ld.thumbnailUrl || v, media: v, type: 'video' };
      }
      if (ld && (ld.image || ld.image?.url)) {
        const img = normalize(ld.image.url || (Array.isArray(ld.image) ? ld.image[0] : ld.image));
        return { title: ld.name || 'Snapchat Image', thumbnail: img, media: img, type: 'image' };
      }
    } catch (e) {}
  }

  return null;
}

function detectPlatform(html) {
  if (html.includes('instagram.com') || html.includes('instagr')) return 'instagram';
  if (html.includes('snapchat.com') || html.includes('Snapchat')) return 'snapchat';
  return 'unknown';
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error('Usage: node tools/parseHtml.js <file1.html> [file2.html ...]');
    process.exit(1);
  }

  for (const file of args) {
    try {
      const html = fs.readFileSync(file, 'utf8');
      const platform = detectPlatform(html);
      let result = null;
      if (platform === 'instagram') result = parseInstagramHtml(html);
      else if (platform === 'snapchat') result = parseSnapchatHtml(html);
      else {
        // try both
        result = parseInstagramHtml(html) || parseSnapchatHtml(html);
      }
      console.log('File:', file);
      console.log('Detected platform:', platform);
      console.log('Result:', JSON.stringify(result, null, 2));
    } catch (e) {
      console.error('Error reading', file, e.message);
    }
  }
}

main();
