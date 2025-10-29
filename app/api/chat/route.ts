import { streamText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createAmazonBedrock } from '@ai-sdk/amazon-bedrock';
import { webSearchTool } from '@/lib/tools/web-search';
import { retrieveTool } from '@/lib/tools/retrieve';

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { messages, model: requestModel, id } = await req.json();

    // Use default model if not provided
    const model = requestModel || process.env.NEXT_PUBLIC_DEFAULT_MODEL || 'gemini-2.5-flash';

    console.log('🔍 Chat API (NEW SCIRA-STYLE):', { model, messageCount: messages?.length, chatId: id });

    if (!messages || !Array.isArray(messages)) {
      return new Response(
        JSON.stringify({ error: 'Messages array is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Get the appropriate provider
    let aiModel;
    
    if (model.includes('gemini')) {
      const google = createGoogleGenerativeAI({
        apiKey: process.env.GOOGLE_API_KEY,
      });
      aiModel = google(model);
    } else if (model.includes('gpt') || model.includes('o1')) {
      const githubOpenAI = createOpenAI({
        apiKey: process.env.GITHUB_TOKEN,
        baseURL: 'https://models.inference.ai.azure.com',
      });
      const githubModelId = model.startsWith('openai/') ? model : `openai/${model}`;
      aiModel = githubOpenAI(githubModelId);
    } else if (model.includes('claude')) {
      const bedrock = createAmazonBedrock({
        region: process.env.AWS_REGION || 'us-east-1',
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      });
      aiModel = bedrock(model);
    } else {
      // Default to Gemini Flash
      const google = createGoogleGenerativeAI({
        apiKey: process.env.GOOGLE_API_KEY,
      });
      aiModel = google('gemini-2.5-flash');
    }

    const result = streamText({
      model: aiModel,
      messages,
      system: `You are Elucidate, an advanced AI research assistant.

CRITICAL RULES:
1. Use web_search tool to find current, accurate information
2. Use retrieve tool to get detailed content from specific URLs
3. NEVER announce that you're searching or using tools
4. NEVER say "I will search the web" or "Let me search"
5. Just use the tools silently and provide the answer directly
6. Always cite your sources with proper formatting
7. Provide comprehensive, well-researched answers

Current date: ${new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })}

IMPORTANT: Search silently, answer directly. No meta-commentary about searching.`,
      tools: {
        web_search: webSearchTool(),
        retrieve: retrieveTool(),
      },
      maxSteps: 5,
      toolChoice: 'auto',
      onStepFinish: (step) => {
        console.log('✅ Step finished:', {
          stepType: step.stepType,
          toolCalls: step.toolCalls?.length || 0,
          toolResults: step.toolResults?.length || 0,
        });
      },
      onFinish: (event) => {
        console.log('✅ Request completed:', event.finishReason);
      },
      onError: (error) => {
        console.error('❌ Request failed:', error);
      },
    });

    // Convert to UI message stream
    return result.toDataStreamResponse();
  } catch (error: any) {
    console.error('❌ Chat API error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Failed to process request' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}
