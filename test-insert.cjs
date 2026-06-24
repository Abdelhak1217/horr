const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function runTest() {
    console.log("Testing insert...");

    // Attempting to create a conversation with a fake ID just to see if RLS blocks it
    const { data, error } = await supabase
        .from('conversations')
        .insert({
            participant1_id: "00000000-0000-0000-0000-000000000000",
            participant2_id: "11111111-1111-1111-1111-111111111111",
            status: 'active'
        })
        .select()
        .single();

    console.log("Insert Error:", error ? error.message : "Success");
}

runTest();
