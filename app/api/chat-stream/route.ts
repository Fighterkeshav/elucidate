import { streamText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createAmazonBedrock } from '@ai-sdk/amazon-bedrock';
import { webSearchTool } from '@/lib/tools/web-search';
import { retrieveTool } from '@/lib/tools/retrieve';

export const maxDuration = 60;

// POST /api/chat-stream - Streaming chat with AI SDK tools
export async function POST(req: Request) {
  try {
    const { messages, model } = await req.json();

    console.log('🚀 Chat Stream API:', { model, messageCount: messages.length });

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
3. Always cite your sources
4. Provide comprehensive, well-researched answers

Current date: ${new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })}`,
      tools: {
        web_search: webSearchTool(),
        retrieve: retrieveTool(),
      },
      maxSteps: 5,
      onStepFinish: (step) => {
        console.log('Step finished:', {
          stepType: step.stepType,
          toolCalls: step.toolCalls?.length || 0,
          toolResults: step.toolResults?.length || 0,
        });
      },
    });

    return result.toDataStreamResponse();
  } catch (error: any) {
    console.error('Chat stream error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Failed to process request' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}
