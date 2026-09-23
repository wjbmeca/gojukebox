import { CobaltResponse } from '../types';

const COBALT_INSTANCES = [
  'https://api.cobalt.tools',
  'https://cobalt-api.kwiatekmiki.com',
  'https://co.wuk.sh',
];

export async function downloadWithCobalt(
  url: string,
  options: { audioOnly?: boolean; quality?: string } = {}
): Promise<CobaltResponse> {
  const { audioOnly = true, quality = 'max' } = options;

  for (const instance of COBALT_INSTANCES) {
    try {
      const res = await fetch(`${instance}/`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url,
          downloadMode: audioOnly ? 'audio' : 'auto',
          audioFormat: 'mp3',
          filenameStyle: 'basic',
          disableMetadata: false,
        }),
      });

      if (!res.ok) continue;

      const data = await res.json();

      if (data.status === 'tunnel' || data.status === 'redirect' || data.status === 'stream') {
        return {
          status: 'success',
          url: data.url || data.tunnel,
          filename: data.filename,
        };
      }

      if (data.status === 'error') {
        return { status: 'error', error: data.error?.code || data.text || 'Unknown error' };
      }
    } catch {
      continue;
    }
  }

  return { status: 'error', error: 'All Cobalt instances failed' };
}

export async function searchYouTube(query: string, limit = 8): Promise<any[]> {
  try {
    const res = await fetch(
      `https://pipedapi.kavin.rocks/search?q=${encodeURIComponent(query)}&filter=music_songs`
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data.items || []).slice(0, limit).map((item: any) => ({
      id: item.url?.split('v=')[1] || item.url,
      title: item.title,
      artist: item.uploaderName || 'Unknown',
      album: '',
      duration: item.duration || 0,
      uri: item.url?.startsWith('http') ? item.url : `https://youtube.com${item.url}`,
      coverUri: item.thumbnail,
      source: 'youtube' as const,
      addedAt: Date.now(),
    }));
  } catch {
    return [];
  }
}
