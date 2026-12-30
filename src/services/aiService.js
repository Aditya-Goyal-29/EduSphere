import { supabase } from '../lib/supabaseClient';

/**
 * Calls the secure Supabase Edge Function `ai-tutor` so no private AI API
 * keys are ever exposed in the frontend.
 *
 * If the Edge Function is not deployed yet or the network is offline,
 * falls back cleanly to a structured local study explanation clearly
 * marked as `mode: 'offline-helper'`.
 */
export async function askAITutor({ message, context = {}, language = 'EN' }) {
  let reason = 'Live AI function not reachable yet.';
  try {
    const { data, error } = await supabase.functions.invoke('ai-tutor', {
      body: { message, context, language }
    });

    if (!error && data?.reply) {
      return {
        reply: data.reply,
        mode: 'live-ai'
      };
    }

    if (error) {
      let detail = error.message || '';
      if (error.context && typeof error.context.json === 'function') {
        try {
          const body = await error.context.json();
          if (body?.error) detail = body.error;
        } catch {
          // Ignore JSON parse errors
        }
      }
      reason = detail || 'Edge Function returned an error.';
      console.warn('[AI Tutor] Live AI unavailable, using offline helper:', reason);
    } else if (data?.error) {
      reason = data.error;
      console.warn('[AI Tutor] Live AI error:', reason);
    }
  } catch (err) {
    reason = err?.message || 'Network error calling ai-tutor Edge Function.';
    console.warn('[AI Tutor] Exception calling ai-tutor:', reason);
  }

  return {
    reply: buildOfflineStudyReply(message, context, language),
    mode: 'offline-helper',
    reason
  };
}

function buildOfflineStudyReply(message, context, language) {
  const q = message.toLowerCase();
  const isHi = language === 'HI';
  const lessonNote = context.lessonTitle
    ? isHi
      ? ` (संदर्भ: ${context.lessonTitle})`
      : ` (Context: ${context.lessonTitle})`
    : '';

  if (q.includes('python') || q.includes('loop') || q.includes('variable') || q.includes('dict')) {
    return isHi
      ? `**पायथन त्वरित गाइड${lessonNote}**\n\n- **Variables:** डेटा सेव करने के लिए स्पष्ट नाम रखें (जैसे \`monthly_budget = 2500\`).\n- **Loops:** जब किसी लिस्ट के हर आइटम पर काम करना हो तो \`for\` लूप इस्तेमाल करें।\n- **Dictionaries:** कैटेगरी और उसके टोटल को जोड़ने के लिए \`totals.get(cat, 0) + amount\` सबसे साफ तरीका है।\n\n**अभ्यास सवाल:** क्या आप 3 खर्चों का टोटल निकालने वाला एक छोटा Python script लिख सकते हैं?`
      : `**Python Quick Guide${lessonNote}**\n\n- **Variables:** Use descriptive names like \`monthly_budget = 2500\` and convert user text with \`int()\` or \`float()\` before math.\n- **Loops:** Use a \`for\` loop when visiting each item in a list; use \`while\` when waiting for a condition.\n- **Dictionaries:** Use \`totals[cat] = totals.get(cat, 0) + amount\` to sum spending safely.\n\n**Quick practice:** Try writing a 5-line snippet that totals 3 expenses and prints the highest category.`;
  }

  if (q.includes('ai') || q.includes('machine learning') || q.includes('prompt')) {
    return isHi
      ? `**AI और Prompting की सरल समझ${lessonNote}**\n\n- **AI कैसे सीखता है:** यह उदाहरणों (data) में पैटर्न पहचानकर सबसे संभावित उत्तर देता है—इसलिए ज़रूरी तथ्यों की जाँच हमेशा करें।\n- **अच्छा Prompt:** लक्ष्य + संदर्भ + फ़ॉर्मैट (जैसे: *"बुलेट पॉइंट्स में 2 उदाहरण के साथ समझाएं"*).\n\n**अभ्यास सवाल:** अपने किसी सामान्य सवाल को भूमिका और आउटपुट फ़ॉर्मैट जोड़कर बेहतर बनाएं।`
      : `**Simple AI & Prompting Guide${lessonNote}**\n\n- **How AI learns:** Models spot statistical patterns in examples and predict plausible outputs—so always verify critical facts.\n- **Better prompts:** Combine **Goal + Context + Format** (e.g., *"Explain loops to a beginner with 1 expense-tracker example in 4 bullets"*).\n\n**Quick practice:** Rewrite one vague question you had today into a specific prompt with an audience and format.`;
  }

  if (q.includes('quiz') || q.includes('practice') || q.includes('question')) {
    return isHi
      ? `**अभ्यास क्विज़${lessonNote}**\n\n1. इस टॉपिक को 1 वाक्य में अपने शब्दों में कैसे समझाएंगे?\n2. इससे आप आज कौन-सी एक छोटी असली समस्या हल कर सकते हैं?\n3. इसमें सबसे आम गलती क्या होती है जिससे बचना चाहिए?\n\nअपने जवाब यहाँ भेजें और चरण-दर-चरण सुधारें!`
      : `**Quick Self-Test${lessonNote}**\n\n1. How would you explain this concept to a friend in one clear sentence?\n2. What small real-world problem could you solve using it today?\n3. What is one common mistake beginners should watch out for?\n\nTry answering here to lock in the concept!`;
  }

  if (q.includes('web') || q.includes('react') || q.includes('css') || q.includes('html')) {
    return isHi
      ? `**Web Development टिप्स${lessonNote}**\n\n- सही semantic HTML (\`header\`, \`nav\`, \`main\`, \`button\`) से एक्सेसिबिलिटी बेहतर होती है।\n- कार्ड ग्रिड के लिए CSS Grid और टूलबार/रो के लिए Flexbox उपयोग करें।\n- React में state को हमेशा immutable तरीके से अपडेट करें (\`[...prev, item]\`)।\n\n**अभ्यास सवाल:** अपने पेज की चौड़ाई 360px पर चेक करें—क्या हर बटन आसानी से दिख रहा है?`
      : `**Web Development Tips${lessonNote}**\n\n- Use semantic HTML (\`header\`, \`nav\`, \`main\`, \`button\`) for accessibility and clean keyboard navigation.\n- Use **CSS Grid** for 2D card layouts and **Flexbox** for single-row toolbars.\n- In React, update arrays immutably (\`setItems(prev => [...prev, item])\`).\n\n**Quick practice:** Test your layout at 360px mobile width and check that every button has comfortable spacing.`;
  }

  return isHi
    ? `**अध्ययन सहायक${lessonNote}**\n\n"${message}" को समझने का सबसे अच्छा तरीका:\n1. **मुख्य विचार:** इसे 1 सरल वाक्य में लिखें।\n2. **असली उदाहरण:** इसे रोज़मर्रा के किसी काम से जोड़ें।\n3. **अभ्यास:** 5 मिनट में एक छोटा उदाहरण बनाकर जाँचें।\n\n*(लाइव AI उत्तरों के लिए Supabase Edge Function \`ai-tutor\` को \`GEMINI_API_KEY\` के साथ डिप्लॉय करें।)*`
    : `**Study Coach${lessonNote}**\n\nA clear way to break down *"${message}"*:\n1. **Core idea:** State what problem it solves in one simple sentence.\n2. **Real example:** Connect it to an everyday task (budget, study plan, or message).\n3. **Mini-practice:** Spend 5 minutes applying it in a small example.\n\n*(Tip: Deploy \`supabase/functions/ai-tutor\` with your server-side \`GEMINI_API_KEY\` secret to unlock live AI responses.)*`;
}
