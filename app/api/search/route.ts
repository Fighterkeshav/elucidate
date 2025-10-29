import { streamText, convertToUIMessageStream } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createAmazonBedrock } from '@ai-sdk/amazon-bedrock';
import { webSearchTool } from '@/lib/tools/web-search';
import { retrieveTool } from '@/lib/tools/retrieve';

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { messages, model, id } = await req.json();

    console.log('🔍 Search API:', { model, messageCount: messages.length, chatId: id });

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

When users ask questions:
1. Use web_search tool to find current, accurate information
2. Use retrieve tool to get detailed content from specific URLs
3. Always cite your sources with proper formatting
4. Provide comprehensive, well-researched answers
5. For current events, always search the web first

Current date: ${new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })}

IMPORTANT: When you use tools, explain what you're doing and why.`,
      tools: {
        web_search: webSearchTool(),
        retrieve: retrieveTool(),
      },
      maxSteps: 5,
      toolChoice: 'auto',
      onStepFinish: (step) => {
        console.log('Step finished:', {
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
    console.error('Search API error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Failed to process request' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}
