import { supabase } from '../lib/supabase';
import { ServiceRequest } from '../types';
import { createNotification } from './notifications';

export const createServiceRequest = async (requestData: Partial<ServiceRequest>): Promise<ServiceRequest> => {
    const { data, error } = await supabase
        .from('service_requests')
        .insert([requestData])
        .select()
        .single();

    if (error) {
        console.error("Error creating service request:", error);
        throw error;
    }

    if (data && data.freelancer_id) {
        // Fetch client name for notification body
        const { data: client } = await supabase.from('profiles').select('name').eq('id', data.client_id).single();
        const clientName = client?.name || 'A client';

        await createNotification({
            userId: data.freelancer_id,
            type: 'order_placed',
            title: 'New Service Request',
            message: `${clientName} has sent you a new custom service request.`,
            link: '/dashboard/freelancer/requests',
            orderId: data.id
        });
    }

    return data;
};

export const getIncomingRequests = async (freelancerId: string): Promise<ServiceRequest[]> => {
    const { data, error } = await supabase
        .from('service_requests')
        .select(`*, profiles!service_requests_client_id_fkey(name, avatar)`)
        .eq('freelancer_id', freelancerId)
        .order('created_at', { ascending: false });

    if (error) {
        console.error("Error fetching incoming requests:", error);
        throw error;
    }
    return data || [];
};

export const getOutgoingRequests = async (clientId: string): Promise<ServiceRequest[]> => {
    const { data, error } = await supabase
        .from('service_requests')
        .select(`*, profiles!service_requests_freelancer_id_fkey(name, avatar)`)
        .eq('client_id', clientId)
        .order('created_at', { ascending: false });

    if (error) {
        console.error("Error fetching outgoing requests:", error);
        throw error;
    }
    return data || [];
};

export const updateServiceRequestStatus = async (id: string, status: ServiceRequest['status']): Promise<void> => {
    const { data: request, error: fetchError } = await supabase
        .from('service_requests')
        .select('*')
        .eq('id', id)
        .single();

    if (fetchError) {
        console.error("Error fetching service request for status update:", fetchError);
        throw fetchError;
    }

    const { error } = await supabase
        .from('service_requests')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id);

    if (error) {
        console.error("Error updating service request status:", error);
        throw error;
    }

    if (request && (status === 'accepted' || status === 'declined')) {
        // Track Response Time
        try {
            const created = new Date(request.created_at);
            const now = new Date();
            const diffHours = Math.round((now.getTime() - created.getTime()) / (1000 * 60 * 60));

            let responseTimeString = '1 hour';
            if (diffHours > 1 && diffHours < 24) {
                responseTimeString = `${diffHours} hours`;
            } else if (diffHours >= 24) {
                const diffDays = Math.round(diffHours / 24);
                responseTimeString = `${diffDays} day${diffDays > 1 ? 's' : ''}`;
            } else if (diffHours === 0) {
                responseTimeString = '< 1 hour';
            }

            await supabase
                .from('freelancer_profiles')
                .update({ response_time: responseTimeString })
                .eq('id', request.freelancer_id);
        } catch (err) {
            console.error("Failed to update response time: ", err);
        }

        const { data: freelancer } = await supabase.from('profiles').select('name').eq('id', request.freelancer_id).single();
        const freelancerName = freelancer?.name || 'A freelancer';

        const title = status === 'accepted' ? 'Request Accepted!' : 'Request Declined';
        const message = status === 'accepted'
            ? `${freelancerName} has accepted your service request. Connecting you now!`
            : `${freelancerName} has unfortunately declined your request.`;

        await createNotification({
            userId: request.client_id,
            type: status === 'accepted' ? 'order_accepted' : 'order_cancelled',
            title,
            message,
            link: '/dashboard/client/requests',
            orderId: id
        });
    }
};
