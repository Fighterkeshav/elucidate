import { tool } from 'ai';
import { z } from 'zod';
import Exa from 'exa-js';

export function retrieveTool() {
  return tool({
    description: `Retrieve and extract content from specific URLs. Use this to get detailed information from web pages.
    
    Use cases:
    - Get full content from a specific article or page
    - Extract information from known URLs
    - Follow up on search results to get more details
    `,
    parameters: z.object({
      urls: z
        .array(z.string().url())
        .min(1)
        .max(5)
        .describe('Array of URLs to retrieve content from (1-5 URLs)'),
    }),
    execute: async ({ urls }) => {
      console.log('📄 Retrieving URLs:', urls);

      const exa = new Exa(process.env.EXA_API_KEY || '');

      try {
        const data = await exa.getContents(urls, {
          text: true,
          livecrawl: 'always',
        });

        const results = data.results.map((result) => ({
          url: result.url,
          title: result.title || '',
          content: (result.text || '').substring(0, 5000), // Get more content for retrieval
          author: result.author || undefined,
          publishedDate: result.publishedDate || undefined,
        }));

        return {
          results,
          count: results.length,
        };
      } catch (error) {
        console.error('URL retrieval error:', error);
        return {
          results: [],
          count: 0,
          error: 'Failed to retrieve URLs',
        };
      }
    },
  });
}
