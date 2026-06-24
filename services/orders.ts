import { supabase } from '../lib/supabase';
import { Order, OrderStatus } from '../types';
import { createNotification } from './notifications';
import { createConversation, sendMessage } from './messages';

export const getOrderDetails = async (orderId: string) => {
    const { data } = await supabase.from('orders').select('*, buyer:profiles!orders_buyer_id_fkey(name, avatar), seller:profiles!orders_seller_id_fkey(name, avatar)').eq('id', orderId).single();
    return data;
};

export const getOrdersForUser = async (userId: string, role: 'buyer' | 'seller' = 'buyer') => {
    const { data, error } = await supabase
        .from('orders')
        .select(`
      *,
      buyer:profiles!orders_buyer_id_fkey(name, avatar),
      seller:profiles!orders_seller_id_fkey(name, avatar)
    `)
        .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`);

    if (error) throw error;

    return data.map(order => ({
        id: order.id,
        title: order.title,
        partnerName: role === 'buyer' ? order.seller?.name : order.buyer?.name,
        partnerId: role === 'buyer' ? order.seller_id : order.buyer_id,
        buyerId: order.buyer_id,
        sellerId: order.seller_id,
        price: order.price,
        status: order.status as OrderStatus,
        progress: order.progress,
        dueDate: order.due_date,
        reviewed: order.reviewed,
    })) as Order[];
};

export const createOrder = async (gigId: string, buyerId: string, sellerId: string, title: string, price: number, currency: 'USD' | 'DZD', dueDate?: string) => {
    const { data, error } = await supabase
        .from('orders')
        .insert({
            gig_id: gigId,
            buyer_id: buyerId,
            seller_id: sellerId,
            title,
            price,
            currency,
            due_date: dueDate,
            status: 'In Progress',
            progress: 0
        })
        .select()
        .single();

    if (error) throw error;

    await createNotification({
        userId: sellerId,
        type: 'order',
        title: 'New Order Received',
        message: `You have a new order: "${title}"`,
        link: '/dashboard/freelancer/orders',
        orderId: data.id
    });

    // Automatically establish a conversation
    const conv = await createConversation(buyerId, sellerId, data.id);
    if (conv) {
        // Drop an automated initial message
        await sendMessage(conv.id, sellerId, `Hello! We've just started an order on: "${title}". I'm looking forward to working with you!`);
    }

    return data;
};

export const updateOrderStatus = async (orderId: string, status: OrderStatus, progress?: number) => {
    const updates: any = { status };
    if (progress !== undefined) updates.progress = progress;

    const { data, error } = await supabase
        .from('orders')
        .update(updates)
        .eq('id', orderId)
        .select()
        .single();

    if (error) throw error;
    return data;
};

// --- NEW OPERATIONS ---

export const deliverOrder = async (orderId: string, message: string, files: any[]) => {
    // 1. Create Delivery Record
    const { data: delivery, error: deliveryError } = await supabase
        .from('deliveries')
        .insert({
            order_id: orderId,
            message,
            status: 'sent'
        })
        .select()
        .single();

    if (deliveryError) throw deliveryError;

    // 2. Insert Files (assuming simple structure)
    if (files && files.length > 0) {
        const fileInserts = files.map(f => ({
            delivery_id: delivery.id,
            name: f.name,
            size: f.size,
            type: f.type,
            url: f.url || ''
        }));
        await supabase.from('delivery_files').insert(fileInserts);
    }

    // 3. Update Order Status
    await updateOrderStatus(orderId, 'Delivered', 100);

    const orderDetails = await getOrderDetails(orderId);
    if (orderDetails) {
        await createNotification({
            userId: orderDetails.buyer_id,
            type: 'delivery',
            title: 'Order Delivered',
            message: `Your order "${orderDetails.title}" has been delivered! Please review it.`,
            link: '/dashboard/client/orders',
            orderId
        });
    }

    return delivery;
};

export const acceptDelivery = async (orderId: string, deliveryId: string) => {
    // 1. Fetch Order Details to get dates and freelancer relation
    const orderDetails = await getOrderDetails(orderId);
    if (!orderDetails) throw new Error("Order not found");

    // 2. Update Delivery
    await supabase.from('deliveries').update({ status: 'accepted' }).eq('id', deliveryId);

    // 3. Update Order to Completed
    const updated = await updateOrderStatus(orderId, 'Completed', 100);

    // 4. Update Freelancer Stats
    try {
        const { data: profile } = await supabase
            .from('freelancer_profiles')
            .select('completed_projects, on_time_rate')
            .eq('id', orderDetails.seller_id)
            .single();

        if (profile) {
            const newCompletedCount = (profile.completed_projects || 0) + 1;

            // Check if returned on or before due date
            const isLate = orderDetails.due_date && new Date() > new Date(orderDetails.due_date);

            // Recalculate On-Time Rate (Simple SMA for demo purposes)
            // (CurrentRate * OldCount + (IsLate ? 0 : 100)) / NewCount
            const currentObjTime = profile.on_time_rate || 100;
            const newOnTime = isLate ? 0 : 100;
            const newOnTimeRate = Math.round(((currentObjTime * (newCompletedCount - 1)) + newOnTime) / newCompletedCount);

            await supabase
                .from('freelancer_profiles')
                .update({
                    completed_projects: newCompletedCount,
                    on_time_rate: newOnTimeRate
                })
                .eq('id', orderDetails.seller_id);
        }
    } catch (err) {
        console.error("Failed to update freelancer stats: ", err);
    }

    // 5. Create Notification
    await createNotification({
        userId: orderDetails.seller_id,
        type: 'order-completed',
        title: 'Order Accepted',
        message: `The buyer accepted your delivery for "${orderDetails.title}". Great job!`,
        link: '/dashboard/freelancer/orders',
        orderId
    });

    return updated;
};

export const requestRevision = async (orderId: string, deliveryId: string, message: string) => {
    // Update Delivery
    await supabase.from('deliveries').update({ status: 'revision_requested' }).eq('id', deliveryId);
    // Update Order Status back to In Progress
    const updated = await updateOrderStatus(orderId, 'In Progress', 80); // Go back slightly in progress

    const orderDetails = await getOrderDetails(orderId);
    if (orderDetails) {
        await createNotification({
            userId: orderDetails.seller_id,
            type: 'revisions-requested',
            title: 'Revision Requested',
            message: `The buyer requested revisions for "${orderDetails.title}".`,
            link: '/dashboard/freelancer/orders',
            orderId
        });
    }

    return updated;
};

export const submitReview = async (orderId: string, gigId: string, authorId: string, rating: number, comment: string) => {
    const orderDetails = await getOrderDetails(orderId);
    if (!orderDetails) throw new Error("Order not found");

    const targetId = authorId === orderDetails.buyer_id ? orderDetails.seller_id : orderDetails.buyer_id;

    const { error } = await supabase.from('reviews').insert({
        order_id: orderId,
        gig_id: gigId,
        author_id: authorId,
        target_id: targetId,
        rating,
        comment
    });

    if (error) throw error;

    // Mark Order as Reviewed
    await supabase.from('orders').update({ reviewed: true }).eq('id', orderId);

    await createNotification({
        userId: orderDetails.seller_id,
        type: 'review',
        title: 'New Review Received',
        message: `You received a ${rating}-star review for "${orderDetails.title}".`,
        link: '/dashboard/freelancer/analytics',
        orderId
    });
};

export const requestCancellation = async (orderId: string, requestedBy: string, reason: string) => {
    const { error } = await supabase.from('orders').update({
        status: 'Cancellation Requested'
    }).eq('id', orderId);

    if (error) throw error;

    const orderDetails = await getOrderDetails(orderId);
    if (orderDetails) {
        const targetUserId = requestedBy === orderDetails.buyer_id ? orderDetails.seller_id : orderDetails.buyer_id;
        const targetLink = requestedBy === orderDetails.buyer_id ? '/dashboard/freelancer/orders' : '/dashboard/client/orders';

        await createNotification({
            userId: targetUserId,
            type: 'cancellation-request',
            title: 'Cancellation Requested',
            message: `The other party requested to cancel "${orderDetails.title}".`,
            link: targetLink,
            orderId
        });
    }

    return true;
};
