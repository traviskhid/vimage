/**
 * Official Cobalt v10 API documentation: https://github.com/imputnet/cobalt/blob/main/docs/api.md
 */

// List of public Cobalt instances to try if one is down or blocks us
const COBALT_INSTANCES = [
  'https://cobalt.kwiatekit.com/',
  'https://cobalt.uncensored.app/',
  'https://cobalt-api.peppe8o.com/',
  'https://api.cobalt.tools/',
];

export interface CobaltResponse {
  status: 'tunnel' | 'redirect' | 'picker' | 'error' | 'local-processing';
  url?: string;
  picker?: Array<{
    type: 'photo' | 'video' | 'gif';
    url: string;
    thumb?: string;
  }>;
  text?: string;
}

/**
 * Universal fetcher for Cobalt API (v10)
 */
export const fetchFromCobalt = async (url: string, isAudioOnly: boolean = false): Promise<CobaltResponse> => {
  let lastError = null;

  for (const instance of COBALT_INSTANCES) {
    try {
      console.log(`Trying Cobalt instance: ${instance}`);
      const response = await fetch(instance, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: url,
          videoQuality: '1080',
          audioFormat: 'mp3',
          downloadMode: isAudioOnly ? 'audio' : 'auto',
          filenameStyle: 'basic',
        }),
      });

      const data = await response.json();

      if (data.status === 'error') {
        throw new Error(data.text || 'Cobalt API error');
      }

      return data;
    } catch (error) {
      console.warn(`Cobalt instance ${instance} failed:`, error);
      lastError = error;
      continue; // Try next instance
    }
  }

  throw lastError || new Error('All Cobalt instances failed');
};
