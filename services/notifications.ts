import { supabase } from '../lib/supabase';
import { AppNotification, NotificationType } from '../types';

export const getNotifications = async (userId: string): Promise<AppNotification[]> => {
    const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching notifications:', error);
        throw error;
    }

    return (data || []).map(noti => ({
        id: noti.id,
        user_id: noti.user_id,
        type: noti.type as NotificationType,
        title: noti.title || '',
        message: noti.message,
        data: noti.data,
        read: noti.is_read,
        timestamp: noti.created_at,
        link: noti.link,
        orderId: noti.order_id
    }));
};

export const markAsRead = async (notificationId: string): Promise<void> => {
    const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notificationId);

    if (error) {
        console.error('Error marking notification as read:', error);
        throw error;
    }
};

export const markAllAsRead = async (userId: string): Promise<void> => {
    const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', userId)
        .eq('is_read', false);

    if (error) {
        console.error('Error marking all notifications as read:', error);
        throw error;
    }
};

export const deleteNotification = async (notificationId: string): Promise<void> => {
    const { error } = await supabase
        .from('notifications')
        .delete()
        .eq('id', notificationId);

    if (error) {
        console.error('Error deleting notification:', error);
        throw error;
    }
};

export const createNotification = async (params: {
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    data?: any;
    link?: string;
    orderId?: string;
}): Promise<void> => {
    const { userId, type, title, message, data, link, orderId } = params;

    const { error } = await supabase
        .from('notifications')
        .insert({
            user_id: userId,
            type,
            title,
            message,
            data: data || {},
            is_read: false,
            link,
            order_id: orderId
        });

    if (error) {
        console.error('Error creating notification:', error);
        throw error;
    }
};
