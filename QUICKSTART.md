# Quick Start - Elucidate

Get started with Elucidate in 3 steps!

## 1. Install Dependencies

```bash
cd frontend-next
npm install
```

## 2. Configure API Keys

Copy the example environment file:

```bash
cp .env.example .env.local
```

Edit `.env.local` and add your API keys:

### Required (at least one):

**Option 1: OpenRouter** (Easiest - 200+ models with one key)
```env
OPENROUTER_API_KEY=sk-or-your-key-here
```
Get key: https://openrouter.ai/keys

**Option 2: Google Gemini** (Free tier available)
```env
GOOGLE_API_KEY=your-key-here
```
Get key: https://aistudio.google.com/app/apikey

### Optional (for more models):

**GitHub Models** (Free OpenAI models)
```env
GITHUB_TOKEN=ghp_your-token-here
```
Get token: https://github.com/settings/tokens
- Create a Personal Access Token (classic)
- No special scopes needed

**AWS Bedrock** (For Claude models)
```env
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-key-here
AWS_SECRET_ACCESS_KEY=your-secret-here
```

## 3. Run

```bash
npm run dev
```

Open http://localhost:5173

## Features

### Search Modes (Like Perplexity)

- **⚡ Quick** - Fast answers for simple questions
- **🎯 Pro** - Advanced search with reasoning
- **🔬 Deep Research** - Comprehensive research reports

### Available Models

Models are organized by capability, not provider:

- **⚡ Fast** - Gemini 2.0 Flash, GPT-4o Mini, Claude Haiku
- **⚖️ Balanced** - GPT-4o, Claude Sonnet, Gemini Pro
- **🚀 Advanced** - Claude Opus, o1 Preview
- **🧠 Reasoning** - o1 Mini, DeepSeek R1, Llama 3.3

## Provider Setup

### OpenRouter (Recommended)
- One key for 200+ models
- Free tier available
- Includes Gemini, Llama, DeepSeek, Qwen

### GitHub Models (Free)
- Free access to GPT-4o, GPT-4o Mini, o1 models
- Just need a GitHub token
- No credit card required

### AWS Bedrock
- Access to Claude models
- Pay-as-you-go pricing
- Requires AWS account

### Google Gemini
- Free tier: 15 requests/minute
- Direct API access
- Fast and efficient

## Troubleshooting

**"Provider not configured"**
- Add the API key to `.env.local`
- Restart the dev server

**"Module not found"**
- Run `npm install`
- Check that all dependencies are installed

**No models showing**
- Make sure at least one provider is configured
- Check that API keys are correct

## Next Steps

1. Try different search modes
2. Switch between models
3. Explore the chat interface

Enjoy! 🚀
