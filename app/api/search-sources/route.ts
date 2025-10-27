import { searchWeb } from '@/lib/web-search';
import type { Source } from '@/types';

export async function POST(req: Request) {
  try {
    const { query, numResults = 10 } = await req.json();

    if (!query) {
      return Response.json(
        { error: 'Query is required' },
        { status: 400 }
      );
    }

    const searchResponse = await searchWeb(query, numResults);
    
    // Convert to Source format
    const sources: Source[] = searchResponse.results.map(result => {
      const url = new URL(result.url);
      return {
        title: result.title,
        url: result.url,
        snippet: result.snippet,
        domain: url.hostname.replace('www.', ''),
        favicon: `https://www.google.com/s2/favicons?domain=${url.hostname}&sz=32`,
      };
    });

    return Response.json({
      sources,
      query: searchResponse.query,
    });
  } catch (error: any) {
    console.error('Search sources error:', error);
    return Response.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
