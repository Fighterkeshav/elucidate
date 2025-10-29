# Database Setup - Chat History with TiDB

This app uses **Drizzle ORM** with **TiDB** (MySQL-compatible) to store chat history.

## Features

- ✅ Persistent chat history
- ✅ Save messages with sources
- ✅ Load previous conversations
- ✅ Delete chats
- ✅ Auto-generate chat titles

## Database Schema

### Tables

**chats**
- `id` - Chat ID (nanoid)
- `userId` - User identifier
- `title` - Chat title (auto-generated from first message)
- `model` - AI model used
- `searchMode` - Search mode (quick/pro/deep)
- `createdAt` - Creation timestamp
- `updatedAt` - Last update timestamp

**messages**
- `id` - Message ID (nanoid)
- `chatId` - Reference to chat
- `role` - Message role (user/assistant/system)
- `content` - Message content
- `sources` - JSON array of web sources
- `toolCalls` - JSON array of tool calls
- `createdAt` - Creation timestamp

## Setup

### 1. Database Configuration

Already configured in `.env.local`:

```env
DB_HOST=gateway01.ap-southeast-1.prod.aws.tidbcloud.com
DB_PORT=4000
DB_USERNAME=i18K5QgnYiEWAiX.root
DB_PASSWORD=nKfT4JTByrqC0PAU
DB_DATABASE=test
```

### 2. Push Schema to Database

```bash
npm run db:push
```

This creates the tables in your TiDB database.

### 3. View Database (Optional)

```bash
npm run db:studio
```

Opens Drizzle Studio to view and manage your data.

## Usage

### Automatic Chat Saving

Chats are automatically saved when you:
1. Send your first message (creates a new chat)
2. Receive AI responses (saves messages)
3. Use web search (saves sources)

### View Chat History

- **Sidebar**: Shows 10 most recent chats
- **History Page**: View all chats at `/history`
- **Load Chat**: Click any chat in sidebar to load it

### New Chat

Click "New Chat" button in sidebar to start fresh.

### Delete Chat

Go to `/history` and click "Delete" on any chat.

## API Routes

### GET /api/chats
Get all chats for current user

### POST /api/chats
Create a new chat
```json
{
  "title": "Chat title",
  "model": "gpt-4o",
  "searchMode": "pro"
}
```

### GET /api/chats/[chatId]
Get specific chat with all messages

### DELETE /api/chats/[chatId]
Delete a chat and its messages

### PATCH /api/chats/[chatId]
Update chat title
```json
{
  "title": "New title"
}
```

### POST /api/chats/[chatId]/messages
Add message to chat
```json
{
  "role": "user",
  "content": "Message content",
  "sources": [],
  "toolCalls": []
}
```

## Database Commands

```bash
# Generate migration files
npm run db:generate

# Push schema to database
npm run db:push

# Open Drizzle Studio
npm run db:studio

# Reset database (drops all tables)
npm run db:reset
```

## User Identification

Currently uses localStorage to generate a unique user ID:
- Stored as `userId` in localStorage
- Format: `user_xxxxxxxxxxxxx`
- Falls back to `anonymous` if localStorage unavailable

## Future Enhancements

- [ ] User authentication
- [ ] Share chats
- [ ] Export chat history
- [ ] Search within chats
- [ ] Chat folders/tags
- [ ] Favorite chats

## Troubleshooting

**Connection Error**
- Check TiDB credentials in `.env.local`
- Verify network access to TiDB

**Tables Not Created**
- Run `npm run db:push`
- Check console for errors

**Chats Not Showing**
- Check browser console for errors
- Verify API routes are working
- Check database has data with `npm run db:studio`

## Tech Stack

- **Drizzle ORM** - Type-safe database toolkit
- **TiDB** - MySQL-compatible distributed database
- **mysql2** - MySQL client for Node.js
- **nanoid** - Unique ID generation
