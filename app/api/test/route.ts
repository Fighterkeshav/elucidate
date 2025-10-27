// Simple test endpoint to verify API is working
export async function GET() {
  const providers = {
    openai: !!process.env.OPENAI_API_KEY,
    anthropic: !!process.env.ANTHROPIC_API_KEY,
    google: !!process.env.GOOGLE_API_KEY,
    mistral: !!process.env.MISTRAL_API_KEY,
    openrouter: !!process.env.OPENROUTER_API_KEY,
  };

  return Response.json({
    status: 'ok',
    providers,
    defaultModel: process.env.DEFAULT_MODEL,
    defaultProvider: process.env.DEFAULT_PROVIDER,
  });
}
