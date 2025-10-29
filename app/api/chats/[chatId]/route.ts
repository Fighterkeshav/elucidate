import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { chats, messages } from '@/lib/db/schema';
import { eq, and, desc } from 'drizzle-orm';

// GET /api/chats/[chatId] - Get a specific chat with messages
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ chatId: string }> }
) {
  try {
    const { chatId } = await params;
    const userId = req.headers.get('x-user-id') || 'anonymous';

    const [chat] = await db
      .select()
      .from(chats)
      .where(and(eq(chats.id, chatId), eq(chats.userId, userId)));

    if (!chat) {
      return Response.json({ error: 'Chat not found' }, { status: 404 });
    }

    const chatMessages = await db
      .select()
      .from(messages)
      .where(eq(messages.chatId, chatId))
      .orderBy(messages.createdAt);

    return Response.json({ chat, messages: chatMessages });
  } catch (error: any) {
    console.error('Error fetching chat:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

// DELETE /api/chats/[chatId] - Delete a chat
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ chatId: string }> }
) {
  try {
    const { chatId } = await params;
    const userId = req.headers.get('x-user-id') || 'anonymous';

    // Delete messages first
    await db.delete(messages).where(eq(messages.chatId, chatId));
    
    // Delete chat
    await db
      .delete(chats)
      .where(and(eq(chats.id, chatId), eq(chats.userId, userId)));

    return Response.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting chat:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

// PATCH /api/chats/[chatId] - Update chat title
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ chatId: string }> }
) {
  try {
    const { chatId } = await params;
    const userId = req.headers.get('x-user-id') || 'anonymous';
    const { title } = await req.json();

    await db
      .update(chats)
      .set({ title })
      .where(and(eq(chats.id, chatId), eq(chats.userId, userId)));

    return Response.json({ success: true });
  } catch (error: any) {
    console.error('Error updating chat:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
