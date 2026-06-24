import { supabase } from '../lib/supabase';
import { User } from '../types';

export const updateProfile = async (userId: string, updates: Partial<User>) => {
    const { data, error } = await supabase
        .from('profiles')
        .update({
            name: updates.name,
            avatar: updates.avatar,
            // Note: we might not want clients to update their own balance directly.
        })
        .eq('id', userId)
        .select()
        .single();

    if (error) throw error;
    return data;
};

export const getProfileById = async (userId: string) => {
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

    if (error) throw error;
    return data;
}
