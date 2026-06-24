import { supabase } from '../lib/supabase';

export const login = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });
    if (error) throw error;
    return data;
};

export const signup = async (email: string, password: string, fullName: string, role: 'client' | 'freelancer' = 'client') => {
    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                full_name: fullName,
                role: role,
                avatar_url: `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}`,
            },
        },
    });
    if (error) throw error;
    return data;
};

export const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
};
