import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Check,
  Copy,
  FileText,
  Layers,
  ListChecks,
  Send,
  Sparkles,
  Trash2,
  User
} from 'lucide-react';
import { askAITutor } from '../services/aiService';
import { generateStudyContent } from '../services/ecosystemService';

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
  const [tab, setTab] = useState('chat'); // 'chat' | 'study'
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

  // Study Lab (AI Quiz / Flashcards / Summary Generator — M9)
  const [studyTopic, setStudyTopic] = useState(initialContext?.lessonTitle || 'Python Dictionaries');
  const [studyMode, setStudyMode] = useState('quiz');
  const [studyLoading, setStudyLoading] = useState(false);
  const [studyResult, setStudyResult] = useState(null);
  const [selectedQuizOpts, setSelectedQuizOpts] = useState({});
  const [flippedCards, setFlippedCards] = useState({});
  const [cardStatus, setCardStatus] = useState({}); // idx -> 'known' | 'review'

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  useEffect(() => {
    if (initialContext?.lessonTitle) {
      setStudyTopic(initialContext.lessonTitle);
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

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!studyTopic.trim() || studyLoading) return;
    setStudyLoading(true);
    setStudyResult(null);
    setSelectedQuizOpts({});
    setFlippedCards({});
    setCardStatus({});
    const res = await generateStudyContent({
      topic: studyTopic.trim(),
      mode: studyMode,
      language,
      level: level || 'Beginner'
    });
    setStudyResult(res);
    setStudyLoading(false);
  };

  const prompts = STARTER_PROMPTS[language] || STARTER_PROMPTS.EN;

  return (
    <div className="content view-fade">
      <div className="view-header">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" />
            {language === 'HI' ? 'पर्सनल अध्ययन सहायक' : 'AI INTELLIGENCE LAYER'}
          </div>
          <h1>{language === 'HI' ? 'EduSphere AI ट्यूटर' : 'EduSphere AI Tutor'}</h1>
          <p className="welcome-copy">
            {language === 'HI'
              ? 'हिन्दी, English या Hinglish में सवाल पूछें या अभ्यास क्विज़, फ़्लैशकार्ड और सारांश बनाएं।'
              : 'Ask doubts in English, Hindi, or Hinglish — or generate custom quizzes, flashcards, and summaries.'}
          </p>
        </div>

        <div className="filter-pills">
          <button
            type="button"
            className={`filter-pill ${tab === 'chat' ? 'active' : ''}`}
            onClick={() => setTab('chat')}
          >
            <Bot size={13} style={{ verticalAlign: -2, marginRight: 5 }} />
            {language === 'HI' ? 'चैट ट्यूटर' : 'Ask Tutor'}
          </button>
          <button
            type="button"
            className={`filter-pill ${tab === 'study' ? 'active' : ''}`}
            onClick={() => setTab('study')}
          >
            <Sparkles size={13} style={{ verticalAlign: -2, marginRight: 5 }} />
            {language === 'HI' ? 'AI स्टडी लैब' : 'AI Study Lab'}
          </button>
          {tab === 'chat' && messages.length > 0 && (
            <button type="button" className="secondary-btn" onClick={onClearChat}>
              <Trash2 size={14} /> {language === 'HI' ? 'साफ करें' : 'Clear'}
            </button>
          )}
        </div>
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

      {tab === 'chat' ? (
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
      ) : (
        <div className="panel-card study-lab-panel">
          <form className="study-lab-form" onSubmit={handleGenerate}>
            <div className="form-group">
              <label htmlFor="study-topic">Topic to generate study material for</label>
              <input
                id="study-topic"
                value={studyTopic}
                onChange={(e) => setStudyTopic(e.target.value)}
                placeholder="e.g., Python Loops, SQL Joins, Neural Networks..."
                required
              />
            </div>

            <div className="choice-row" style={{ marginBottom: 14 }}>
              <button
                type="button"
                className={studyMode === 'quiz' ? 'choice selected' : 'choice'}
                onClick={() => setStudyMode('quiz')}
              >
                <ListChecks size={15} /> Practice Quiz
              </button>
              <button
                type="button"
                className={studyMode === 'flashcards' ? 'choice selected' : 'choice'}
                onClick={() => setStudyMode('flashcards')}
              >
                <Layers size={15} /> Flashcards
              </button>
              <button
                type="button"
                className={studyMode === 'summary' ? 'choice selected' : 'choice'}
                onClick={() => setStudyMode('summary')}
              >
                <FileText size={15} /> Summary
              </button>
            </div>

            <button type="submit" className="assessment-cta" disabled={studyLoading}>
              <Sparkles size={15} />
              {studyLoading ? 'Generating...' : `Generate ${studyMode}`}
            </button>
          </form>

          {studyResult && (
            <div className="study-result-area">
              <div className="lesson-meta-bar" style={{ marginBottom: 12 }}>
                <span className={studyResult.live ? 'mode-pill live' : 'mode-pill'}>
                  {studyResult.live ? 'Generated by Live AI' : 'Study Template (deploy generate-quiz for live AI)'}
                </span>
              </div>

              {studyResult.mode === 'quiz' && (
                <div className="graded-review-list">
                  {(studyResult.data?.items || []).map((q, qi) => {
                    const picked = selectedQuizOpts[qi];
                    return (
                      <div className="quiz-question-card" key={qi}>
                        <h4>{qi + 1}. {q.question}</h4>
                        <div className="quiz-options">
                          {(q.options || []).map((opt, oi) => {
                            let cls = 'quiz-option';
                            if (picked !== undefined) {
                              if (oi === q.answerIndex) cls += ' correct';
                              else if (oi === picked) cls += ' wrong';
                            }
                            return (
                              <button
                                key={opt}
                                type="button"
                                className={cls}
                                onClick={() => setSelectedQuizOpts((prev) => ({ ...prev, [qi]: oi }))}
                              >
                                <span>{opt}</span>
                              </button>
                            );
                          })}
                        </div>
                        {picked !== undefined && q.explanation && (
                          <p className="panel-muted" style={{ marginTop: 8 }}>{q.explanation}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {studyResult.mode === 'flashcards' && (
                <>
                  <div className="lesson-meta-bar" style={{ marginBottom: 10 }}>
                    <span className="xp-chip">
                      Known: {Object.values(cardStatus).filter((v) => v === 'known').length} / {(studyResult.data?.items || []).length}
                    </span>
                    <span className="mode-pill">
                      Needs revision: {Object.values(cardStatus).filter((v) => v === 'review').length}
                    </span>
                  </div>
                  <div className="career-grid">
                    {(studyResult.data?.items || []).map((card, idx) => {
                      const flipped = Boolean(flippedCards[idx]);
                      const status = cardStatus[idx];
                      return (
                        <div className="flashcard-wrap" key={idx}>
                          <button
                            type="button"
                            className={`flashcard-btn ${flipped ? 'flipped' : ''}`}
                            onClick={() => setFlippedCards((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                          >
                            <small>{flipped ? 'ANSWER (tap to flip)' : 'QUESTION (tap to reveal)'}</small>
                            <strong>{flipped ? card.back : card.front}</strong>
                          </button>
                          <div className="flashcard-actions">
                            <button
                              type="button"
                              className={`secondary-btn ${status === 'known' ? 'bookmark-active' : ''}`}
                              onClick={() => setCardStatus((prev) => ({ ...prev, [idx]: 'known' }))}
                            >
                              <Check size={13} /> Known
                            </button>
                            <button
                              type="button"
                              className={`secondary-btn ${status === 'review' ? 'review-active' : ''}`}
                              onClick={() => setCardStatus((prev) => ({ ...prev, [idx]: 'review' }))}
                            >
                              Needs revision
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {studyResult.mode === 'summary' && (
                <div className="takeaways-box">
                  <h4>{studyResult.data?.title || studyResult.topic}</h4>
                  <ul>
                    {(studyResult.data?.bullets || []).map((b, i) => (
                      <li key={i}>
                        <Check size={14} />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                  {studyResult.data?.nextStep && (
                    <p className="panel-muted" style={{ marginTop: 10 }}>
                      <strong>Next step:</strong> {studyResult.data.nextStep}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
