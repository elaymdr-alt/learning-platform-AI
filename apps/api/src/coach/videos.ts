/**
 * "Learn with video": three YouTube videos for a topic.
 *
 * With `LPA_YOUTUBE_API_KEY` it uses the official Data API (free daily quota). Without a key
 * it reads YouTube's public search page. Both can fail (quota, markup change, offline), so
 * the result always carries a plain search link and says which source answered; it never
 * invents a video.
 */
export interface Video {
  readonly id: string;
  readonly title: string;
  readonly channel: string;
  readonly duration: string;
  readonly url: string;
}

export interface VideoResult {
  readonly query: string;
  readonly videos: readonly Video[];
  readonly search_url: string;
  readonly source: 'api' | 'page' | 'none';
}

type Fetch = typeof fetch;

const searchUrl = (q: string): string => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
const watchUrl = (id: string): string => `https://www.youtube.com/watch?v=${id}`;

interface Runs {
  readonly runs?: readonly { readonly text?: string }[];
  readonly simpleText?: string;
}
const text = (value: Runs | undefined): string => value?.simpleText ?? value?.runs?.map((r) => r.text ?? '').join('') ?? '';

/** Walks ytInitialData collecting `videoRenderer` nodes in page order. */
function collect(node: unknown, out: Video[], limit: number): void {
  if (out.length >= limit || node === null || typeof node !== 'object') return;
  const record = node as Record<string, unknown>;
  const renderer = record['videoRenderer'] as Record<string, unknown> | undefined;
  if (renderer !== undefined && typeof renderer['videoId'] === 'string') {
    const id = renderer['videoId'];
    out.push({
      id,
      title: text(renderer['title'] as Runs),
      channel: text(renderer['ownerText'] as Runs),
      duration: text(renderer['lengthText'] as Runs),
      url: watchUrl(id),
    });
    return;
  }
  for (const value of Object.values(record)) collect(value, out, limit);
}

async function fromPage(query: string, fetchImpl: Fetch): Promise<Video[]> {
  const response = await fetchImpl(`${searchUrl(query)}&hl=fa`, {
    headers: { 'accept-language': 'fa,en;q=0.8', 'user-agent': 'Mozilla/5.0' },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) return [];
  const html = await response.text();
  const match = /var ytInitialData = (\{.+?\});<\/script>/s.exec(html);
  if (match === null) return [];
  const out: Video[] = [];
  collect(JSON.parse(match[1] as string), out, 3);
  return out.filter((v) => v.title !== '');
}

async function fromApi(query: string, key: string, fetchImpl: Fetch): Promise<Video[]> {
  const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=3&relevanceLanguage=fa&q=${encodeURIComponent(query)}&key=${encodeURIComponent(key)}`;
  const response = await fetchImpl(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) return [];
  const body = (await response.json()) as {
    items?: { id?: { videoId?: string }; snippet?: { title?: string; channelTitle?: string } }[];
  };
  return (body.items ?? [])
    .filter((i) => typeof i.id?.videoId === 'string')
    .map((i) => ({
      id: i.id?.videoId as string,
      title: i.snippet?.title ?? '',
      channel: i.snippet?.channelTitle ?? '',
      duration: '',
      url: watchUrl(i.id?.videoId as string),
    }));
}

export async function findVideos(
  topic: string,
  options: { readonly apiKey?: string; readonly fetchImpl?: Fetch } = {},
): Promise<VideoResult> {
  const fetchImpl = options.fetchImpl ?? fetch;
  // Persian first; the topic itself may already be Persian.
  const query = /[؀-ۿ]/.test(topic) ? topic : `آموزش ${topic}`;
  const base = { query, search_url: searchUrl(query) };
  try {
    if (options.apiKey !== undefined && options.apiKey !== '') {
      const videos = await fromApi(query, options.apiKey, fetchImpl);
      if (videos.length > 0) return { ...base, videos, source: 'api' };
    }
    const videos = await fromPage(query, fetchImpl);
    if (videos.length > 0) return { ...base, videos, source: 'page' };
    // Nothing in Persian: try the English topic once.
    if (query !== topic) {
      const english = await fromPage(topic, fetchImpl);
      if (english.length > 0) return { ...base, videos: english, source: 'page' };
    }
  } catch {
    // network or markup failure: fall through to the honest search link
  }
  return { ...base, videos: [], source: 'none' };
}
