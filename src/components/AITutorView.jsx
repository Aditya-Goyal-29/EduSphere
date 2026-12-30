import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Check,
  Copy,
  Send,
  Sparkles,
  Trash2,
  User
} from 'lucide-react';
import { askAITutor } from '../services/aiService';

const STARTER_PROMPTS = {
  EN: [
    'Explain Python dictionaries with an expense tracker example',
    'Explain machine learning in simple words',
    'Give me 3 practice questions on web layouts',
    'How do I structure a clear 3-minute presentation?'
  ],
  HI: [
    'Python dictionary को आसान उदाहरण से समझाएं',
    'मशीन लर्निंग सरल शब्दों में समझाएं',
    'वेब डेवलपमेंट पर 3 अभ्यास सवाल दें',
    'प्रेजेंटेशन को स्पष्ट कैसे बनाएं?'
  ]
};

export default function AITutorView({
  messages,
  onSendMessage,
  onClearChat,
  language,
  level,
  initialContext,
  onClearContext
}) {
  const [input, setInput] = useState(
    initialContext?.lessonTitle
      ? language === 'HI'
        ? `"${initialContext.lessonTitle}" को सरल उदाहरण के साथ समझाएं।`
        : `Explain "${initialContext.lessonTitle}" with a simple real-world example.`
      : ''
  );
  const [sending, setSending] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  useEffect(() => {
    if (initialContext?.lessonTitle) {
      setInput(
        language === 'HI'
          ? `"${initialContext.lessonTitle}" को सरल उदाहरण के साथ समझाएं।`
          : `Explain "${initialContext.lessonTitle}" with a simple real-world example.`
      );
    }
  }, [initialContext?.lessonTitle, language]);

  const sendPrompt = async (text) => {
    const clean = text.trim();
    if (!clean || sending) return;

    setInput('');
    setSending(true);
    onSendMessage({
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });

    const result = await askAITutor({
      message: clean,
      context: {
        level: level || 'Beginner',
        courseTitle: initialContext?.courseTitle,
        lessonTitle: initialContext?.lessonTitle
      },
      language
    });

    onSendMessage({
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      text: result.reply,
      mode: result.mode,
      reason: result.reason,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    setSending(false);
  };

  const handleCopy = async (msg) => {
    try {
      await navigator.clipboard.writeText(msg.text);
      setCopiedId(msg.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const prompts = STARTER_PROMPTS[language] || STARTER_PROMPTS.EN;

  return (
    <div className="content view-fade">
      <div className="view-header">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" />
            {language === 'HI' ? 'पर्सनल अध्ययन सहायक' : 'SECURE STUDY ASSISTANT'}
          </div>
          <h1>{language === 'HI' ? 'EduSphere AI ट्यूटर' : 'EduSphere AI Tutor'}</h1>
          <p className="welcome-copy">
            {language === 'HI'
              ? 'हिन्दी, English या Hinglish में सवाल पूछें—सरल व्याख्या, उदाहरण और अभ्यास प्रश्नों के लिए।'
              : 'Ask questions in English, Hindi, or Hinglish for simple explanations, examples, and quick quizzes.'}
          </p>
        </div>

        {messages.length > 0 && (
          <button type="button" className="secondary-btn" onClick={onClearChat}>
            <Trash2 size={15} /> {language === 'HI' ? 'चैट साफ करें' : 'Clear chat'}
          </button>
        )}
      </div>

      {initialContext?.lessonTitle && (
        <div className="tutor-context-bar">
          <Sparkles size={15} />
          <span>
            Context: <strong>{initialContext.courseTitle}</strong> → {initialContext.lessonTitle}
          </span>
          <button type="button" className="secondary-btn" onClick={onClearContext}>
            Clear context
          </button>
        </div>
      )}

      <div className="tutor-shell">
        <div className="tutor-messages">
          {messages.length === 0 ? (
            <div className="tutor-empty">
              <div className="panel-icon">
                <Bot size={26} />
              </div>
              <h3>
                {language === 'HI'
                  ? 'आज क्या सीखना चाहते हैं?'
                  : 'What would you like to understand today?'}
              </h3>
              <p>
                {language === 'HI'
                  ? 'नीचे से कोई सुझाव चुनें या अपना सवाल टाइप करें।'
                  : 'Pick a starter prompt below or type any concept, code snippet, or study question.'}
              </p>
              <div className="starter-prompt-grid">
                {prompts.map((p) => (
                  <button
                    key={p}
                    type="button"
                    className="starter-prompt-btn"
                    onClick={() => sendPrompt(p)}
                  >
                    <Sparkles size={13} />
                    <span>{p}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`tutor-msg ${msg.role === 'user' ? 'msg-user' : 'msg-ai'}`}
              >
                <div className="msg-avatar">
                  {msg.role === 'user' ? <User size={15} /> : <Bot size={16} />}
                </div>
                <div className="msg-bubble">
                  <div className="msg-meta">
                    <strong>
                      {msg.role === 'user'
                        ? language === 'HI' ? 'आप' : 'You'
                        : 'EduSphere AI Tutor'}
                    </strong>
                    <span>{msg.time}</span>
                    {msg.mode === 'offline-helper' && (
                      <em className="mode-pill">Offline Study Helper</em>
                    )}
                    {msg.mode === 'live-ai' && (
                      <em className="mode-pill live">Live AI</em>
                    )}
                  </div>
                  <div className="msg-text">{msg.text}</div>
                  {msg.mode === 'offline-helper' && msg.reason && (
                    <div className="msg-reason">Fallback reason: {msg.reason}</div>
                  )}
                  {msg.role === 'assistant' && (
                    <button
                      type="button"
                      className="msg-copy-btn"
                      onClick={() => handleCopy(msg)}
                    >
                      {copiedId === msg.id ? <Check size={12} /> : <Copy size={12} />}
                      {copiedId === msg.id ? 'Copied' : 'Copy'}
                    </button>
                  )}
                </div>
              </div>
            ))
          )}

          {sending && (
            <div className="tutor-msg msg-ai">
              <div className="msg-avatar"><Bot size={16} /></div>
              <div className="msg-bubble">
                <div className="msg-text muted">Thinking...</div>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form
          className="tutor-input-bar"
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(input);
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              language === 'HI'
                ? 'कोई भी सवाल पूछें (Hindi / English / Hinglish)...'
                : 'Ask a question in English, Hindi, or Hinglish...'
            }
            disabled={sending}
          />
          <button type="submit" className="assessment-cta" disabled={sending || !input.trim()}>
            <Send size={15} />
            <span>{language === 'HI' ? 'भेजें' : 'Send'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
