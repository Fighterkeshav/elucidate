import { tool } from 'ai';
import { z } from 'zod';
import Exa from 'exa-js';

const extractDomain = (url: string | null | undefined): string => {
  if (!url || typeof url !== 'string') return '';
  const urlPattern = /^https?:\/\/([^/?#]+)(?:[/?#]|$)/i;
  return url.match(urlPattern)?.[1] || url;
};

const cleanTitle = (title: string): string => {
  return title
    .replace(/\[.*?\]/g, '') // Remove [content]
    .replace(/\(.*?\)/g, '') // Remove (content)
    .replace(/\s+/g, ' ') // Replace multiple spaces with single space
    .trim();
};

const deduplicateByDomainAndUrl = <T extends { url: string }>(items: T[]): T[] => {
  const seenDomains = new Set<string>();
  const seenUrls = new Set<string>();

  return items.filter((item) => {
    const domain = extractDomain(item.url);
    const isNewUrl = !seenUrls.has(item.url);
    const isNewDomain = !seenDomains.has(domain);

    if (isNewUrl && isNewDomain) {
      seenUrls.add(item.url);
      seenDomains.add(domain);
      return true;
    }
    return false;
  });
};

// Exa search strategy
export async function searchWithExa(
  queries: string[],
  options: {
    maxResults: number[];
    topics: ('general' | 'news')[];
    quality: ('default' | 'best')[];
  },
) {
  const exa = new Exa(process.env.EXA_API_KEY || '');

  const searchPromises = queries.map(async (query, index) => {
    const currentTopic = options.topics[index] || options.topics[0] || 'general';
    const currentMaxResults = options.maxResults[index] || options.maxResults[0] || 10;
    const currentQuality = options.quality[index] || options.quality[0] || 'default';

    try {
      const searchOptions: any = {
        text: true,
        type: currentQuality === 'best' ? 'neural' : 'auto',
        numResults: currentMaxResults < 10 ? 10 : currentMaxResults,
        livecrawl: 'always',
        useAutoprompt: true,
        category: currentTopic === 'news' ? 'news' : undefined,
      };

      const data = await exa.searchAndContents(query, searchOptions);

      const collectedImages: { url: string; description: string }[] = [];

      const results = data.results.map((result) => {
        if (result.image) {
          collectedImages.push({
            url: result.image,
            description: cleanTitle(result.title || result.text?.substring(0, 100) + '...' || ''),
          });
        }

        return {
          url: result.url,
          title: cleanTitle(result.title || ''),
          content: (result.text || '').substring(0, 1000),
          snippet: (result.text || '').substring(0, 300),
          published_date: currentTopic === 'news' && result.publishedDate ? result.publishedDate : undefined,
          author: result.author || undefined,
        };
      });

      const images = deduplicateByDomainAndUrl(collectedImages);

      return {
        query,
        results: deduplicateByDomainAndUrl(results),
        images: images.filter((img) => img.url && img.description),
      };
    } catch (error) {
      console.error(`Exa search error for query "${query}":`, error);
      return {
        query,
        results: [],
        images: [],
      };
    }
  });

  const searchResults = await Promise.all(searchPromises);
  return { searches: searchResults };
}

export function webSearchTool() {
  return tool({
    description: `Search the web for information with multiple queries. Use this tool to find current, accurate information.
    
    CRITICAL RULES:
    - Always include date/time context in search queries for current events
    - Use 3-5 queries for comprehensive results
    - For current events: include "latest", "${new Date().getFullYear()}", "today", "current", "recent"
    - For time-sensitive topics: "newest", "updated", "${new Date().getFullYear()}"
    - Examples: "latest AI news ${new Date().getFullYear()}", "current stock prices today"
    `,
    parameters: z.object({
      queries: z
        .array(z.string())
        .min(1)
        .max(5)
        .describe('Array of 1-5 search queries. Use multiple queries for comprehensive results.'),
      maxResults: z
        .array(z.number().min(5).max(15))
        .optional()
        .describe('Maximum results per query. Default is 10.'),
      topics: z
        .array(z.enum(['general', 'news']))
        .optional()
        .describe('Topic type per query. Use "news" for current events.'),
      quality: z
        .array(z.enum(['default', 'best']))
        .optional()
        .describe('Search quality. Use "best" only when necessary (slower).'),
    }),
    execute: async ({ queries, maxResults, topics, quality }) => {
      console.log('🔍 Web Search:', { queries, maxResults, topics, quality });

      // Fill in defaults
      const finalMaxResults = maxResults || new Array(queries.length).fill(10);
      const finalTopics = topics || new Array(queries.length).fill('general');
      const finalQuality = quality || new Array(queries.length).fill('default');

      return await searchWithExa(queries, {
        maxResults: finalMaxResults as number[],
        topics: finalTopics as ('general' | 'news')[],
        quality: finalQuality as ('default' | 'best')[],
      });
    },
  });
}
