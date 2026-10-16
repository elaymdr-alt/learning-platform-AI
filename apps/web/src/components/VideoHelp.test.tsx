import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { VideoHelp } from './VideoHelp.js';

function json(body: unknown): Response {
  return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
}

function renderHelp() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <VideoHelp topic="مهندسی پرامپت" />
    </QueryClientProvider>,
  );
}

describe('VideoHelp', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('searches only when clicked and lists the videos', async () => {
    const fetchMock = vi.fn(async () =>
      json({
        query: 'q',
        search_url: 'https://www.youtube.com/results?search_query=q',
        source: 'page',
        videos: [{ id: 'a', title: 'ویدیو یک', channel: 'کانال', duration: '10:00', url: 'https://www.youtube.com/watch?v=a' }],
      }),
    );
    vi.stubGlobal('fetch', fetchMock);
    renderHelp();
    expect(fetchMock).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Learn with video' }));
    expect(await screen.findByRole('link', { name: 'ویدیو یک' })).toHaveAttribute('href', 'https://www.youtube.com/watch?v=a');
  });

  it('falls back to a search link when no video is found', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ query: 'q', search_url: 'https://www.youtube.com/results?search_query=q', source: 'none', videos: [] })));
    renderHelp();
    fireEvent.click(screen.getByRole('button', { name: 'Learn with video' }));
    expect(await screen.findByText('No video could be read right now.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Search YouTube' })).toBeInTheDocument();
  });
});
