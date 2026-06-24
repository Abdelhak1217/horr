import { supabase } from '../lib/supabase';
import { Conversation, Message } from '../types';
import { createNotification } from './notifications';

export const getConversations = async (userId: string) => {
    const { data, error } = await supabase
        .from('conversations')
        .select(`
      *,
      participant1:profiles!conversations_participant1_id_fkey(id, name, avatar, role),
      participant2:profiles!conversations_participant2_id_fkey(id, name, avatar, role)
    `)
        .or(`participant1_id.eq.${userId},participant2_id.eq.${userId}`);

    if (error) throw error;

    return data.map(conv => {
        // Determine the *other* participant from the current user's perspective
        const isP1 = conv.participant1_id === userId;
        const partner = isP1 ? conv.participant2 : conv.participant1;

        return {
            id: conv.id,
            participant: {
                id: partner.id,
                name: partner.name || 'Unknown',
                avatar: partner.avatar || '',
                role: partner.role,
                isOnline: false, // Could integrate Presence later
            },
            lastMessage: conv.last_message || '',
            lastMessageTime: conv.last_message_time || conv.updated_at,
            unreadCount: conv.unread_count,
            status: conv.status,
            activeOrderId: conv.active_order_id
        } as Conversation;
    });
};

export const getMessages = async (conversationId: string) => {
    const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

    if (error) throw error;

    return data.map(msg => ({
        id: msg.id,
        conversationId: msg.conversation_id,
        senderId: msg.sender_id,
        text: msg.text,
        timestamp: msg.created_at,
        isRead: msg.is_read,
        attachment: msg.attachment_url ? {
            url: msg.attachment_url,
            name: msg.attachment_name || '',
            type: msg.attachment_type || 'file',
            size: msg.attachment_size,
        } : undefined
    })) as Message[];
};

export const sendMessage = async (conversationId: string, senderId: string, text: string) => {
    const { data, error } = await supabase
        .from('messages')
        .insert({
            conversation_id: conversationId,
            sender_id: senderId,
            text,
            is_read: false
        })
        .select()
        .single();

    if (error) throw error;

    const { error: convErr } = await supabase
        .from('conversations')
        .update({
            last_message: text,
            updated_at: new Date().toISOString()
        })
        .eq('id', conversationId);

    if (convErr) console.warn("Failed to bump conversation timestamp", convErr);

    const { data: conv } = await supabase.from('conversations').select('participant1_id, participant2_id').eq('id', conversationId).single();
    if (conv) {
        const recipientId = conv.participant1_id === senderId ? conv.participant2_id : conv.participant1_id;
        const { data: sender } = await supabase.from('profiles').select('name').eq('id', senderId).single();
        const senderName = sender?.name || 'Someone';

        await createNotification({
            userId: recipientId,
            type: 'message',
            title: 'New Message',
            message: `${senderName} sent you a message: "${text.substring(0, 50)}${text.length > 50 ? '...' : ''}"`,
            link: '#'
        });
    }

    return data;
};

export const createConversation = async (participant1Id: string, participant2Id: string, orderId?: string) => {
    // Check if conversation already exists for this pair
    const { data: existing } = await supabase
        .from('conversations')
        .select('*')
        .or(`and(participant1_id.eq.${participant1Id},participant2_id.eq.${participant2Id}),and(participant1_id.eq.${participant2Id},participant2_id.eq.${participant1Id})`)
        .maybeSingle();

    if (existing) {
        // If orderId provided and different, we update it
        if (orderId && existing.active_order_id !== orderId) {
            const { data: updated } = await supabase.from('conversations').update({ active_order_id: orderId }).eq('id', existing.id).select().single();
            return updated;
        }
        return existing;
    }

    const { data, error } = await supabase
        .from('conversations')
        .insert({
            participant1_id: participant1Id,
            participant2_id: participant2Id,
            status: 'active',
            active_order_id: orderId
        })
        .select()
        .single();

    if (error) throw error;
    return data;
};
