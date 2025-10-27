// AI Tools for enhanced search capabilities
import { tool } from 'ai';
import { z } from 'zod';

// Web search tool (using Exa)
export const webSearchTool = tool({
  description: 'Search the web for current information on any topic',
  parameters: z.object({
    query: z.string().describe('The search query'),
    numResults: z.number().optional().describe('Number of results to return (default: 10)'),
  }),
  execute: async ({ query, numResults = 10 }) => {
    const { searchWeb } = await import('../web-search');
    const results = await searchWeb(query, numResults);
    return results;
  },
});

// URL content retrieval tool
export const urlContentTool = tool({
  description: 'Extract and analyze content from a specific URL',
  parameters: z.object({
    url: z.string().url().describe('The URL to fetch content from'),
  }),
  execute: async ({ url }) => {
    const apiKey = process.env.EXA_API_KEY;
    if (!apiKey) return { error: 'EXA_API_KEY not configured' };

    try {
      const response = await fetch('https://api.exa.ai/contents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
        },
        body: JSON.stringify({
          ids: [url],
          text: { maxCharacters: 2000 },
        }),
      });

      const data = await response.json();
      return data.results?.[0] || { error: 'No content found' };
    } catch (error) {
      return { error: 'Failed to fetch URL content' };
    }
  },
});

// Academic search tool (using Exa SDK)
export const academicSearchTool = tool({
  description: 'Search academic papers and research with multiple queries for comprehensive results',
  parameters: z.object({
    queries: z.array(z.string())
      .describe('Array of search queries for academic papers. Minimum 1, recommended 3-5 for comprehensive research.')
      .min(1)
      .max(5),
    maxResults: z.array(z.number())
      .optional()
      .describe('Array of maximum results per query. Default is 20 per query.'),
  }),
  execute: async ({ queries, maxResults }: { queries: string[]; maxResults?: number[] }) => {
    const apiKey = process.env.EXA_API_KEY;
    if (!apiKey) return { error: 'EXA_API_KEY not configured' };

    try {
      const Exa = (await import('exa-js')).default;
      const exa = new Exa(apiKey);
      
      console.log('Academic search queries:', queries);
      console.log('Max results:', maxResults);

      const searchPromises = queries.map(async (query, index) => {
        const currentMaxResults = maxResults?.[index] || maxResults?.[0] || 20;
        
        try {
          const result = await exa.searchAndContents(query, {
            type: 'auto',
            numResults: currentMaxResults,
            category: 'research paper',
            summary: {
              query: 'Abstract of the Paper',
            },
          });

          // Remove duplicates and clean up results
          const processedResults = result.results.reduce<typeof result.results>((acc, paper) => {
            if (acc.some((p) => p.url === paper.url) || !paper.summary) return acc;
            
            const cleanSummary = paper.summary.replace(/^Summary:\s*/i, '');
            const cleanTitle = paper.title?.replace(/\s\[.*?\]$/, '');
            
            acc.push({
              ...paper,
              title: cleanTitle || '',
              summary: cleanSummary,
            });
            
            return acc;
          }, []);

          return {
            query,
            results: processedResults,
          };
        } catch (error) {
          console.error(`Academic search error for query "${query}":`, error);
          return {
            query,
            results: [],
          };
        }
      });

      const searches = await Promise.all(searchPromises);
      
      return {
        searches,
        totalResults: searches.reduce((sum, s) => sum + s.results.length, 0),
      };
    } catch (error) {
      console.error('Academic search error:', error);
      return { error: 'Failed to search academic papers' };
    }
  },
});

// YouTube search tool
export const youtubeSearchTool = tool({
  description: 'Search for YouTube videos on a specific topic',
  parameters: z.object({
    query: z.string().describe('The search query for YouTube videos'),
    numResults: z.number().optional().describe('Number of videos to return (default: 5)'),
  }),
  execute: async ({ query, numResults = 5 }) => {
    const apiKey = process.env.EXA_API_KEY;
    if (!apiKey) return { error: 'EXA_API_KEY not configured' };

    try {
      const response = await fetch('https://api.exa.ai/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
        },
        body: JSON.stringify({
          query: `${query} site:youtube.com`,
          numResults,
          type: 'neural',
          contents: {
            text: { maxCharacters: 300 },
          },
        }),
      });

      const data = await response.json();
      return data.results || [];
    } catch (error) {
      return { error: 'Failed to search YouTube' };
    }
  },
});

// Weather tool (using free wttr.in API)
export const weatherTool = tool({
  description: 'Get current weather information for a location',
  parameters: z.object({
    location: z.string().describe('City name or location'),
  }),
  execute: async ({ location }) => {
    try {
      // Using wttr.in - free weather API, no key required
      const response = await fetch(
        `https://wttr.in/${encodeURIComponent(location)}?format=j1`
      );

      const data = await response.json();
      
      if (!data.current_condition) {
        return { error: 'Location not found' };
      }

      const current = data.current_condition[0];
      const area = data.nearest_area?.[0];

      return {
        location: area?.areaName?.[0]?.value || location,
        country: area?.country?.[0]?.value || '',
        temperature: current.temp_C,
        feelsLike: current.FeelsLikeC,
        humidity: current.humidity,
        description: current.weatherDesc?.[0]?.value || '',
        windSpeed: current.windspeedKmph,
        visibility: current.visibility,
      };
    } catch (error) {
      return { error: 'Failed to fetch weather data' };
    }
  },
});

// Date and time tool
export const dateTimeTool = tool({
  description: 'Get current date and time',
  parameters: z.object({
    timezone: z.string().optional().describe('Timezone (e.g., America/New_York)'),
  }),
  execute: async ({ timezone }) => {
    const now = new Date();
    
    if (timezone) {
      return {
        datetime: now.toLocaleString('en-US', { timeZone: timezone }),
        timezone,
        timestamp: now.getTime(),
      };
    }

    return {
      datetime: now.toLocaleString(),
      timestamp: now.getTime(),
      iso: now.toISOString(),
    };
  },
});

// Calculator tool
export const calculatorTool = tool({
  description: 'Perform mathematical calculations',
  parameters: z.object({
    expression: z.string().describe('Mathematical expression to evaluate'),
  }),
  execute: async ({ expression }) => {
    try {
      // Simple safe eval for basic math
      const sanitized = expression.replace(/[^0-9+\-*/().\s]/g, '');
      const result = Function(`'use strict'; return (${sanitized})`)();
      return { result, expression };
    } catch (error) {
      return { error: 'Invalid mathematical expression' };
    }
  },
});

// Import advanced tools
import { advancedTools } from './advanced';

// Export all tools
export const allTools = {
  webSearch: webSearchTool,
  urlContent: urlContentTool,
  academicSearch: academicSearchTool,
  youtubeSearch: youtubeSearchTool,
  weather: weatherTool,
  dateTime: dateTimeTool,
  calculator: calculatorTool,
  ...advancedTools,
};

// Get tools based on search mode
export function getToolsForMode(mode: string) {
  switch (mode) {
    case 'quick':
      return {
        webSearch: webSearchTool,
        dateTime: dateTimeTool,
        calculator: calculatorTool,
        weather: weatherTool,
        currencyConverter: advancedTools.currencyConverter,
        userLocation: advancedTools.userLocation,
        locationSearch: advancedTools.locationSearch,
      };
    case 'pro':
      return {
        webSearch: webSearchTool,
        urlContent: urlContentTool,
        academicSearch: academicSearchTool,
        youtubeSearch: youtubeSearchTool,
        weather: weatherTool,
        dateTime: dateTimeTool,
        calculator: calculatorTool,
        stockInfo: advancedTools.stockInfo,
        currencyConverter: advancedTools.currencyConverter,
        movieSearch: advancedTools.movieSearch,
        newsSearch: advancedTools.newsSearch,
        translation: advancedTools.translation,
        codeInterpreter: advancedTools.codeInterpreter,
        userLocation: advancedTools.userLocation,
        locationSearch: advancedTools.locationSearch,
      };
    case 'deep':
      return allTools;
    default:
      return {};
  }
}
