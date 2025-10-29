import { NextRequest } from 'next/server';

export const maxDuration = 120; // Deep research can take longer

// POST /api/motia/research - Call Motia backend for deep research
export async function POST(req: NextRequest) {
  try {
    const { query, maxIterations, model } = await req.json();

    console.log('=== Calling Motia Deep Research ===');
    console.log('Query:', query);
    console.log('Max Iterations:', maxIterations);

    // Call Motia backend
    const motiaUrl = process.env.MOTIA_URL || 'http://localhost:3000';
    const response = await fetch(`${motiaUrl}/research`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query,
        maxIterations: maxIterations || 3,
        model: model || process.env.DEEP_SEARCH_MODEL || 'gemini-2.5-pro',
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('Motia research error:', error);
      return Response.json(
        { error: error.message || 'Motia backend error' },
        { status: response.status }
      );
    }

    const data = await response.json();
    console.log('✅ Motia research completed');
    console.log('Iterations:', data.iterations?.length);
    console.log('Sources:', data.sources?.length);

    return Response.json(data);
  } catch (error: any) {
    console.error('❌ Motia research API error:', error);
    return Response.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
