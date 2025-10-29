import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { messages, chats } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { nanoid } from 'nanoid';

// POST /api/chats/[chatId]/messages - Add a message to a chat
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ chatId: string }> }
) {
  try {
    const { chatId } = await params;
    const userId = req.headers.get('x-user-id') || 'anonymous';
    const { role, content, sources, toolCalls } = await req.json();

    // Verify chat exists and belongs to user
    const [chat] = await db
      .select()
      .from(chats)
      .where(and(eq(chats.id, chatId), eq(chats.userId, userId)));

    if (!chat) {
      return Response.json({ error: 'Chat not found' }, { status: 404 });
    }

    const messageId = nanoid();
    
    await db.insert(messages).values({
      id: messageId,
      chatId,
      role,
      content,
      sources: sources || null,
      toolCalls: toolCalls || null,
    });

    // Update chat's updatedAt timestamp
    await db
      .update(chats)
      .set({ updatedAt: new Date() })
      .where(eq(chats.id, chatId));

    const [newMessage] = await db
      .select()
      .from(messages)
      .where(eq(messages.id, messageId));

    return Response.json({ message: newMessage });
  } catch (error: any) {
    console.error('Error creating message:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
