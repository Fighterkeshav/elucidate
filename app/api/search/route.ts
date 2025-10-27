// Web search API using Exa AI (optional)
// This provides cited sources for research queries

export const maxDuration = 30;

interface ExaSearchResult {
  title: string;
  url: string;
  text: string;
  score: number;
}

export async function POST(req: Request) {
  try {
    const { query, numResults = 5 } = await req.json();

    if (!query) {
      return Response.json(
        { error: 'Query is required' },
        { status: 400 }
      );
    }

    const exaApiKey = process.env.EXA_API_KEY;
    
    if (!exaApiKey) {
      return Response.json(
        { error: 'Exa API key not configured' },
        { status: 400 }
      );
    }

    // Call Exa AI search API
    const response = await fetch('https://api.exa.ai/search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': exaApiKey,
      },
      body: JSON.stringify({
        query,
        numResults,
        useAutoprompt: true,
        type: 'neural',
        contents: {
          text: true,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Exa API error: ${response.statusText}`);
    }

    const data = await response.json();
    
    // Format results
    const sources = data.results.map((result: ExaSearchResult) => ({
      title: result.title,
      url: result.url,
      snippet: result.text?.substring(0, 200) + '...',
      score: result.score,
    }));

    return Response.json({ sources });
  } catch (error: any) {
    console.error('Search API error:', error);
    return Response.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
