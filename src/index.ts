// =========================================================================
// EduSphere AI Tutor — Secure Supabase Edge Function (Deno)
// Deploy with:
//   supabase functions deploy ai-tutor
//   supabase secrets set GEMINI_API_KEY=your_key_here
//
// Keeps private AI API keys strictly on the server (never in React code).
// =========================================================================

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
};

Deno.serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        // 1. Verify authenticated Supabase user
        const authHeader = req.headers.get('Authorization');
        if (!authHeader) {
            return new Response(
                JSON.stringify({ error: 'Authentication required.' }),
                { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
        }

        const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
        const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
        const supabase = createClient(supabaseUrl, supabaseAnonKey, {
            global: { headers: { Authorization: authHeader } }
        });

        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) {
            return new Response(
                JSON.stringify({ error: 'Invalid or expired session.' }),
                { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
        }

        // 2. Parse request body
        const { message, context = {}, language = 'EN' } = await req.json();
        if (!message || typeof message !== 'string' || !message.trim()) {
            return new Response(
                JSON.stringify({ error: 'Message is required.' }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
        }

        // 3. Check configured AI provider key
        const geminiKey = Deno.env.get('GEMINI_API_KEY');
        if (!geminiKey) {
            return new Response(
                JSON.stringify({ error: 'AI provider key is not configured on the server.' }),
                { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
        }

        const systemPrompt = [
            'You are EduSphere AI Tutor, a friendly, concise educational mentor.',
            `Reply in ${language === 'HI' ? 'Hindi (clear, simple Devanagari; Hinglish ok if user writes Hinglish)' : 'clear, simple English (or Hinglish if the user asks in Hinglish)'}.`,
            context.level ? `Student level: ${context.level}.` : '',
            context.courseTitle ? `Current course: ${context.courseTitle}.` : '',
            context.lessonTitle ? `Current lesson: ${context.lessonTitle}.` : '',
            'Give a clear explanation, one practical example, and a short practice question when helpful. Remind learners to verify critical facts.'
        ]
            .filter(Boolean)
            .join(' ');

        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`;
        const aiRes = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                system_instruction: { parts: [{ text: systemPrompt }] },
                contents: [{ role: 'user', parts: [{ text: message.slice(0, 2000) }] }],
                generationConfig: { temperature: 0.5, maxOutputTokens: 700 }
            })
        });

        if (!aiRes.ok) {
            const errBody = await aiRes.text();
            console.error('Gemini API error:', errBody);
            return new Response(
                JSON.stringify({ error: 'AI service temporarily unavailable.' }),
                { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
        }

        const data = await aiRes.json();
        const reply =
            data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
            'I could not generate a response right now. Please try rephrasing your question.';

        return new Response(
            JSON.stringify({ reply, provider: 'gemini' }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    } catch (err) {
        console.error('AI Tutor error:', err);
        return new Response(
            JSON.stringify({ error: 'Unexpected server error.' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }
});
