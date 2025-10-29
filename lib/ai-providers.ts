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

// Latest models only - simplified selection
export const availableModels: AIModel[] = [
  // Fast models
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', provider: 'google', contextWindow: 1000000, category: 'fast', description: 'Lightning fast responses' },
  { id: 'global.anthropic.claude-haiku-4-5-20251001-v1:0', name: 'Claude 4.5 Haiku', provider: 'bedrock', contextWindow: 200000, category: 'fast', description: 'Quick and efficient' },
  
  // Advanced models
  { id: 'gpt-5', name: 'GPT-5', provider: 'github', contextWindow: 200000, category: 'advanced', description: 'Most advanced OpenAI model' },
  { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', provider: 'google', contextWindow: 2000000, category: 'advanced', description: 'Long context, highly capable' },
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
