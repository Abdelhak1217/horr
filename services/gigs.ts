import { supabase } from '../lib/supabase';
import { DetailedGig, Gig } from '../types';

export const getGigs = async (filters?: { category?: string; query?: string; minPrice?: number; maxPrice?: number }) => {
    let query = supabase
        .from('gigs')
        .select('*, creator:profiles(name, avatar, level:role)');
    // In a real app we might join a stats view for ratings.

    if (filters?.category && filters.category !== 'All Categories') {
        query = query.eq('category', filters.category);
    }
    if (filters?.query) {
        query = query.ilike('title', `%${filters.query}%`);
    }
    if (filters?.minPrice !== undefined) {
        query = query.gte('base_price', filters.minPrice);
    }
    if (filters?.maxPrice !== undefined) {
        query = query.lte('base_price', filters.maxPrice);
    }

    const { data, error } = await query;
    if (error) throw error;

    // Transform to match front-end interface
    return data.map(gig => ({
        id: gig.id,
        creatorId: gig.creator_id,
        title: gig.title,
        priceUSD: gig.base_price,
        priceDZD: gig.base_price_dzd || (gig.base_price * 200),
        views: gig.views,
        orders: gig.orders_count,
        image: gig.image || '',
        videoUrl: gig.video_url,
        category: gig.category,
        deliveryTime: gig.delivery_time,
        description: gig.description,
        gallery: gig.gallery || [],
        packagesData: gig.packages,
        seller: {
            name: gig.creator?.name || 'Unknown',
            avatar: gig.creator?.avatar || '',
            rating: 5.0, // Mock implementation or missing DB field
            level: gig.creator?.level || 'New Seller',
            reviewsCount: 0,
        }
    })) as Gig[];
};

export const getGigById = async (id: string) => {
    const { data: gig, error } = await supabase
        .from('gigs')
        .select('*, creator:profiles(name, avatar, role)')
        .eq('id', id)
        .single();

    if (error) throw error;

    // Fetch reviews (public)
    const { data: reviews } = await supabase
        .from('reviews')
        .select('*, author:profiles(name, avatar)')
        .eq('gig_id', id);

    const mappedReviews = (reviews || []).map(r => ({
        id: r.id,
        author: r.author?.name || 'Unknown',
        avatar: r.author?.avatar || '',
        rating: r.rating,
        comment: r.comment,
        date: r.created_at,
        helpfulCount: r.helpful_count,
        sellerResponse: r.seller_response
    }));

    // Construct DetailedGig
    return {
        id: gig.id,
        creatorId: gig.creator_id,
        title: gig.title,
        priceUSD: gig.base_price,
        priceDZD: gig.base_price_dzd || (gig.base_price * 200),
        views: gig.views,
        orders: gig.orders_count,
        image: gig.image || '',
        videoUrl: gig.video_url,
        category: gig.category,
        deliveryTime: gig.delivery_time,
        description: gig.description || '',
        gallery: gig.gallery || [],
        packagesData: gig.packages,
        seller: {
            name: gig.creator?.name || 'Unknown',
            avatar: gig.creator?.avatar || '',
            rating: 5.0,
            level: 'Top Rated',
            reviewsCount: mappedReviews.length,
        },
        images: gig.gallery || [gig.image].filter(Boolean),
        packages: gig.packages ? Object.keys(gig.packages).map(k => ({
            type: k.charAt(0).toUpperCase() + k.slice(1),
            ...gig.packages[k]
        })) : [],
        faqs: [], // Need FAQ table eventually
        reviews: mappedReviews,
        ratingStats: {
            average: mappedReviews.reduce((acc, r) => acc + r.rating, 0) / (mappedReviews.length || 1),
            total: mappedReviews.length,
            distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } // Mocked distribution
        }
    } as DetailedGig;
};

export const createGig = async (gigData: Partial<Gig>) => {
    const { data, error } = await supabase
        .from('gigs')
        .insert({
            title: gigData.title,
            base_price: gigData.priceUSD,
            base_price_dzd: gigData.priceDZD,
            image: gigData.image,
            video_url: gigData.videoUrl,
            category: gigData.category,
            delivery_time: gigData.deliveryTime,
            description: gigData.description,
            gallery: gigData.gallery,
            packages: gigData.packagesData,
            creator_id: gigData.creatorId
        })
        .select('*, creator:profiles(name, avatar, role)')
        .single();

    if (error) throw error;
    
    // Return mapped Gig
    return {
        id: data.id,
        creatorId: data.creator_id,
        title: data.title,
        priceUSD: data.base_price,
        priceDZD: data.base_price_dzd || (data.base_price * 200),
        views: data.views || 0,
        orders: data.orders_count || 0,
        image: data.image || '',
        videoUrl: data.video_url,
        category: data.category,
        deliveryTime: data.delivery_time,
        description: data.description,
        gallery: data.gallery || [],
        packagesData: data.packages,
        seller: {
            name: data.creator?.name || 'Unknown',
            avatar: data.creator?.avatar || '',
            rating: 5.0,
            level: data.creator?.role || 'New Seller',
            reviewsCount: 0,
        }
    } as Gig;
};

export const updateGig = async (id: string, updates: Partial<Gig>) => {
    const dbUpdates: any = {};
    if (updates.title) dbUpdates.title = updates.title;
    if (updates.priceUSD) dbUpdates.base_price = updates.priceUSD;
    if (updates.priceDZD) dbUpdates.base_price_dzd = updates.priceDZD;
    if (updates.image) dbUpdates.image = updates.image;
    if (updates.videoUrl) dbUpdates.video_url = updates.videoUrl;
    if (updates.category) dbUpdates.category = updates.category;
    if (updates.deliveryTime) dbUpdates.delivery_time = updates.deliveryTime;
    if (updates.description) dbUpdates.description = updates.description;
    if (updates.gallery) dbUpdates.gallery = updates.gallery;
    if (updates.packagesData) dbUpdates.packages = updates.packagesData;

    const { data, error } = await supabase
        .from('gigs')
        .update(dbUpdates)
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data;
};

export const deleteGig = async (id: string) => {
    const { error } = await supabase.from('gigs').delete().eq('id', id);
    if (error) throw error;
};
