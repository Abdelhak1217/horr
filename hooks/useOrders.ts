import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Order } from '../types';
import * as OrderService from '../services/orders';

export const useOrders = () => {
    const { user } = useAuth();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    const loadOrders = async () => {
        if (!user) {
            setOrders([]);
            setLoading(false);
            return;
        }

        setLoading(true);
        try {
            const data = await OrderService.getOrdersForUser(user.id, user.role);
            setOrders(data);
        } catch (err) {
            console.error('Failed to load orders', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadOrders();
    }, [user]);

    const deliverOrder = async (orderId: string, message: string, files: any[]) => {
        await OrderService.deliverOrder(orderId, message, files);
        await loadOrders(); // Refresh state
    };

    const acceptDelivery = async (orderId: string, deliveryId: string) => {
        await OrderService.acceptDelivery(orderId, deliveryId);
        await loadOrders();
    };

    const requestRevision = async (orderId: string, deliveryId: string, message: string) => {
        await OrderService.requestRevision(orderId, deliveryId, message);
        await loadOrders();
    };

    const submitReview = async (orderId: string, gigId: string, authorId: string, rating: number, comment: string) => {
        await OrderService.submitReview(orderId, gigId, authorId, rating, comment);
        await loadOrders();
    };

    const requestCancellation = async (orderId: string, reason: string) => {
        if (!user) return;
        await OrderService.requestCancellation(orderId, user.id, reason);
        await loadOrders();
    };

    return {
        orders,
        loading,
        refreshOrders: loadOrders,
        deliverOrder,
        acceptDelivery,
        requestRevision,
        submitReview,
        requestCancellation
    };
};
