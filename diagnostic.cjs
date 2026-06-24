const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function runTest() {
    console.log("--- DIAGNOSTIC SCRIPT ---");

    // 1. Test Messages Insert
    console.log("\n1. Testing Messages Insert...");
    const { data: msgData, error: msgErr } = await supabase
        .from('messages')
        .insert({
            conversation_id: "00000000-0000-0000-0000-000000000000",
            sender_id: "11111111-1111-1111-1111-111111111111",
            text: "Diagnostic test message",
            is_read: false
        });
    console.log("Messages Error:", msgErr ? msgErr : "None (Success or RLS swallowed it via silently failing without returning rows -> wait, insert usually errors on RLS violation)");

    // 2. Test Orders Insert
    console.log("\n2. Testing Orders Insert...");
    const { data: ordData, error: ordErr } = await supabase
        .from('orders')
        .insert({
            id: `TEST-${Date.now()}`,
            gig_id: "00000000-0000-0000-0000-000000000000",
            buyer_id: "11111111-1111-1111-1111-111111111111",
            seller_id: "22222222-2222-2222-2222-222222222222",
            title: "Test Order",
            price: 50,
            status: "In Progress"
        });
    console.log("Orders Error:", ordErr ? ordErr : "None");

    // 3. Test Storage Bucket
    console.log("\n3. Testing Storage Upload...");
    // Create a dummy 1KB file
    const dummyContent = new Uint8Array(1024).fill(0);
    const { data: storageData, error: storageErr } = await supabase.storage
        .from('gig-assets')
        .upload(`test-video-${Date.now()}.mp4`, dummyContent, { contentType: 'video/mp4' });
    console.log("Storage Error:", storageErr ? storageErr : "None");
}

runTest();
