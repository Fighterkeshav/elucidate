// Simple test endpoint to verify streaming works
import { streamText } from 'ai';
import { createOpenRouter } from '@openrouter/ai-sdk-provider';

export const maxDuration = 30;

export async function GET() {
  try {
    const openrouter = createOpenRouter({
      apiKey: process.env.OPENROUTER_API_KEY,
    });

    const result = streamText({
      model: openrouter('google/gemini-2.0-flash-exp:free'),
      messages: [
        { role: 'user', content: 'Say "Hello from Elucidate!" and nothing else.' }
      ],
    });

    return result.toDataStreamResponse();
  } catch (error: any) {
    console.error('Test stream error:', error);
    return Response.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
