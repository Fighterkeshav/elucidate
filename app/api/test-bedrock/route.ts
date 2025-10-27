// Test endpoint to verify Bedrock configuration
import { getProviderForModel } from '@/lib/ai-providers';

export async function GET() {
  try {
    console.log('=== Testing Bedrock Configuration ===');
    
    // Check environment variables
    const config = {
      region: process.env.AWS_REGION,
      hasAccessKey: !!process.env.AWS_ACCESS_KEY_ID,
      hasSecretKey: !!process.env.AWS_SECRET_ACCESS_KEY,
      accessKeyPrefix: process.env.AWS_ACCESS_KEY_ID?.substring(0, 8),
    };
    
    console.log('Config:', config);
    
    // Try to initialize provider
    const modelId = 'anthropic.claude-3-5-sonnet-20241022-v2:0';
    console.log('Testing model:', modelId);
    
    const { provider, modelId: normalizedId } = getProviderForModel(modelId);
    console.log('Provider initialized successfully');
    console.log('Normalized model ID:', normalizedId);
    
    return Response.json({
      success: true,
      config,
      modelId: normalizedId,
      message: 'Bedrock configuration is valid',
    });
  } catch (error: any) {
    console.error('❌ Bedrock test failed:', error);
    return Response.json({
      success: false,
      error: error.message,
      stack: error.stack,
    }, { status: 500 });
  }
}
