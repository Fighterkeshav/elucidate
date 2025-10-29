import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { chats, messages } from '@/lib/db/schema';
import { desc, eq } from 'drizzle-orm';
import { nanoid } from 'nanoid';

// GET /api/chats - Get all chats for a user
export async function GET(req: NextRequest) {
  try {
    const userId = req.headers.get('x-user-id') || 'anonymous';
    
    const userChats = await db
      .select()
      .from(chats)
      .where(eq(chats.userId, userId))
      .orderBy(desc(chats.updatedAt))
      .limit(50);

    return Response.json({ chats: userChats });
  } catch (error: any) {
    console.error('Error fetching chats:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

// POST /api/chats - Create a new chat
export async function POST(req: NextRequest) {
  try {
    const { title, model, searchMode } = await req.json();
    const userId = req.headers.get('x-user-id') || 'anonymous';

    const chatId = nanoid();
    
    await db.insert(chats).values({
      id: chatId,
      userId,
      title: title || 'New Chat',
      model,
      searchMode,
    });

    const [newChat] = await db
      .select()
      .from(chats)
      .where(eq(chats.id, chatId));

    return Response.json({ chat: newChat });
  } catch (error: any) {
    console.error('Error creating chat:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
