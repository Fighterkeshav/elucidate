# Elucidate - AI Research Assistant

Intelligent AI research assistant built with Next.js 16 and Vercel AI SDK. Access 20+ AI models from multiple providers in one beautiful interface.

## Features

- 🔍 **3 Search Modes**: Quick, Pro, and Deep Research (like Perplexity)
- 🤖 **Multiple AI Providers**: GitHub Models, AWS Bedrock, Google, OpenRouter
- ⚡ **20+ Models**: GPT-4o, Claude 3.5, Gemini 2.0, o1, Llama, DeepSeek
- 🎛️ **Configurable Models**: Set which model to use for each search mode
- 🔄 **Real-time Streaming**: Live AI responses
- 🎨 **Modern Dark UI**: Beautiful, clean interface
- 📝 **Markdown Support**: Rich text formatting
- 🚀 **Next.js 16**: Latest features
- 🔐 **Secure**: API keys server-side only

## Quick Start

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local

# Add at least one API key to .env.local
# OPENROUTER_API_KEY=sk-or-your-key-here

# Configure which models to use (optional)
# QUICK_SEARCH_MODEL=google/gemini-2.0-flash-exp:free
# PRO_SEARCH_MODEL=us.anthropic.claude-3-5-sonnet-20241022-v2:0
# DEEP_SEARCH_MODEL=o1-preview

# Run development server
npm run dev
```

Open http://localhost:5173

See [QUICKSTART.md](./QUICKSTART.md) for detailed setup instructions.  
See [MODEL_CONFIGURATION.md](./MODEL_CONFIGURATION.md) for model configuration guide.

## Supported Models

### OpenRouter (Recommended - One Key, Many Models)
- Gemini 2.0 Flash (Free)
- GPT-4o, Claude 3.5 Sonnet
- Llama 3.3 70B, DeepSeek Chat
- Qwen 2.5 72B, and 200+ more

### OpenAI
- GPT-4o, GPT-4o Mini, GPT-4 Turbo

### Anthropic
- Claude 3.5 Sonnet, Claude 3.5 Haiku

### Google
- Gemini 2.0 Flash, Gemini 1.5 Pro

### Mistral
- Mistral Large, Mistral Small

## Get API Keys

- **OpenRouter**: https://openrouter.ai/keys (Access 200+ models)
- **OpenAI**: https://platform.openai.com/api-keys
- **Anthropic**: https://console.anthropic.com/
- **Google**: https://aistudio.google.com/app/apikey
- **Mistral**: https://console.mistral.ai/

## Tech Stack

- Next.js 16
- Vercel AI SDK
- TypeScript
- Tailwind CSS 4
- Zustand

## License

MIT
