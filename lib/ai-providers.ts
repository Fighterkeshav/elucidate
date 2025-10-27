import { createOpenAI } from '@ai-sdk/openai';

// Lazy load other providers to avoid import errors if not installed
let createGoogleGenerativeAI: any;
let createMistral: any;
let createOpenRouter: any;
let createAmazonBedrock: any;

try {
  createGoogleGenerativeAI = require('@ai-sdk/google').createGoogleGenerativeAI;
} catch (e) {
  console.warn('Google SDK not installed');
}

try {
  createMistral = require('@ai-sdk/mistral').createMistral;
} catch (e) {
  console.warn('Mistral SDK not installed');
}

try {
  createOpenRouter = require('@openrouter/ai-sdk-provider').createOpenRouter;
} catch (e) {
  console.warn('OpenRouter SDK not installed');
}

try {
  createAmazonBedrock = require('@ai-sdk/amazon-bedrock').createAmazonBedrock;
} catch (e) {
  console.warn('Amazon Bedrock SDK not installed');
}

export interface AIProvider {
  id: string;
  name: string;
  models: AIModel[];
  enabled: boolean;
}

export interface AIModel {
  id: string;
  name: string;
  provider: string;
  contextWindow: number;
  description?: string;
  category?: 'fast' | 'balanced' | 'advanced' | 'reasoning';
}

// Initialize providers
export const providers = {
  openai: () => createOpenAI({
    apiKey: process.env.GITHUB_TOKEN,
    baseURL: 'https://models.inference.ai.azure.com',
  }),
  bedrock: () => {
    if (!createAmazonBedrock) throw new Error('Amazon Bedrock SDK not installed');
    
    console.log('Initializing Bedrock with region:', process.env.AWS_REGION);
    
    return createAmazonBedrock({
      region: process.env.AWS_REGION || 'us-east-1',
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    });
  },
  google: () => {
    if (!createGoogleGenerativeAI) throw new Error('Google SDK not installed');
    return createGoogleGenerativeAI({
      apiKey: process.env.GOOGLE_API_KEY,
    });
  },
  mistral: () => {
    if (!createMistral) throw new Error('Mistral SDK not installed');
    return createMistral({
      apiKey: process.env.MISTRAL_API_KEY,
    });
  },
  openrouter: () => {
    if (!createOpenRouter) throw new Error('OpenRouter SDK not installed');
    return createOpenRouter({
      apiKey: process.env.OPENROUTER_API_KEY,
    });
  },
};

// Get provider instance with model ID normalization
export function getProviderForModel(modelId: string) {
  const modelInfo = getModel(modelId);
  const provider = getProvider(modelInfo.provider);
  
  // Model ID is already in the correct format
  // Bedrock models should be: global.anthropic.* or anthropic.*
  // No transformation needed
  
  console.log('Model ID:', modelId);
  console.log('Provider:', modelInfo.provider);
  
  return { provider, modelId };
}

// Available models by provider (organized by category, provider hidden from user)
// Using only GitHub Models, AWS Bedrock, and Google Gemini (no OpenRouter)
export const availableModels: AIModel[] = [
  // Fast models
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', provider: 'google', contextWindow: 1000000, category: 'fast', description: 'Lightning fast' },
  { id: 'gemini-flash-latest', name: 'Gemini Flash (Latest)', provider: 'google', contextWindow: 1000000, category: 'fast', description: 'Always latest' },
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini', provider: 'openai', contextWindow: 128000, category: 'fast', description: 'Fast, via GitHub' },
  { id: 'global.anthropic.claude-haiku-4-5-20251001-v1:0', name: 'Claude Haiku 4.5', provider: 'bedrock', contextWindow: 200000, category: 'fast', description: 'Quick responses' },
  { id: 'anthropic.claude-3-5-haiku-20241022-v1:0', name: 'Claude 3.5 Haiku', provider: 'bedrock', contextWindow: 200000, category: 'fast', description: 'Fast Claude' },
  
  // Balanced models
  { id: 'gpt-5', name: 'GPT-5', provider: 'openai', contextWindow: 128000, category: 'balanced', description: 'Latest GPT-5, via GitHub' },
  { id: 'gpt-4o', name: 'GPT-4o', provider: 'openai', contextWindow: 128000, category: 'balanced', description: 'Best overall, via GitHub' },
  { id: 'gpt-4.1', name: 'GPT-4.1', provider: 'openai', contextWindow: 1048576, category: 'balanced', description: 'Latest GPT-4, via GitHub' },
  { id: 'global.anthropic.claude-sonnet-4-5-20250929-v1:0', name: 'Claude Sonnet 4.5', provider: 'bedrock', contextWindow: 200000, category: 'balanced', description: 'Latest Claude' },
  { id: 'global.anthropic.claude-sonnet-4-20250514-v1:0', name: 'Claude Sonnet 4', provider: 'bedrock', contextWindow: 200000, category: 'balanced', description: 'Highly capable' },
  { id: 'anthropic.claude-3-7-sonnet-20250219-v1:0', name: 'Claude Sonnet 3.7', provider: 'bedrock', contextWindow: 200000, category: 'balanced', description: 'Advanced' },
  { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', provider: 'google', contextWindow: 2000000, category: 'balanced', description: 'Long context' },
  { id: 'gemini-pro-latest', name: 'Gemini Pro (Latest)', provider: 'google', contextWindow: 2000000, category: 'balanced', description: 'Always latest' },
  
  // Advanced models
  { id: 'global.anthropic.claude-opus-4-1-20250805-v1:0', name: 'Claude Opus 4.1', provider: 'bedrock', contextWindow: 200000, category: 'advanced', description: 'Most capable' },
  { id: 'global.anthropic.claude-opus-4-20250514-v1:0', name: 'Claude Opus 4', provider: 'bedrock', contextWindow: 200000, category: 'advanced', description: 'Very capable' },
  { id: 'o1-preview', name: 'o1 Preview', provider: 'openai', contextWindow: 128000, category: 'advanced', description: 'Advanced reasoning, via GitHub' },
  { id: 'gemini-2.5-flash-preview', name: 'Gemini 2.5 Flash Preview', provider: 'google', contextWindow: 1000000, category: 'advanced', description: 'Preview version' },
  
  // Reasoning models
  { id: 'o1-mini', name: 'o1 Mini', provider: 'openai', contextWindow: 128000, category: 'reasoning', description: 'Fast reasoning, via GitHub' },
  { id: 'o1', name: 'o1', provider: 'openai', contextWindow: 200000, category: 'reasoning', description: 'Deep reasoning, via GitHub' },
];

// Get provider instance
export function getProvider(providerId: string) {
  const providerFn = providers[providerId as keyof typeof providers];
  if (!providerFn) {
    throw new Error(`Provider ${providerId} not found`);
  }
  return providerFn();
}

// Detect provider from model ID
function detectProvider(modelId: string): string {
  // Bedrock inference profiles (ARN format)
  if (modelId.includes(':inference-profile/') || modelId.startsWith('arn:aws:bedrock')) {
    return 'bedrock';
  }
  // Bedrock model IDs
  if (modelId.includes('anthropic.') || modelId.includes('us.anthropic.')) {
    return 'bedrock';
  }
  // OpenRouter models (have / in them)
  if (modelId.includes('/')) {
    return 'openrouter';
  }
  // GitHub/OpenAI models
  if (modelId.startsWith('gpt-') || modelId.startsWith('o1-')) {
    return 'openai';
  }
  // Google models
  if (modelId.startsWith('gemini-')) {
    return 'google';
  }
  // Mistral models
  if (modelId.startsWith('mistral-') || modelId.startsWith('pixtral-')) {
    return 'mistral';
  }
  
  return 'openrouter'; // Default fallback
}

// Get model by ID
export function getModel(modelId: string) {
  let model = availableModels.find(m => m.id === modelId);
  
  // If not found, create a dynamic model entry
  if (!model) {
    const provider = detectProvider(modelId);
    model = {
      id: modelId,
      name: modelId.split('/').pop() || modelId,
      provider,
      contextWindow: 128000,
      category: 'balanced',
    };
  }
  
  return model;
}

// Check if provider SDK is installed
function isProviderInstalled(providerId: string): boolean {
  const installed: Record<string, boolean> = {
    openai: true, // Always installed
    bedrock: !!createAmazonBedrock,
    google: !!createGoogleGenerativeAI,
    mistral: !!createMistral,
    openrouter: !!createOpenRouter,
  };
  return installed[providerId] || false;
}

// Check if provider is configured
export function isProviderConfigured(providerId: string): boolean {
  if (!isProviderInstalled(providerId)) return false;
  
  const envVars: Record<string, boolean> = {
    openai: !!process.env.GITHUB_TOKEN, // Using GitHub Models for OpenAI
    bedrock: !!(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY),
    google: !!process.env.GOOGLE_API_KEY,
    mistral: !!process.env.MISTRAL_API_KEY,
    openrouter: !!process.env.OPENROUTER_API_KEY,
  };
  return envVars[providerId] || false;
}

// Get available models (only those with configured providers)
export function getAvailableModels(): AIModel[] {
  return availableModels.filter(model => isProviderConfigured(model.provider));
}

// Get available providers (those with API keys configured)
export function getAvailableProviders(): AIProvider[] {
  return [
    {
      id: 'openai',
      name: 'GitHub Models',
      models: availableModels.filter(m => m.provider === 'openai'),
      enabled: isProviderConfigured('openai'),
    },
    {
      id: 'bedrock',
      name: 'AWS Bedrock',
      models: availableModels.filter(m => m.provider === 'bedrock'),
      enabled: isProviderConfigured('bedrock'),
    },
    {
      id: 'google',
      name: 'Google',
      models: availableModels.filter(m => m.provider === 'google'),
      enabled: isProviderConfigured('google'),
    },
    {
      id: 'mistral',
      name: 'Mistral',
      models: availableModels.filter(m => m.provider === 'mistral'),
      enabled: isProviderConfigured('mistral'),
    },
    {
      id: 'openrouter',
      name: 'OpenRouter',
      models: availableModels.filter(m => m.provider === 'openrouter'),
      enabled: isProviderConfigured('openrouter'),
    },
  ];
}
