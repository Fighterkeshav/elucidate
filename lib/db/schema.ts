import { mysqlTable, varchar, text, timestamp, json, index } from 'drizzle-orm/mysql-core';

// Chats table - stores chat sessions
export const chats = mysqlTable('chats', {
  id: varchar('id', { length: 21 }).primaryKey(), // nanoid
  userId: varchar('user_id', { length: 255 }).notNull().default('anonymous'),
  title: varchar('title', { length: 500 }).notNull(),
  model: varchar('model', { length: 100 }),
  searchMode: varchar('search_mode', { length: 50 }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow().onUpdateNow(),
}, (table) => ({
  userIdIdx: index('user_id_idx').on(table.userId),
  createdAtIdx: index('created_at_idx').on(table.createdAt),
}));

// Messages table - stores individual messages in chats
export const messages = mysqlTable('messages', {
  id: varchar('id', { length: 21 }).primaryKey(), // nanoid
  chatId: varchar('chat_id', { length: 21 }).notNull(),
  role: varchar('role', { length: 20 }).notNull(), // 'user' | 'assistant' | 'system'
  content: text('content').notNull(),
  sources: json('sources'), // Store web search sources
  toolCalls: json('tool_calls'), // Store tool calls if any
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  chatIdIdx: index('chat_id_idx').on(table.chatId),
  createdAtIdx: index('created_at_idx').on(table.createdAt),
}));

export type Chat = typeof chats.$inferSelect;
export type NewChat = typeof chats.$inferInsert;
export type Message = typeof messages.$inferSelect;
export type NewMessage = typeof messages.$inferInsert;
