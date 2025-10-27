import { getAvailableProviders } from '@/lib/ai-providers';

export async function GET() {
  try {
    const providers = getAvailableProviders();
    
    return Response.json({
      providers,
      defaultModel: process.env.DEFAULT_MODEL || 'gpt-4o-mini',
      defaultProvider: process.env.DEFAULT_PROVIDER || 'openai',
    });
  } catch (error: any) {
    console.error('Models API error:', error);
    return Response.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
