import { useState, useRef, useCallback } from 'react';
import { createSession, sendPrompt } from './api';
import './App.css';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isStreaming?: boolean;
}

interface PiEvent {
  type: string;
  text?: string;
  assistantMessageEvent?: {
    type: string;
    delta?: string;
  };
}

function App() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCreateSession = useCallback(async () => {
    try {
      setError(null);
      const session = await createSession();
      setSessionId(session.sessionId);
      setMessages([
        {
          id: 'welcome',
          role: 'assistant',
          content: `Session created! Model: ${session.model || 'default'}`,
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create session');
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !sessionId || isLoading) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: input.trim(),
    };

    const assistantMessage: Message = {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: '',
      isStreaming: true,
    };

    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    setInput('');
    setIsLoading(true);
    setError(null);

    try {
      await sendPrompt(sessionId, userMessage.content, (event) => {
        const typedEvent = event as PiEvent;

        if (typedEvent.type === 'message_update' && typedEvent.assistantMessageEvent?.type === 'text_delta') {
          const delta = typedEvent.assistantMessageEvent.delta;
          if (delta) {
            setMessages((prev) => {
              const last = prev[prev.length - 1];
              if (last.role !== 'assistant') return prev;
              return [...prev.slice(0, -1), { ...last, content: last.content + delta }];
            });
          }
        } else if (typedEvent.type === 'done') {
          setMessages((prev) => {
            const last = prev[prev.length - 1];
            if (last.role !== 'assistant') return prev;
            return [...prev.slice(0, -1), { ...last, content: typedEvent.text || last.content, isStreaming: false }];
          });
        }

        scrollToBottom();
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send prompt');
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last.role !== 'assistant') return prev;
        return [...prev.slice(0, -1), { ...last, isStreaming: false }];
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🥧 Pi Agent Chat</h1>
        <div className="session-info">
          {sessionId ? (
            <span className="session-id">Session: {sessionId.slice(0, 8)}...</span>
          ) : (
            <button onClick={handleCreateSession} className="btn-primary">
              Start Session
            </button>
          )}
        </div>
      </header>

      <main className="chat-container">
        {messages.length === 0 && !sessionId && (
          <div className="empty-state">
            <h2>Welcome to Pi Agent Chat</h2>
            <p>Click "Start Session" to begin chatting with Pi agent.</p>
          </div>
        )}

        <div className="messages">
          {messages.map((message) => (
            <div key={message.id} className={`message ${message.role}`}>
              <div className="message-avatar">{message.role === 'user' ? '👤' : '🥧'}</div>
              <div className="message-content">
                {message.content || (message.isStreaming ? 'Thinking...' : '')}
                {message.isStreaming && <span className="cursor">▊</span>}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {error && <div className="error-banner">{error}</div>}
      </main>

      <footer className="input-container">
        <form onSubmit={handleSubmit} className="input-form">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={sessionId ? 'Type your message...' : 'Start a session first'}
            disabled={!sessionId || isLoading}
            rows={1}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
          />
          <button type="submit" disabled={!sessionId || !input.trim() || isLoading}>
            {isLoading ? '...' : 'Send'}
          </button>
        </form>
      </footer>
    </div>
  );
}

export default App;
