import { supabase } from '../lib/supabase';
import { PortfolioItem } from '../types';

export const getPortfolioItems = async (freelancerId: string): Promise<PortfolioItem[]> => {
    const { data, error } = await supabase
        .from('portfolio_items')
        .select('*')
        .eq('freelancer_id', freelancerId)
        .order('created_at', { ascending: false });

    if (error) {
        console.error("Error fetching portfolio items:", error);
        throw error;
    }
    return data || [];
};

export const addPortfolioItem = async (
    freelancerId: string,
    title: string,
    description: string,
    file: File
): Promise<PortfolioItem> => {

    // 1. Upload file to Supabase Storage
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`;
    const filePath = `${freelancerId}/${fileName}`;

    const { error: uploadError } = await supabase.storage
        .from('portfolio')
        .upload(filePath, file);

    if (uploadError) {
        console.error("Error uploading portfolio file:", uploadError);
        throw uploadError;
    }

    // 2. Get Public URL
    const { data: urlData } = supabase.storage
        .from('portfolio')
        .getPublicUrl(filePath);

    // 3. Determine media type
    const mediaType = file.type.startsWith('video/') ? 'video' : 'image';

    // 4. Insert DB Record
    const { data, error } = await supabase
        .from('portfolio_items')
        .insert({
            freelancer_id: freelancerId,
            title,
            description,
            media_url: urlData.publicUrl,
            media_type: mediaType
        })
        .select()
        .single();

    if (error) {
        console.error("Error inserting portfolio record:", error);
        throw error;
    }

    return data;
};

export const deletePortfolioItem = async (itemId: string): Promise<void> => {
    const { data: item } = await supabase.from('portfolio_items').select('media_url').eq('id', itemId).single();

    if (item && item.media_url) {
        // Extract file path from URL to delete from storage as well
        const urlParts = item.media_url.split('/portfolio/');
        if (urlParts.length > 1) {
            const filePath = urlParts[1];
            await supabase.storage.from('portfolio').remove([filePath]);
        }
    }

    const { error } = await supabase.from('portfolio_items').delete().eq('id', itemId);
    if (error) throw error;
};
