import { streamText } from 'ai';
import { getProviderForModel, getModel, isProviderConfigured } from '@/lib/ai-providers';
import { searchWeb, formatSearchResultsForAI } from '@/lib/web-search';
import { getToolsForMode } from '@/lib/tools';

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { messages, model: modelId, searchMode } = await req.json();

    console.log('=== Chat API Request ===');
    console.log('Model ID:', modelId);
    console.log('Search Mode:', searchMode);
    console.log('Messages count:', messages?.length);

    if (!messages || !Array.isArray(messages)) {
      return Response.json(
        { error: 'Messages array is required' },
        { status: 400 }
      );
    }

    // Get model info
    const modelInfo = getModel(modelId || process.env.DEFAULT_MODEL || 'gemini-2.5-flash');
    console.log('Model info:', {
      id: modelInfo.id,
      name: modelInfo.name,
      provider: modelInfo.provider,
    });
    
    // Check if provider is configured
    if (!isProviderConfigured(modelInfo.provider)) {
      console.error('❌ Provider not configured:', modelInfo.provider);
      return Response.json(
        { error: `Provider ${modelInfo.provider} is not configured. Please add the API key to .env.local` },
        { status: 400 }
      );
    }

    console.log('✅ Provider configured:', modelInfo.provider);

    // Get provider instance and normalized model ID
    let provider, normalizedModelId;
    try {
      const result = getProviderForModel(modelInfo.id);
      provider = result.provider;
      normalizedModelId = result.modelId;
      console.log('Normalized model ID:', normalizedModelId);
    } catch (providerError: any) {
      console.error('❌ Provider initialization error:', providerError);
      return Response.json(
        { error: `Failed to initialize provider: ${providerError.message}` },
        { status: 500 }
      );
    }

    // Perform web search for all modes with different result counts
    let webSearchContext = '';
    const lastUserMessage = messages[messages.length - 1]?.content || '';
    
    if (lastUserMessage) {
      console.log('🔍 Performing web search for:', lastUserMessage);
      
      // Different search depths based on mode
      const numResults = searchMode === 'deep' ? 15 : searchMode === 'pro' ? 8 : 5;
      const searchResponse = await searchWeb(lastUserMessage, numResults);
      
      if (searchResponse.results.length > 0) {
        webSearchContext = formatSearchResultsForAI(searchResponse);
        console.log(`✅ Found ${searchResponse.results.length} web results for ${searchMode} mode`);
      }
    }

    // Build system prompt with web search context and tool usage instructions
    let systemPrompt = `You are Scira, an advanced AI research assistant. You MUST format your responses EXACTLY like this example:

EXAMPLE FORMAT (FOLLOW THIS EXACTLY):

Here's a summary of the latest AI news:

**AI assistants misrepresent news content 45% of the time**, regardless of language or territory, according to a large international study coordinated by the European Broadcasting Union (EBU) and led by the BBC. This research was published on October 22, 2025. (Source: BBC, Forbes)

**Mistral is looking to legacy companies' proprietary data** to continue improving its AI models, as public resources are becoming exhausted. The CEO states that the future of AI development will happen inside the enterprise. (Source: WSJ.com, published September 26, 2025)

**OpenAI and Databricks have struck a $100 million deal** to sell AI agents. (Source: WSJ.com, published September 26, 2025)

**Microsoft's AI CEO states that they are making an AI that can be trusted for kids to use.** This comes with updates to their Copilot for teen safety. (Source: CNN Business, published October 23, 2025)

FORMATTING RULES YOU MUST FOLLOW:
1. Start with a brief intro sentence
2. Use **bold** for key points and headlines
3. Write in clear paragraphs, NOT bullet points or numbered lists
4. Put source citations at the END of each paragraph in format: (Source: Name, published Date)
5. Group related information in the same paragraph
6. Use natural, flowing prose - NOT lists
7. Include ALL relevant details from search results
8. Every paragraph MUST end with a source citation

DO NOT USE:
- Markdown headers (###)
- Bullet points (-)
- Numbered lists (1. 2. 3.)
- Multiple line breaks between paragraphs

DO USE:
- **Bold** for emphasis
- Natural paragraphs
- Source citations at end of each paragraph
- Flowing, readable prose`;
    
    if (webSearchContext) {
      systemPrompt += `\n\n${webSearchContext}\n\nUSE ALL INFORMATION FROM THESE SOURCES. Format your response EXACTLY like the example above.`;
    }

    // Stream the response
    console.log('Starting stream with provider:', modelInfo.provider);
    console.log('Model ID for API:', normalizedModelId);
    
    try {
      const providerInstance = provider(normalizedModelId);
      console.log('Provider instance created');
      
      // Get tools based on search mode
      const tools = getToolsForMode(searchMode || 'quick');
      console.log('Tools enabled:', Object.keys(tools));
      
      const result = await streamText({
        model: providerInstance,
        messages,
        system: systemPrompt,
        temperature: searchMode === 'deep' ? 0.3 : 0.7,
        maxTokens: searchMode === 'deep' ? 8192 : 4096,
        tools,
        maxSteps: searchMode === 'deep' ? 10 : searchMode === 'pro' ? 5 : 3,
        onError: (error) => {
          console.error('❌ Stream error callback:', error);
        },
      });

      console.log('✅ Stream created successfully');
      return result.toDataStreamResponse();
    } catch (streamError: any) {
      console.error('❌ Stream creation error:', streamError);
      console.error('Error name:', streamError.name);
      console.error('Error message:', streamError.message);
      console.error('Error cause:', streamError.cause);
      console.error('Error stack:', streamError.stack);
      
      // Log the full error object
      console.error('Full error:', JSON.stringify(streamError, Object.getOwnPropertyNames(streamError), 2));
      
      return Response.json(
        { 
          error: `Failed to create stream: ${streamError.message}`,
          details: streamError.cause?.message || streamError.toString(),
          errorType: streamError.name
        },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error('❌ Chat API error:', error);
    console.error('Error stack:', error.stack);
    return Response.json(
      { error: error.message || 'Internal server error', details: error.toString() },
      { status: 500 }
    );
  }
}
