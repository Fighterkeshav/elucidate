import { NextRequest } from 'next/server';

export const maxDuration = 60;

// POST /api/motia/chat - Call Motia backend for chat
export async function POST(req: NextRequest) {
  try {
    const { messages, model, searchMode } = await req.json();

    console.log('=== Calling Motia Backend ===');
    console.log('Model:', model);
    console.log('Search Mode:', searchMode);
    console.log('Messages:', messages.length);

    // Call Motia backend
    const motiaUrl = process.env.MOTIA_URL || 'http://localhost:3000';
    const response = await fetch(`${motiaUrl}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages,
        model: model || process.env.DEFAULT_MODEL || 'gemini-2.5-flash',
        searchMode: searchMode || 'quick',
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('Motia error:', error);
      return Response.json(
        { error: error.message || 'Motia backend error' },
        { status: response.status }
      );
    }

    const data = await response.json();
    console.log('✅ Motia response received');
    console.log('Response:', data.response?.substring(0, 100));
    console.log('Sources:', data.sources?.length);

    // Return in the format the frontend expects
    return Response.json({
      response: data.response,
      sources: data.sources || [],
    });
  } catch (error: any) {
    console.error('❌ Motia API error:', error);
    return Response.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
