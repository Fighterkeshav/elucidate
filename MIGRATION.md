# Migration Guide: React + Vite → Next.js 16

## Overview

This document outlines the migration from the original React + Vite frontend to Next.js 16 with Vercel AI SDK.

## Key Changes

### 1. Framework Migration

- **Before**: React 19 + Vite
- **After**: Next.js 16 with App Router

### 2. Routing

- **Before**: React Router DOM
- **After**: Next.js App Router (file-based routing)

```typescript
// Before (React Router)
<Route path="/" element={<AIChat />} />

// After (Next.js)
// app/page.tsx automatically becomes the "/" route
```

### 3. Client Components

All interactive components need `'use client'` directive:

```typescript
"use client";

import { useState } from "react";
// ... component code
```

### 4. API Integration

**Option 1: Use existing Go backend** (Recommended)

```typescript
// lib/api.ts
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
```

**Option 2: Use Vercel AI SDK directly**

```typescript
// app/api/chat/route.ts
import { streamText } from "ai";
import { createOpenAI } from "@ai-sdk/openai";

export async function POST(req: Request) {
  const { messages } = await req.json();
  const result = streamText({
    model: openai("gpt-4"),
    messages,
  });
  return result.toDataStreamResponse();
}
```

### 5. State Management

Zustand stores remain the same, but need client-side checks:

```typescript
// Before
localStorage.getItem("token");

// After
if (typeof window !== "undefined") {
  localStorage.getItem("token");
}
```

### 6. Styling

- Tailwind CSS 4 (upgraded from v3)
- Dark mode support maintained
- All styles preserved

### 7. Environment Variables

```env
# Before (.env)
VITE_API_BASE_URL=http://localhost:8080/api/v1

# After (.env.local)
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api/v1
```

## File Structure Comparison

```
Before (React + Vite)          After (Next.js 16)
├── src/                       ├── app/
│   ├── pages/                 │   ├── page.tsx
│   ├── components/            │   ├── layout.tsx
│   ├── stores/                │   └── api/chat/
│   ├── services/              ├── components/
│   ├── types/                 ├── stores/
│   ├── App.tsx                ├── lib/
│   └── main.tsx               └── types/
├── index.html
└── vite.config.ts             └── next.config.ts
```

## Running the App

### Development

```bash
# Old
npm run dev  # Port 5173

# New
npm run dev  # Port 5173 (configured)
```

### Build

```bash
# Old
npm run build  # Creates dist/

# New
npm run build  # Creates .next/
```

## Benefits of Migration

1. **Better SEO** - Server-side rendering support
2. **Streaming AI** - Vercel AI SDK integration
3. **API Routes** - Built-in API endpoints
4. **Optimizations** - Automatic code splitting, image optimization
5. **Type Safety** - Better TypeScript integration
6. **Performance** - React Server Components support

## Vercel AI SDK Features

### Streaming Responses

```typescript
import { useChat } from "ai/react";

const { messages, input, handleSubmit } = useChat();
```

### Multiple Providers

```typescript
import { createOpenAI } from "@ai-sdk/openai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";

// Switch between providers easily
const provider = createOpenAI({ apiKey: "..." });
```

### Tool Calling

```typescript
const result = streamText({
  model: openai("gpt-4"),
  tools: {
    weather: {
      description: "Get weather",
      parameters: z.object({ city: z.string() }),
      execute: async ({ city }) => getWeather(city),
    },
  },
});
```

## Next Steps

1. Install dependencies: `npm install`
2. Configure environment variables
3. Run development server: `npm run dev`
4. Test all features
5. Deploy to Vercel (optional)

## Deployment

### Vercel (Recommended)

```bash
npm install -g vercel
vercel
```

### Docker

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
CMD ["npm", "start"]
```

## Troubleshooting

### Issue: "localStorage is not defined"

**Solution**: Add client-side check

```typescript
if (typeof window !== "undefined") {
  localStorage.getItem("key");
}
```

### Issue: "useRouter must be used in client component"

**Solution**: Add `'use client'` directive

```typescript
"use client";
import { useRouter } from "next/navigation";
```

### Issue: API calls failing

**Solution**: Check environment variables

```bash
# Ensure NEXT_PUBLIC_ prefix for client-side vars
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api/v1
```

## Resources

- [Next.js 16 Docs](https://nextjs.org/docs)
- [Vercel AI SDK](https://sdk.vercel.ai/docs)
- [App Router Migration](https://nextjs.org/docs/app/building-your-application/upgrading/app-router-migration)
