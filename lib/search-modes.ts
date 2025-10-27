import type { SearchMode, SearchModeConfig } from "@/types";

export const searchModes: SearchModeConfig[] = [
  {
    id: "quick",
    name: "Quick",
    description: "Fast answers for simple questions",
    icon: "⚡",
    features: [
      "Instant responses",
      "Basic web search",
      "Perfect for quick facts",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    description: "Advanced search with reasoning",
    icon: "🎯",
    features: [
      "Deep analysis",
      "Multiple sources",
      "Complex queries",
      "Step-by-step reasoning",
    ],
  },
  {
    id: "deep",
    name: "Deep Research",
    description: "Comprehensive research reports",
    icon: "🔬",
    features: [
      "Exhaustive research",
      "Hundreds of sources",
      "Detailed reports",
      "Multi-step analysis",
    ],
  },
];

export function getSearchModeConfig(mode: SearchMode): SearchModeConfig {
  return searchModes.find((m) => m.id === mode) || searchModes[0];
}

export function getModelForSearchMode(mode: SearchMode): string {
  // Get model from environment variables or use defaults
  switch (mode) {
    case "quick":
      return process.env.NEXT_PUBLIC_QUICK_SEARCH_MODEL || "gemini-2.5-flash";
    case "pro":
      // Fixed model - no user selection
      return (
        process.env.NEXT_PUBLIC_PRO_SEARCH_MODEL ||
        "global.anthropic.claude-haiku-4-5-20251001-v1:0"
      );
    case "deep":
      // Fixed model - no user selection
      return process.env.NEXT_PUBLIC_DEEP_SEARCH_MODEL || "gemini-2.5-pro";
    default:
      return process.env.NEXT_PUBLIC_DEFAULT_MODEL || "gemini-2.5-flash";
  }
}

// Check if model selector should be shown for this search mode
export function shouldShowModelSelector(mode: SearchMode): boolean {
  return mode === "quick"; // Only show selector in Quick mode
}
