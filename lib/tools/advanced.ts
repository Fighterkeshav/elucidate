// Advanced AI Tools
import { tool } from "ai";
import { z } from "zod";

// Reddit search tool (using Tavily)
export const redditSearchTool = tool({
  description: "Search Reddit posts and discussions on a specific topic",
  parameters: z.object({
    query: z.string().describe("The search query for Reddit"),
    timeRange: z
      .enum(["day", "week", "month", "year", "all"])
      .optional()
      .describe("Time range for results"),
  }),
  execute: async ({ query, timeRange = "month" }) => {
    const apiKey = process.env.TAVILY_API_KEY;
    if (!apiKey) return { error: "TAVILY_API_KEY not configured" };

    try {
      const response = await fetch("https://api.tavily.com/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          api_key: apiKey,
          query: `${query} site:reddit.com`,
          search_depth: "advanced",
          max_results: 10,
          include_domains: ["reddit.com"],
        }),
      });

      const data = await response.json();
      return data.results || [];
    } catch (error) {
      return { error: "Failed to search Reddit" };
    }
  },
});

// Stock information tool
export const stockInfoTool = tool({
  description:
    "Get stock price, charts, and financial information for a company",
  parameters: z.object({
    symbol: z.string().describe("Stock ticker symbol (e.g., AAPL, TSLA)"),
    period: z
      .enum(["1d", "5d", "1mo", "3mo", "6mo", "1y", "5y"])
      .optional()
      .describe("Time period for chart"),
  }),
  execute: async ({ symbol, period = "1mo" }) => {
    try {
      // Using Yahoo Finance API alternative
      const response = await fetch(
        `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?range=${period}&interval=1d`
      );

      const data = await response.json();

      if (data.chart.error) {
        return { error: data.chart.error.description };
      }

      const result = data.chart.result[0];
      const quote = result.indicators.quote[0];
      const meta = result.meta;

      return {
        symbol: meta.symbol,
        currency: meta.currency,
        currentPrice: meta.regularMarketPrice,
        previousClose: meta.previousClose,
        change: meta.regularMarketPrice - meta.previousClose,
        changePercent: (
          ((meta.regularMarketPrice - meta.previousClose) /
            meta.previousClose) *
          100
        ).toFixed(2),
        high: quote.high[quote.high.length - 1],
        low: quote.low[quote.low.length - 1],
        volume: quote.volume[quote.volume.length - 1],
      };
    } catch (error) {
      return { error: "Failed to fetch stock information" };
    }
  },
});

// Currency converter tool
export const currencyConverterTool = tool({
  description:
    "Convert between different currencies with real-time exchange rates",
  parameters: z.object({
    amount: z.number().describe("Amount to convert"),
    from: z.string().describe("Source currency code (e.g., USD, EUR)"),
    to: z.string().describe("Target currency code (e.g., USD, EUR)"),
  }),
  execute: async ({ amount, from, to }) => {
    try {
      // Using exchangerate-api.com (free tier)
      const response = await fetch(
        `https://api.exchangerate-api.com/v4/latest/${from.toUpperCase()}`
      );

      const data = await response.json();

      if (!data.rates) {
        return { error: "Invalid currency code" };
      }

      const rate = data.rates[to.toUpperCase()];
      if (!rate) {
        return { error: `Currency ${to} not found` };
      }

      const convertedAmount = amount * rate;

      return {
        from: from.toUpperCase(),
        to: to.toUpperCase(),
        amount,
        convertedAmount: convertedAmount.toFixed(2),
        rate: rate.toFixed(4),
        timestamp: data.time_last_updated,
      };
    } catch (error) {
      return { error: "Failed to convert currency" };
    }
  },
});

// Movie/TV search tool (using OMDb API - free)
export const movieSearchTool = tool({
  description: "Search for movies and TV shows with detailed information",
  parameters: z.object({
    query: z.string().describe("Movie or TV show name"),
    year: z.string().optional().describe("Release year (optional)"),
  }),
  execute: async ({ query, year }) => {
    try {
      // Using OMDb API - free tier available (1000 requests/day)
      // Get your free key at: http://www.omdbapi.com/apikey.aspx
      const apiKey = process.env.OMDB_API_KEY || "b9a5d93f"; // Public demo key (limited)

      let url = `https://www.omdbapi.com/?apikey=${apiKey}&t=${encodeURIComponent(
        query
      )}`;
      if (year) {
        url += `&y=${year}`;
      }

      const response = await fetch(url);
      const data = await response.json();

      if (data.Response === "False") {
        return { error: data.Error || "Movie not found" };
      }

      return {
        title: data.Title,
        year: data.Year,
        rated: data.Rated,
        released: data.Released,
        runtime: data.Runtime,
        genre: data.Genre,
        director: data.Director,
        actors: data.Actors,
        plot: data.Plot,
        language: data.Language,
        country: data.Country,
        awards: data.Awards,
        rating: data.imdbRating,
        votes: data.imdbVotes,
        type: data.Type,
        poster: data.Poster !== "N/A" ? data.Poster : null,
      };
    } catch (error) {
      return { error: "Failed to search movies/TV shows" };
    }
  },
});

// Translation tool
export const translationTool = tool({
  description: "Translate text between languages",
  parameters: z.object({
    text: z.string().describe("Text to translate"),
    targetLanguage: z
      .string()
      .describe("Target language code (e.g., es, fr, de, ja)"),
    sourceLanguage: z
      .string()
      .optional()
      .describe("Source language code (auto-detect if not provided)"),
  }),
  execute: async ({ text, targetLanguage, sourceLanguage = "auto" }) => {
    // Using LibreTranslate API (free and open source)
    try {
      const response = await fetch("https://libretranslate.com/translate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          q: text,
          source: sourceLanguage,
          target: targetLanguage,
          format: "text",
        }),
      });

      const data = await response.json();

      if (data.error) {
        return { error: data.error };
      }

      return {
        originalText: text,
        translatedText: data.translatedText,
        sourceLanguage: data.detectedLanguage?.language || sourceLanguage,
        targetLanguage,
      };
    } catch (error) {
      return { error: "Failed to translate text" };
    }
  },
});

// Code interpreter tool (using Daytona sandbox)
export const codeInterpreterTool = tool({
  description:
    "Write and execute Python code in a secure sandbox. Can generate charts and visualizations. Perfect for data analysis, calculations, and plotting.",
  parameters: z.object({
    title: z.string().describe("The title of the code snippet"),
    code: z
      .string()
      .describe(
        "The Python code to execute. Put variables at the end to print them. Do NOT use print() function - just write variable names."
      ),
    icon: z
      .enum(["stock", "date", "calculation", "default"])
      .describe("The icon to display for the code snippet"),
  }),
  execute: async ({
    code,
    title,
    icon,
  }: {
    code: string;
    title: string;
    icon: string;
  }) => {
    const apiKey = process.env.DAYTONA_API_KEY;
    if (!apiKey) {
      // Fallback to simple JavaScript execution if Daytona not configured
      try {
        const sanitized = code
          .replace(/require|import|eval|Function|setTimeout|setInterval/gi, "")
          .replace(/process|fs|child_process|net|http/gi, "");
        const result = Function(`'use strict'; return (${sanitized})`)();
        return {
          message: String(result),
          chart: undefined,
        };
      } catch (error: any) {
        return {
          message: `Error: ${error.message}`,
          chart: undefined,
        };
      }
    }

    try {
      const { Daytona } = await import("@daytonaio/sdk");
      const { SNAPSHOT_NAME } = await import("@/lib/constants");

      console.log("Code:", code);
      console.log("Title:", title);
      console.log("Icon:", icon);

      const daytona = new Daytona({
        apiKey,
        target: "us",
      });

      const sandbox = await daytona.create({
        snapshot: SNAPSHOT_NAME,
      });

      const execution = await sandbox.process.codeRun(code);

      console.log("Execution result:", execution.result);
      console.log("Execution stdout:", execution.artifacts?.stdout);

      let message = "";
      if (execution.artifacts?.stdout === execution.result) {
        message += execution.result;
      } else if (
        execution.result &&
        execution.result !== execution.artifacts?.stdout
      ) {
        message += execution.result;
      } else if (
        execution.artifacts?.stdout &&
        execution.artifacts?.stdout !== execution.result
      ) {
        message += execution.artifacts.stdout;
      } else {
        message += execution.result;
      }

      let chart;
      if (
        execution.artifacts?.charts &&
        execution.artifacts.charts.length > 0
      ) {
        console.log("Chart:", execution.artifacts.charts[0]);
        chart = execution.artifacts.charts[0];
      }

      const chartData = chart
        ? {
            type: chart.type,
            title: chart.title,
            elements: chart.elements,
            png: undefined,
          }
        : undefined;

      await sandbox.delete();

      return {
        message: message.trim(),
        chart: chartData,
      };
    } catch (error: any) {
      console.error("Code execution error:", error);
      return {
        message: `Error: ${error.message}`,
        chart: undefined,
      };
    }
  },
});

// News search tool
export const newsSearchTool = tool({
  description: "Search for latest news articles on a topic",
  parameters: z.object({
    query: z.string().describe("News topic or keywords"),
    category: z
      .enum([
        "general",
        "business",
        "technology",
        "science",
        "health",
        "sports",
        "entertainment",
      ])
      .optional(),
  }),
  execute: async ({ query, category = "general" }) => {
    const apiKey = process.env.EXA_API_KEY;
    if (!apiKey) return { error: "EXA_API_KEY not configured" };

    try {
      const response = await fetch("https://api.exa.ai/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
        },
        body: JSON.stringify({
          query: `${query} ${category} news`,
          numResults: 10,
          type: "neural",
          category: "news",
          startPublishedDate: new Date(
            Date.now() - 7 * 24 * 60 * 60 * 1000
          ).toISOString(), // Last 7 days
          contents: {
            text: { maxCharacters: 300 },
          },
        }),
      });

      const data = await response.json();
      return data.results || [];
    } catch (error) {
      return { error: "Failed to search news" };
    }
  },
});

// IP-based location detection tool (no API key needed)
export const userLocationTool = tool({
  description: "Get the user's approximate location based on their IP address",
  parameters: z.object({
    detailed: z.boolean().optional().describe("Get detailed location info"),
  }),
  execute: async ({ detailed = false }) => {
    try {
      // Using ip-api.com - free, no API key required
      const response = await fetch("http://ip-api.com/json/");
      const data = await response.json();

      if (data.status === "fail") {
        return { error: "Could not determine location" };
      }

      return {
        city: data.city,
        region: data.regionName,
        country: data.country,
        countryCode: data.countryCode,
        latitude: data.lat,
        longitude: data.lon,
        timezone: data.timezone,
        isp: detailed ? data.isp : undefined,
      };
    } catch (error) {
      return { error: "Failed to get location" };
    }
  },
});

// Map/location search tool
export const locationSearchTool = tool({
  description:
    "Search for places, addresses, and get location information. Use userLocation tool to get user's current location.",
  parameters: z.object({
    query: z.string().describe("Place name or address to search"),
    type: z.enum(["place", "address", "geocode"]).optional(),
  }),
  execute: async ({ query, type = "place" }) => {
    // Try Google Maps first if API key is available
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;

    if (apiKey) {
      try {
        const response = await fetch(
          `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
            query
          )}&key=${apiKey}`
        );

        const data = await response.json();

        if (data.status === "OK" && data.results.length) {
          const result = data.results[0];
          return {
            formattedAddress: result.formatted_address,
            latitude: result.geometry.location.lat,
            longitude: result.geometry.location.lng,
            placeId: result.place_id,
            types: result.types,
          };
        }
      } catch (error) {
        // Fall through to alternative
      }
    }

    // Fallback to Nominatim (OpenStreetMap) - free, no API key
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          query
        )}&format=json&limit=1`,
        {
          headers: {
            "User-Agent": "Elucidate-Search-App",
          },
        }
      );

      const data = await response.json();

      if (!data.length) {
        return { error: "Location not found" };
      }

      const result = data[0];

      return {
        formattedAddress: result.display_name,
        latitude: parseFloat(result.lat),
        longitude: parseFloat(result.lon),
        placeId: result.place_id,
        type: result.type,
        importance: result.importance,
      };
    } catch (error) {
      return { error: "Failed to search location" };
    }
  },
});

export const advancedTools = {
  redditSearch: redditSearchTool,
  stockInfo: stockInfoTool,
  currencyConverter: currencyConverterTool,
  movieSearch: movieSearchTool,
  translation: translationTool,
  codeInterpreter: codeInterpreterTool,
  newsSearch: newsSearchTool,
  locationSearch: locationSearchTool,
  userLocation: userLocationTool,
};

// Export new tools
export { webSearchTool } from './web-search';
export { retrieveTool } from './retrieve';
