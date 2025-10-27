// Check what environment variables are loaded
export async function GET() {
  return Response.json({
    QUICK_SEARCH_MODEL: process.env.QUICK_SEARCH_MODEL,
    PRO_SEARCH_MODEL: process.env.PRO_SEARCH_MODEL,
    DEEP_SEARCH_MODEL: process.env.DEEP_SEARCH_MODEL,
    DEFAULT_MODEL: process.env.DEFAULT_MODEL,
    AWS_REGION: process.env.AWS_REGION,
    GOOGLE_API_KEY: process.env.GOOGLE_API_KEY ? 'SET' : 'NOT SET',
  });
}
