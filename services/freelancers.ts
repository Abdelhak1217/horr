import { supabase } from '../lib/supabase';
import { FreelancerProfile, User } from '../types';

export interface PopulatedFreelancer extends FreelancerProfile {
    user: {
        name: string;
        avatar: string;
    };
}

export const getFreelancers = async (): Promise<PopulatedFreelancer[]> => {
    try {
        const { data, error } = await supabase
            .from('freelancer_profiles')
            .select(`
        *,
        profiles!inner(name, avatar)
      `);

        if (error) {
            console.error("Error fetching freelancers:", error);
            throw error;
        }

        // Transform data
        return (data || []).map(p => ({
            ...p,
            user: {
                name: p.profiles.name,
                avatar: p.profiles.avatar
            }
        }));
    } catch (error) {
        console.error("Failed to load freelancers", error);
        return [];
    }
};

export interface FullFreelancerProfile extends PopulatedFreelancer {
    portfolio: any[];
    gigs: any[];
    reviews: any[];
}

export const getFreelancerById = async (id: string): Promise<FullFreelancerProfile | null> => {
    try {
        const { data, error } = await supabase
            .from('freelancer_profiles')
            .select(`
                *,
                profiles!inner(name, avatar),
                portfolio_items(*),
                gigs:gigs!gigs_creator_id_fkey(*),
                reviews:reviews!reviews_target_id_fkey(*)
            `)
            .eq('id', id)
            .single();

        if (error) throw error;

        if (!data) return null;

        return {
            ...data,
            user: {
                name: data.profiles?.name || 'Unknown',
                avatar: data.profiles?.avatar || ''
            },
            portfolio: data.portfolio_items || [],
            gigs: data.gigs || [],
            reviews: data.reviews || []
        };
    } catch (error) {
        console.error("Failed to load freelancer profile", error);
        return null;
    }
};

export const toggleVerifiedStatus = async (freelancerId: string, isVerified: boolean): Promise<boolean> => {
    try {
        const { error } = await supabase
            .from('freelancer_profiles')
            .update({ is_verified: isVerified })
            .eq('id', freelancerId);

        if (error) throw error;
        return true;
    } catch (error) {
        console.error("Error toggling verification status:", error);
        return false;
    }
};
