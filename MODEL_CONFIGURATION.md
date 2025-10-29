# Model Configuration Guide

Configure which AI models to use for each search mode in Elucidate.

## Environment Variables

Add these to your `.env.local` file:

```env
# Quick Search - Fast, simple queries
QUICK_SEARCH_MODEL=google/gemini-2.0-flash-exp:free

# Pro Search - Advanced reasoning and analysis
PRO_SEARCH_MODEL=us.anthropic.claude-3-5-sonnet-20241022-v2:0

# Deep Research - Comprehensive research reports
DEEP_SEARCH_MODEL=o1-preview

# Default model (fallback)
DEFAULT_MODEL=google/gemini-2.0-flash-exp:free
```

## Available Models by Category

### ⚡ Fast Models (for Quick Search)

**OpenRouter:**
- `google/gemini-2.0-flash-exp:free` - Lightning fast, free
- `meta-llama/llama-3.3-70b-instruct` - Open source, fast

**GitHub Models:**
- `gpt-4o-mini` - Fast and efficient

**AWS Bedrock:**
- `us.anthropic.claude-3-5-haiku-20241022-v1:0` - Quick responses

**Google:**
- `gemini-1.5-flash` - Fast and efficient

### ⚖️ Balanced Models (for Pro Search)

**AWS Bedrock:**
- `us.anthropic.claude-3-5-sonnet-20241022-v2:0` - Highly capable (Recommended)

**GitHub Models:**
- `gpt-4o` - Best overall

**Google:**
- `gemini-1.5-pro` - Long context (2M tokens)

**Mistral:**
- `mistral-large-latest` - Powerful

### 🚀 Advanced Models (for Deep Research)

**GitHub Models:**
- `o1-preview` - Advanced reasoning (Recommended)
- `o1-mini` - Fast reasoning

**AWS Bedrock:**
- `anthropic.claude-3-opus-20240229-v1:0` - Most capable

**Google:**
- `gemini-2.0-flash-exp` - Experimental

### 🧠 Reasoning Models

**GitHub Models:**
- `o1-mini` - Fast reasoning
- `o1-preview` - Deep reasoning

**OpenRouter:**
- `deepseek/deepseek-chat` - Deep reasoning
- `qwen/qwen-2.5-72b-instruct` - Strong reasoning

## Recommended Configurations

### Budget-Friendly (Free/Low Cost)

```env
QUICK_SEARCH_MODEL=google/gemini-2.0-flash-exp:free
PRO_SEARCH_MODEL=gpt-4o-mini
DEEP_SEARCH_MODEL=gpt-4o
```

**Requirements:**
- OpenRouter API key (free tier)
- GitHub token (free)

### Best Performance

```env
QUICK_SEARCH_MODEL=gemini-1.5-flash
PRO_SEARCH_MODEL=us.anthropic.claude-3-5-sonnet-20241022-v2:0
DEEP_SEARCH_MODEL=o1-preview
```

**Requirements:**
- Google API key
- AWS Bedrock access
- GitHub token

### Balanced

```env
QUICK_SEARCH_MODEL=google/gemini-2.0-flash-exp:free
PRO_SEARCH_MODEL=us.anthropic.claude-3-5-sonnet-20241022-v2:0
DEEP_SEARCH_MODEL=anthropic.claude-3-opus-20240229-v1:0
```

**Requirements:**
- OpenRouter API key
- AWS Bedrock access

## Provider-Specific Model IDs

### GitHub Models (via OpenAI SDK)
- `gpt-4o`
- `gpt-4o-mini`
- `o1-preview`
- `o1-mini`

### AWS Bedrock
- `us.anthropic.claude-3-5-sonnet-20241022-v2:0`
- `us.anthropic.claude-3-5-haiku-20241022-v1:0`
- `anthropic.claude-3-opus-20240229-v1:0`

### OpenRouter
- `google/gemini-2.0-flash-exp:free`
- `meta-llama/llama-3.3-70b-instruct`
- `deepseek/deepseek-chat`
- `qwen/qwen-2.5-72b-instruct`

### Google (Direct)
- `gemini-2.0-flash-exp`
- `gemini-1.5-pro`
- `gemini-1.5-flash`

### Mistral (Direct)
- `mistral-large-latest`
- `mistral-small-latest`

## How It Works

1. **Search Mode Selection**: User selects Quick, Pro, or Deep Research
2. **Model Lookup**: System checks environment variable for that mode
3. **Fallback**: If not set, uses default model for that mode
4. **Provider Detection**: System automatically detects which provider to use based on model ID

## Testing Your Configuration

After setting up your models, test each search mode:

1. **Quick Search**: Ask "What is 2+2?"
2. **Pro Search**: Ask "Explain quantum computing"
3. **Deep Research**: Ask "Write a comprehensive report on AI safety"

## Troubleshooting

**Model not found error:**
- Check that the model ID is correct
- Verify the provider is configured (API key set)
- Make sure the model is available in your region (for Bedrock)

**Slow responses:**
- Try a faster model for that search mode
- Check your internet connection
- Verify API rate limits

**Cost concerns:**
- Use free models: Gemini (OpenRouter), GitHub Models
- Set budget limits in provider dashboards
- Monitor usage in provider consoles

## Tips

1. **Start with free models** to test the system
2. **Upgrade gradually** as you need more capability
3. **Mix providers** to optimize cost and performance
4. **Monitor usage** to avoid unexpected charges
5. **Test different models** to find what works best for your use case

## Support

For issues or questions:
- Check provider documentation
- Review API key permissions
- Verify model availability in your region
- Check rate limits and quotas
