const { createClient } = require('@supabase/supabase-js');

// Read keys passed from command line env
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function runTest() {
    console.log("Testing Conversations...");
    // 1. Get raw conversations (no joins) to see if they exist
    const { data: convs, error: convErr } = await supabase.from('conversations').select('*').limit(1);
    console.log("Raw Conversations Error:", convErr ? convErr.message : "Success");

    if (!convErr) {
        // 2. Test the join query used by MessagingView
        const { data: jData, error: jErr } = await supabase
            .from('conversations')
            .select(`*, participant1:profiles!conversations_participant1_id_fkey(id), participant2:profiles!conversations_participant2_id_fkey(id)`)
            .limit(1);
        console.log("Join Query Error (Conversations):", jErr ? jErr.message : "Success");
    }

    console.log("\nTesting Orders...");
    const { data: ords, error: ordErr } = await supabase.from('orders').select('*').limit(1);
    console.log("Raw Orders Error:", ordErr ? ordErr.message : "Success");

    if (!ordErr) {
        const { data: ojData, error: ojErr } = await supabase
            .from('orders')
            .select(`*, buyer:profiles!orders_buyer_id_fkey(id), seller:profiles!orders_seller_id_fkey(id)`)
            .limit(1);
        console.log("Order Join Error:", ojErr ? ojErr.message : "Success");
    }
}

runTest();
