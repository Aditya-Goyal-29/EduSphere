// @ts-nocheck
// =========================================================================
// EduSphere AI Tutor — Secure Supabase Edge Function (Deno)
// Deploy with:
//   npx supabase functions deploy ai-tutor
// Secrets:
//   GEMINI_API_KEY (required)
//   AI_PROVIDER_MODEL (optional override, defaults to gemini-3.8-flash)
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

  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Method not allowed. Use POST.' }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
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
    if (!supabaseUrl || !supabaseAnonKey) {
      return new Response(
        JSON.stringify({ error: 'Supabase environment variables are missing in Edge Function.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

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

    // 2. Parse and validate request body
    let payload;
    try {
      payload = await req.json();
    } catch {
      return new Response(
        JSON.stringify({ error: 'Invalid JSON request body.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { message, context = {}, language = 'EN' } = payload || {};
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
      context?.level ? `Student level: ${String(context.level).slice(0, 60)}.` : '',
      context?.courseTitle ? `Current course: ${String(context.courseTitle).slice(0, 120)}.` : '',
      context?.lessonTitle ? `Current lesson: ${String(context.lessonTitle).slice(0, 120)}.` : '',
      'Give a clear explanation, one practical example, and a short practice question when helpful. Remind learners to verify critical facts.'
    ]
      .filter(Boolean)
      .join(' ');

    const configuredModel = Deno.env.get('AI_PROVIDER_MODEL');
    const models = Array.from(
      new Set([configuredModel, 'gemini-3.8-flash', 'gemini-2.5-flash'].filter(Boolean))
    );
    let lastError = 'AI service temporarily unavailable.';

    for (const model of models) {
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`;
      const aiRes = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: message.trim().slice(0, 2000) }] }],
          generationConfig: { temperature: 0.5, maxOutputTokens: 700 }
        })
      });

      if (aiRes.ok) {
        const data = await aiRes.json();
        const reply =
          data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
          'I could not generate a response right now. Please try rephrasing your question.';
        return new Response(
          JSON.stringify({ reply, provider: 'gemini', model }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const errText = await aiRes.text();
      console.error(`Gemini (${model}) error ${aiRes.status}:`, errText);
      try {
        const parsed = JSON.parse(errText);
        lastError = parsed?.error?.message || `Gemini HTTP ${aiRes.status}`;
      } catch {
        lastError = `Gemini HTTP ${aiRes.status}`;
      }
    }

    return new Response(
      JSON.stringify({ error: lastError }),
      { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('AI Tutor error:', err);
    return new Response(
      JSON.stringify({ error: 'Unexpected server error.' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
