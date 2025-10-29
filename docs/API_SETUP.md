# API Setup Guide

Complete guide to setting up all API integrations for Elucidate.

## Required APIs

### 1. Google AI (Gemini Models)
**Cost**: Free tier available

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Get API Key"
4. Copy your API key
5. Add to `.env.local`:
   ```
   GOOGLE_API_KEY=your_key_here
   ```

### 2. AWS Bedrock (Claude Models)
**Cost**: Pay per use (~$0.003 per 1K tokens)

1. Create an [AWS Account](https://aws.amazon.com/)
2. Go to AWS Console → IAM
3. Create a new user with Bedrock access
4. Generate access keys
5. Request model access in Bedrock console
6. Add to `.env.local`:
   ```
   AWS_REGION=us-east-1
   AWS_ACCESS_KEY_ID=your_access_key
   AWS_SECRET_ACCESS_KEY=your_secret_key
   ```

### 3. GitHub Models (OpenAI Models)
**Cost**: Free for developers

1. Visit [GitHub Settings → Developer Settings](https://github.com/settings/tokens)
2. Generate a new Personal Access Token (classic)
3. Select scopes: `read:user`, `user:email`
4. Copy the token
5. Add to `.env.local`:
   ```
   GITHUB_TOKEN=github_pat_xxxxx
   ```

### 4. Exa AI (Web Search)
**Cost**: 1,000 free searches/month

1. Visit [Exa.ai](https://exa.ai)
2. Sign up for an account
3. Go to Dashboard → API Keys
4. Copy your API key
5. Add to `.env.local`:
   ```
   EXA_API_KEY=your_key_here
   ```

## Optional APIs

### 5. Tavily (Reddit Search)
**Cost**: Free tier available

1. Visit [Tavily.com](https://tavily.com)
2. Sign up for an account
3. Get your API key from dashboard
4. Add to `.env.local`:
   ```
   TAVILY_API_KEY=your_key_here
   ```

### 6. OMDb (Movie/TV Data) - Optional
**Cost**: Free - 1,000 requests/day

1. Visit [OMDb API](http://www.omdbapi.com/apikey.aspx)
2. Enter your email
3. Activate your key via email
4. Add to `.env.local` (optional - uses demo key if not provided):
   ```
   OMDB_API_KEY=your_key_here
   ```

### 7. Google Maps (Location Services) - Optional
**Cost**: $200 free credit/month

1. Visit [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project
3. Enable "Geocoding API" and "Places API"
4. Go to Credentials → Create API Key
5. Restrict key to your domain (recommended)
6. Add to `.env.local`:
   ```
   GOOGLE_MAPS_API_KEY=your_key_here
   ```

## Complete .env.local Template

```bash
# AI Provider API Keys
GOOGLE_API_KEY=your_google_ai_key
GITHUB_TOKEN=github_pat_xxxxx
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret

# Model Configuration
QUICK_SEARCH_MODEL=gemini-2.5-flash
NEXT_PUBLIC_QUICK_SEARCH_MODEL=gemini-2.5-flash

PRO_SEARCH_MODEL=global.anthropic.claude-haiku-4-5-20251001-v1:0
NEXT_PUBLIC_PRO_SEARCH_MODEL=global.anthropic.claude-haiku-4-5-20251001-v1:0

DEEP_SEARCH_MODEL=gemini-2.5-pro
NEXT_PUBLIC_DEEP_SEARCH_MODEL=gemini-2.5-pro

DEFAULT_MODEL=gemini-2.5-flash
NEXT_PUBLIC_DEFAULT_MODEL=gemini-2.5-flash

# Search & Tools
EXA_API_KEY=your_exa_key
TAVILY_API_KEY=your_tavily_key

# Optional APIs
OMDB_API_KEY=your_omdb_key
GOOGLE_MAPS_API_KEY=your_google_maps_key
```

## API Cost Estimates

### Monthly Usage (1000 queries)

**Required APIs:**
- Google AI: $0 (free tier)
- GitHub Models: $0 (free)
- AWS Bedrock: ~$5-10 (pay per use)
- Exa AI: $0 (within free tier)

**Optional APIs:**
- Tavily: $0 (within free tier)
- OMDb: $0 (free with demo key)
- Google Maps: $0 (within free credit)

**Total Estimated Cost**: $5-10/month for 1000 queries

## Testing Your Setup

After adding API keys, test each integration:

1. **Test AI Models**:
   ```
   Ask: "Hello, can you hear me?"
   ```

2. **Test Web Search**:
   ```
   Ask: "What's the latest news about AI?"
   ```

3. **Test Weather**:
   ```
   Ask: "What's the weather in London?"
   ```

4. **Test Stock Info**:
   ```
   Ask: "What's the current price of Apple stock?"
   ```

5. **Test Currency**:
   ```
   Ask: "Convert 100 USD to EUR"
   ```

6. **Test Movies**:
   ```
   Ask: "Tell me about the movie Inception"
   ```

## Troubleshooting

### API Key Not Working
- Check for extra spaces in `.env.local`
- Restart the development server
- Verify key is active in provider dashboard

### Rate Limit Errors
- Check your usage in provider dashboard
- Upgrade to paid tier if needed
- Implement caching (future feature)

### CORS Errors
- Some APIs require server-side calls only
- Check API documentation for restrictions
- Use proxy if needed

## Security Best Practices

1. **Never commit `.env.local`** to git
2. **Rotate keys regularly** (every 90 days)
3. **Use environment-specific keys** (dev/prod)
4. **Restrict API keys** to your domain
5. **Monitor usage** in provider dashboards
6. **Set spending limits** on paid APIs

## Support

If you encounter issues:
1. Check the [Features Documentation](./FEATURES.md)
2. Review API provider documentation
3. Open an issue on GitHub
4. Join our Discord community
