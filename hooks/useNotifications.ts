import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { AppNotification } from '../types';
import * as NotificationService from '../services/notifications';

export const useNotifications = (userId: string | undefined) => {
    const [notifications, setNotifications] = useState<AppNotification[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!userId) {
            setNotifications([]);
            setLoading(false);
            return;
        }

        // Load initial notifications
        const loadNotifications = async () => {
            try {
                setLoading(true);
                const data = await NotificationService.getNotifications(userId);
                setNotifications(data);
            } catch (err) {
                console.error('Failed to load notifications', err);
            } finally {
                setLoading(false);
            }
        };

        loadNotifications();

        // Setup realtime subscription
        const channel = supabase
            .channel('public:notifications')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` }, (payload) => {
                const newNotif = payload.new;
                setNotifications(prev => [{
                    id: newNotif.id,
                    user_id: newNotif.user_id,
                    type: newNotif.type as any,
                    title: newNotif.title || '',
                    message: newNotif.message,
                    data: newNotif.data,
                    read: newNotif.is_read,
                    timestamp: newNotif.created_at,
                    link: newNotif.link,
                    orderId: newNotif.order_id
                }, ...prev]);
            })
            .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` }, (payload) => {
                const updatedNotif = payload.new;
                setNotifications(prev => prev.map(n => n.id === updatedNotif.id ? {
                    ...n,
                    read: updatedNotif.is_read
                } : n));
            })
            .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` }, (payload) => {
                const oldNotif = payload.old;
                setNotifications(prev => prev.filter(n => n.id !== oldNotif.id));
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [userId]);

    const markAsRead = async (id: string) => {
        // Optimistic update
        const prevNotifs = [...notifications];
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
        try {
            await NotificationService.markAsRead(id);
        } catch (err) {
            // Revert if error
            setNotifications(prevNotifs);
        }
    };

    const markAllAsRead = async () => {
        if (!userId) return;
        const prevNotifs = [...notifications];
        // Optimistic update
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        try {
            await NotificationService.markAllAsRead(userId);
        } catch (err) {
            console.error(err);
            setNotifications(prevNotifs);
        }
    };

    const deleteNotification = async (id: string) => {
        const prevNotifs = [...notifications];
        // Optimistic upate
        setNotifications(prev => prev.filter(n => n.id !== id));
        try {
            await NotificationService.deleteNotification(id);
        } catch (err) {
            console.error(err);
            setNotifications(prevNotifs);
        }
    }

    const unreadCount = notifications.filter(n => !n.read).length;

    return { notifications, loading, markAsRead, markAllAsRead, deleteNotification, unreadCount };
};
