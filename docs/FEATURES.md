# Elucidate Features

A comprehensive AI-powered search engine with advanced capabilities.

## 🔍 Search Modes

### Quick Mode

Fast answers with essential tools:

- Web search (5 sources)
- Real-time weather
- Calculator
- Currency converter
- Date & time

### Pro Mode

Balanced search with advanced features:

- Web search (8 sources)
- Academic paper search
- YouTube video search
- URL content extraction
- Stock information
- Movie/TV search
- News search
- Translation
- All Quick mode tools

### Deep Research Mode

Comprehensive research with all tools:

- Web search (15 sources)
- Reddit discussions
- Code execution
- Location search
- All Pro mode tools
- Multi-step reasoning (up to 10 steps)

## 🛠️ Available Tools

### Core Search & Information

#### Web Search

- Powered by Exa AI
- Neural search for better relevance
- English-only results
- Source citations

#### URL Content Extraction

- Extract content from any URL
- Analyze web pages
- Get summaries

#### Academic Search

- Search arXiv, Google Scholar, PubMed
- Get paper abstracts
- Research citations

#### YouTube Search

- Find relevant videos
- Get video metadata
- Captions and timestamps

### Financial Tools

#### Stock Information

- Real-time stock prices
- Price charts
- Market data
- Change percentages

#### Currency Converter

- Real-time exchange rates
- 150+ currencies
- Historical data

### Entertainment & Media

#### Movie/TV Search

- Powered by OMDb (free)
- IMDb ratings and reviews
- Cast and director information
- Release dates and awards
- Plot summaries

#### News Search

- Latest news articles
- Category filtering
- Multiple sources
- Last 7 days

### Productivity Tools

#### Weather Information

- Current conditions (powered by wttr.in - no API key needed)
- Temperature, humidity
- Wind speed
- Feels like temperature
- Visibility

#### Translation

- 100+ languages
- Auto-detect source
- Powered by LibreTranslate

#### Calculator

- Mathematical expressions
- Safe evaluation
- Instant results

#### Date & Time

- Current date/time
- Timezone support
- Multiple formats

#### Code Execution

- JavaScript evaluation
- Safe sandbox
- Math operations
- Data processing

### Social & Community

#### Reddit Search

- Search discussions
- Time range filtering
- Community insights
- Powered by Tavily

### Location Services

#### Location Search

- Find places
- Get coordinates
- Address lookup
- Powered by Google Maps

## 🤖 AI Models

### Fast Models

- Gemini 2.5 Flash
- GPT-4o Mini
- Claude 3.5 Haiku

### Balanced Models

- GPT-5
- GPT-4o
- Claude Sonnet 4.5
- Gemini 2.5 Pro

### Advanced Models

- Claude Opus 4.1
- o1 Preview

### Reasoning Models

- o1
- o1 Mini

## 🔧 Setup Requirements

### Required APIs

1. **Google AI** (Gemini models) - Free tier available
2. **AWS Bedrock** (Claude models) - Pay per use
3. **GitHub Models** (OpenAI models) - Free for developers
4. **Exa AI** (Web search) - 1,000 free searches/month

### Optional APIs

1. **Tavily** - Reddit search (free tier available)
2. **OMDb** - Movie/TV data (free - 1,000 requests/day, uses demo key if not configured)
3. **Google Maps** - Location services (free tier: $200 credit/month)

## 📊 Usage Examples

### Quick Search

```
"What's the weather in Tokyo?"
"Convert 100 USD to EUR"
"Calculate 15% of 250"
```

### Pro Search

```
"Find recent research papers on quantum computing"
"What are the best sci-fi movies of 2024?"
"Get stock price for AAPL"
"Search YouTube for Next.js tutorials"
```

### Deep Research

```
"Analyze the impact of AI on healthcare with sources"
"Compare electric vehicle technologies from multiple sources"
"Research climate change solutions with academic papers"
```

## 🎯 Key Features

1. **Multi-Provider AI**: Switch between different AI models
2. **RAG Integration**: Real-time web search for current information
3. **Tool Calling**: AI automatically uses appropriate tools
4. **Source Citations**: All information includes sources
5. **Streaming Responses**: Real-time answer generation
6. **Dark Theme**: Modern, eye-friendly interface
7. **Responsive Design**: Works on all devices

## 🚀 Performance

- **Quick Mode**: ~2-5 seconds response time
- **Pro Mode**: ~5-10 seconds with tools
- **Deep Mode**: ~10-30 seconds for comprehensive research

## 🔒 Privacy & Security

- No data storage (stateless)
- API keys stored securely in environment variables
- No user tracking
- Open source code

## 📝 Limitations

- Free tier API limits apply
- Some tools require API keys
- Code execution is sandboxed (limited functionality)
- Translation quality depends on LibreTranslate
- Stock data is delayed (not real-time trading data)

## 🔄 Future Features

- [ ] Image generation
- [ ] Voice input/output
- [ ] PDF analysis
- [ ] Multi-language UI
- [ ] User accounts & history
- [ ] Custom tool creation
- [ ] API access
- [ ] Mobile apps
