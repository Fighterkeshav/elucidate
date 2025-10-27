# Setup Guide

## Quick Start

### 1. Install Dependencies

```bash
cd frontend-next
npm install
```

### 2. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env.local
```

Edit `.env.local` and add at least one API key:

```env
# Minimum setup - just add one of these:
OPENAI_API_KEY=sk-your-key-here
# OR
ANTHROPIC_API_KEY=sk-ant-your-key-here
# OR
GOOGLE_API_KEY=your-key-here
```

### 3. Run Development Server

```bash
npm run dev
```

Open http://localhost:5173

## Supported AI Providers

### OpenAI (Recommended)
- **Models**: GPT-4o, GPT-4o Mini, GPT-4 Turbo, GPT-3.5 Turbo
- **Get API Key**: https://platform.openai.com/api-keys
- **Install**: Already included

```bash
npm install @ai-sdk/openai
```

### Anthropic Claude
- **Models**: Claude 3.5 Sonnet, Claude 3.5 Haiku, Claude 3 Opus
- **Get API Key**: https://console.anthropic.com/
- **Install**:

```bash
npm install @ai-sdk/anthropic
```

### Google Gemini
- **Models**: Gemini 2.0 Flash, Gemini 1.5 Pro, Gemini 1.5 Flash
- **Get API Key**: https://aistudio.google.com/app/apikey
- **Install**:

```bash
npm install @ai-sdk/google
```

### Mistral AI
- **Models**: Mistral Large, Mistral Small, Pixtral Large
- **Get API Key**: https://console.mistral.ai/
- **Install**:

```bash
npm install @ai-sdk/mistral
```

### OpenRouter (Access Many Models)
- **Models**: 200+ models including GPT-4, Claude, Llama, DeepSeek, Qwen
- **Get API Key**: https://openrouter.ai/keys
- **Install**:

```bash
npm install @openrouter/ai-sdk-provider
```

## Optional: Web Search with Exa AI

For research queries with cited sources:

1. Get API key: https://exa.ai/
2. Add to `.env.local`:

```env
EXA_API_KEY=your-exa-key-here
```

## Installation Options

### Option 1: Install All Providers (Recommended)

```bash
npm install @ai-sdk/openai @ai-sdk/anthropic @ai-sdk/google @ai-sdk/mistral @openrouter/ai-sdk-provider
```

### Option 2: Install Only What You Need

Just OpenAI:
```bash
npm install @ai-sdk/openai
```

Just Anthropic:
```bash
npm install @ai-sdk/anthropic
```

Just Google:
```bash
npm install @ai-sdk/google
```

## Troubleshooting

### "Module not found" errors

If you see errors like `Can't resolve '@ai-sdk/anthropic'`, you need to install that provider:

```bash
npm install @ai-sdk/anthropic
```

Or install all providers at once:

```bash
npm install @ai-sdk/openai @ai-sdk/anthropic @ai-sdk/google @ai-sdk/mistral @openrouter/ai-sdk-provider
```

### "Provider not configured" errors

Make sure you've added the API key to `.env.local`:

```env
OPENAI_API_KEY=sk-your-actual-key-here
```

Restart the dev server after adding keys:

```bash
# Stop the server (Ctrl+C)
npm run dev
```

### Hydration errors

These are usually harmless during development. If they persist, try:

```bash
rm -rf .next
npm run dev
```

## Production Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Docker

```bash
docker build -t elucidate .
docker run -p 5173:5173 --env-file .env.local elucidate
```

### Manual

```bash
npm run build
npm start
```

## Features

- ✅ Multiple AI providers (OpenAI, Anthropic, Google, Mistral, OpenRouter)
- ✅ Streaming responses
- ✅ Dark/Light mode
- ✅ Model selector
- ✅ Markdown rendering
- ✅ Responsive design
- ✅ No separate backend needed

## Next Steps

1. Add your API keys to `.env.local`
2. Install provider SDKs you want to use
3. Run `npm run dev`
4. Start chatting!

## Getting API Keys

- **OpenAI**: https://platform.openai.com/api-keys
- **Anthropic**: https://console.anthropic.com/
- **Google**: https://aistudio.google.com/app/apikey
- **Mistral**: https://console.mistral.ai/
- **OpenRouter**: https://openrouter.ai/keys
- **Exa AI**: https://exa.ai/
