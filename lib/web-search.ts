// Web search functionality using Exa API
export interface SearchResult {
  title: string;
  url: string;
  snippet: string;
  publishedDate?: string;
  author?: string;
  score?: number;
}

export interface WebSearchResponse {
  results: SearchResult[];
  query: string;
}

// Calculate relevance score based on multiple factors
function calculateRelevanceScore(result: SearchResult, query: string): number {
  let score = result.score || 0.5;
  
  // Boost score for query terms in title
  const queryTerms = query.toLowerCase().split(' ').filter(t => t.length > 2);
  const titleLower = result.title.toLowerCase();
  const matchingTerms = queryTerms.filter(term => titleLower.includes(term)).length;
  score += (matchingTerms / queryTerms.length) * 0.2;
  
  // Boost for recent content (if date available)
  if (result.publishedDate) {
    const daysOld = (Date.now() - new Date(result.publishedDate).getTime()) / (1000 * 60 * 60 * 24);
    if (daysOld < 7) score += 0.15;
    else if (daysOld < 30) score += 0.1;
    else if (daysOld < 90) score += 0.05;
  }
  
  // Boost for quality domains
  const qualityDomains = ['reuters.com', 'bbc.com', 'nytimes.com', 'wsj.com', 'bloomberg.com', 'nature.com', 'science.org'];
  const domain = new URL(result.url).hostname.replace('www.', '');
  if (qualityDomains.some(d => domain.includes(d))) {
    score += 0.1;
  }
  
  return Math.min(score, 1.0);
}

// Ensure domain diversity in results
function diversifySources(results: SearchResult[], maxPerDomain: number = 2): SearchResult[] {
  const domainCounts = new Map<string, number>();
  const diversified: SearchResult[] = [];
  
  for (const result of results) {
    const domain = new URL(result.url).hostname.replace('www.', '');
    const count = domainCounts.get(domain) || 0;
    
    if (count < maxPerDomain) {
      diversified.push(result);
      domainCounts.set(domain, count + 1);
    }
  }
  
  return diversified;
}

export async function searchWeb(query: string, numResults: number = 10): Promise<WebSearchResponse> {
  const exaKey = process.env.EXA_API_KEY;
  const tavilyKey = process.env.TAVILY_API_KEY;
  
  if (!exaKey && !tavilyKey) {
    console.warn('No search API keys configured');
    return { results: [], query };
  }

  try {
    const results: SearchResult[] = [];

    // Use Exa for comprehensive search with dates
    if (exaKey) {
      try {
        const Exa = (await import('exa-js')).default;
        const exa = new Exa(exaKey);
        
        const exaResults = await exa.searchAndContents(query, {
          type: 'auto',
          numResults: Math.ceil(numResults * 0.6), // 60% from Exa
          useAutoprompt: true,
          text: { maxCharacters: 800 }, // More content
          includeDomains: [
            'reuters.com',
            'bbc.com',
            'cnn.com',
            'theverge.com',
            'techcrunch.com',
            'arstechnica.com',
            'wired.com',
            'nytimes.com',
            'wsj.com',
            'bloomberg.com',
            'forbes.com',
            'medium.com',
            'venturebeat.com',
            'zdnet.com',
            'engadget.com',
          ],
        });

        for (const result of exaResults.results) {
          // Filter out non-English
          const text = (result.title || '') + (result.text || '');
          const hasNonLatinChars = /[\u3000-\u303f\u3040-\u309f\u30a0-\u30ff\uff00-\uff9f\u4e00-\u9faf\u3400-\u4dbf]/.test(text);
          if (hasNonLatinChars) continue;

          results.push({
            title: result.title || '',
            url: result.url || '',
            snippet: result.text || '',
            publishedDate: result.publishedDate,
            author: result.author,
            score: result.score,
          });
        }
      } catch (error) {
        console.error('Exa search error:', error);
      }
    }

    // Use Tavily for recent news and additional sources (always use if available)
    if (tavilyKey) {
      try {
        const response = await fetch('https://api.tavily.com/search', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            api_key: tavilyKey,
            query,
            search_depth: 'advanced',
            max_results: Math.ceil(numResults * 0.4), // 40% from Tavily
            include_answer: false,
            include_raw_content: false,
            include_domains: [],
            exclude_domains: [],
          }),
        });

        if (response.ok) {
          const data = await response.json();
          
          for (const result of data.results || []) {
            // Avoid duplicates
            if (results.some(r => r.url === result.url)) continue;

            // Filter out non-English
            const text = (result.title || '') + (result.content || '');
            const hasNonLatinChars = /[\u3000-\u303f\u3040-\u309f\u30a0-\u30ff\uff00-\uff9f\u4e00-\u9faf\u3400-\u4dbf]/.test(text);
            if (hasNonLatinChars) continue;

            results.push({
              title: result.title || '',
              url: result.url || '',
              snippet: result.content || '',
              publishedDate: result.published_date,
              author: undefined,
              score: result.score,
            });
          }
        }
      } catch (error) {
        console.error('Tavily search error:', error);
      }
    }

    // Calculate relevance scores for all results
    results.forEach(result => {
      result.score = calculateRelevanceScore(result, query);
    });
    
    // Sort by relevance score (highest first)
    results.sort((a, b) => (b.score || 0) - (a.score || 0));
    
    // Ensure domain diversity (max 2 results per domain)
    const diversified = diversifySources(results, 2);
    
    // Return top N results based on search mode
    return { results: diversified.slice(0, numResults), query };
  } catch (error) {
    console.error('Web search error:', error);
    return { results: [], query };
  }
}

// Format search results for AI context
export function formatSearchResultsForAI(searchResponse: WebSearchResponse): string {
  if (searchResponse.results.length === 0) {
    return '';
  }

  const formattedResults = searchResponse.results
    .map((result, index) => {
      let formatted = `[${index + 1}] ${result.title}\n`;
      formatted += `Source: ${new URL(result.url).hostname}\n`;
      formatted += `URL: ${result.url}\n`;
      
      if (result.publishedDate) {
        // Format date nicely
        const date = new Date(result.publishedDate);
        const formattedDate = date.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
        formatted += `Published: ${formattedDate}\n`;
      }
      
      if (result.author) {
        formatted += `Author: ${result.author}\n`;
      }
      
      formatted += `\nContent: ${result.snippet}\n`;
      return formatted;
    })
    .join('\n---\n\n');

  return `# Web Search Results for: "${searchResponse.query}"\n\nFound ${searchResponse.results.length} sources:\n\n${formattedResults}`;
}
