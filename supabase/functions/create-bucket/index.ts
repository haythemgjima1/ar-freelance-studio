
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.31.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }
  
  try {
    // Create a Supabase client with the Auth context of the logged in user
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );
    
    // Create storage bucket for message attachments if it doesn't exist
    const { data: buckets } = await supabaseClient.storage.listBuckets();
    
    const bucketExists = buckets?.some(bucket => bucket.name === 'message_attachments');
    
    if (!bucketExists) {
      const { error } = await supabaseClient.storage.createBucket('message_attachments', {
        public: true,
        fileSizeLimit: 10485760, // 10MB limit
      });
      
      if (error) {
        throw error;
      }
      
      // Set RLS policy for the bucket to allow authenticated users to upload files
      const { error: policyError } = await supabaseClient.rpc('create_storage_policy', {
        bucket_name: 'message_attachments',
        policy_name: 'authenticated_can_upload',
        definition: '(role() = \'authenticated\' AND bucket_id = \'message_attachments\' AND auth.uid() = owner)',
        policy_type: 'INSERT'
      });
      
      if (policyError) {
        console.error('Error setting policy:', policyError);
      }
    }
    
    return new Response(JSON.stringify({ 
      success: true, 
      message: bucketExists ? 'Bucket already exists' : 'Bucket created' 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
