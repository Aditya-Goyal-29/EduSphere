// @ts-nocheck
// =========================================================================
// EduSphere AI Content Generator — Secure Supabase Edge Function (Deno)
// Generates practice quizzes, flashcards, and concise study summaries.
// Deploy with:
//   npx supabase functions deploy generate-quiz
// Uses existing GEMINI_API_KEY secret (never exposed in client code).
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

    let payload;
    try {
      payload = await req.json();
    } catch {
      return new Response(
        JSON.stringify({ error: 'Invalid JSON request body.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const topic = String(payload?.topic || '').trim().slice(0, 200);
    const mode = ['quiz', 'flashcards', 'summary'].includes(payload?.mode)
      ? payload.mode
      : 'quiz';
    const language = payload?.language === 'HI' ? 'HI' : 'EN';
    const level = String(payload?.level || 'Beginner').slice(0, 40);

    if (!topic) {
      return new Response(
        JSON.stringify({ error: 'Topic is required.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const geminiKey = Deno.env.get('GEMINI_API_KEY');
    if (!geminiKey) {
      return new Response(
        JSON.stringify({ error: 'GEMINI_API_KEY is not configured.' }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const langInstruction = language === 'HI'
      ? 'Write all explanations and text in simple Hindi (technical terms in English ok).'
      : 'Write in clear, concise English.';

    const promptMap = {
      quiz: `Create exactly 3 multiple-choice practice questions on "${topic}" for a ${level} learner. ${langInstruction} Return ONLY valid JSON matching: {"items":[{"question":"...","options":["A","B","C","D"],"answerIndex":0,"explanation":"..."}]}`,
      flashcards: `Create exactly 4 concise study flashcards on "${topic}" for a ${level} learner. ${langInstruction} Return ONLY valid JSON matching: {"items":[{"front":"...","back":"..."}]}`,
      summary: `Write a crisp study summary of "${topic}" for a ${level} learner. ${langInstruction} Return ONLY valid JSON matching: {"title":"...","bullets":["...","...","...","..."],"nextStep":"..."}`
    };

    const configuredModel = Deno.env.get('AI_PROVIDER_MODEL');
    const models = Array.from(
      new Set([configuredModel, 'gemini-3.8-flash', 'gemini-2.5-flash'].filter(Boolean))
    );

    for (const model of models) {
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`;
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: promptMap[mode] }] }],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 900,
            responseMimeType: 'application/json'
          }
        })
      });

      if (res.ok) {
        const json = await res.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
        const parsed = JSON.parse(text);
        return new Response(
          JSON.stringify({ mode, topic, data: parsed, model }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    return new Response(
      JSON.stringify({ error: 'Unable to generate study content right now.' }),
      { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('generate-quiz error:', err);
    return new Response(
      JSON.stringify({ error: 'Unexpected server error.' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
