import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import "https://deno.land/x/xhr@0.1.0/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  console.log('Edge function received request:', req.method);
  
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    console.log('Handling CORS preflight request');
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Parsing request body');
    const { messages } = await req.json();
    
    if (!messages || !Array.isArray(messages)) {
      console.error('Invalid request: Messages array is required');
      throw new Error('Messages array is required');
    }

    // Get the OpenAI API key from environment variables
    const openaiApiKey = Deno.env.get('OPENAI_API_KEY');
    
    if (!openaiApiKey) {
      console.error('OpenAI API key is not set in environment variables');
      throw new Error('API key configuration is missing');
    }

    // Add system message to provide context about the platform
    const systemMessage = {
      role: "system",
      content: `You are a helpful assistant for an AR Freelance Platform. 
      This platform connects freelancers specializing in AR/VR development with clients.
      Freelancers can create profiles, showcase their skills, and apply to projects.
      Clients can post projects, browse freelancer profiles, and hire talent.
      Features include AR/VR project previews, portfolio displays, and rating systems.
      Keep your answers concise, friendly and focused on helping users navigate and use the platform.`
    };
    
    const fullMessages = [systemMessage, ...messages];

    console.log('OpenAI API key exists:', !!openaiApiKey);
    console.log('OpenAI API key length:', openaiApiKey?.length);
    console.log('Calling OpenAI API with messages:', JSON.stringify(fullMessages));

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: fullMessages,
        temperature: 0.7,
        max_tokens: 500,
      }),
    });

    console.log('OpenAI API response status:', response.status);
    
    if (!response.ok) {
      const errorData = await response.text();
      console.error('OpenAI API error response:', errorData);
      throw new Error(`Error from OpenAI API: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log('OpenAI API response data structure:', Object.keys(data));
    
    if (data.error) {
      console.error('OpenAI API error:', data.error);
      throw new Error(data.error.message || 'Error calling OpenAI API');
    }

    console.log('Successfully received response from OpenAI');
    
    return new Response(JSON.stringify({
      message: data.choices[0].message.content,
      role: data.choices[0].message.role
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in chatbot function:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
