# Web Search Setup with Exa AI

This app uses Exa AI for web search to provide up-to-date information and RAG (Retrieval-Augmented Generation) capabilities.

## Getting Started

### 1. Get an Exa API Key

1. Visit [https://exa.ai](https://exa.ai)
2. Sign up for a free account
3. Navigate to your dashboard
4. Copy your API key

### 2. Configure the API Key

Add your Exa API key to `.env.local`:

```bash
EXA_API_KEY=your_actual_api_key_here
```

### 3. How It Works

#### Search Modes

- **Quick Mode**: Searches 5 web sources for fast, current answers
- **Pro Mode**: Searches 8 web sources with deeper analysis
- **Deep Mode**: Searches 15 web sources for comprehensive research

#### RAG Implementation

For all search modes:

1. Your query is sent to Exa AI for web search
2. Relevant web pages are retrieved and summarized
3. The AI model receives both your query and the web search results
4. The AI generates a response using both its knowledge and the current web data
5. Sources are cited in the response

### 4. Features

- **Neural Search**: Uses Exa's neural search for better relevance
- **Auto-prompt**: Automatically optimizes search queries
- **Source Citations**: AI cites sources with URLs
- **Fresh Data**: Access to current information beyond AI training cutoff

### 5. Optional: Disable Web Search

If you don't want to use web search, simply leave `EXA_API_KEY` empty or remove it. The app will work fine without it, using only AI knowledge.

## API Limits

Free tier typically includes:
- 1,000 searches per month
- Rate limits apply

Check [Exa's pricing page](https://exa.ai/pricing) for current limits.
