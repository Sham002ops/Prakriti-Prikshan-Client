import { useEffect, useRef, useState, useCallback } from 'react';
import { apiClient, extractApiErrorMessage, getWebSocketUrl, isBackendConfigured } from '../Config';
import { useAuth } from '../context/AuthContext';
import { UserMessage } from './UserMessage';
import { ProcessingIcon } from './ProcessingIcon';
import { PrakritiMessage } from './TextMessage';

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot' | 'system';
  text: string;
}

interface ChatBotProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ConversationsListResponse {
  conversations: Array<{ id: string; title: string | null }>;
}

interface ConversationMessagesResponse {
  messages: Array<{
    id: string;
    role: 'USER' | 'ASSISTANT' | 'SYSTEM';
    content: string;
  }>;
}

const STREAM_IDLE_TIMEOUT_MS = 25_000;

export default function ChatBot({ isOpen, onClose }: ChatBotProps) {
  const { isAuthenticated, token } = useAuth();
  const wsRef = useRef<WebSocket | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const messageRef = useRef<HTMLInputElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentBotMessageRef = useRef<string>('');
  const conversationIdRef = useRef<string | null>(
    localStorage.getItem('prakriti_active_conversation_id')
  );

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [typing, setTyping] = useState(false);
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [reconnectTick, setReconnectTick] = useState(0);

  const append = useCallback((m: Omit<ChatMessage, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setMessages((prev) => [...prev, { ...m, id }]);
  }, []);

  const updateLastBotMessage = useCallback((text: string) => {
    setMessages((prev) => {
      const updated = [...prev];
      for (let i = updated.length - 1; i >= 0; i--) {
        if (updated[i].sender === 'bot') {
          updated[i] = { ...updated[i], text };
          break;
        }
      }
      return updated;
    });
  }, []);

  const resetStreamTimeout = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setLoading(false);
      setTyping(false);
      append({
        sender: 'system',
        text: 'Response timed out. Please try again.',
      });
    }, STREAM_IDLE_TIMEOUT_MS);
  }, [append]);

  // Load persisted conversation history from PostgreSQL when modal opens
  useEffect(() => {
    if (!isOpen || !isAuthenticated || !isBackendConfigured) return;

    let cancelled = false;

    async function loadHistory() {
      try {
        let convId = conversationIdRef.current;
        if (!convId) {
          const listRes = await apiClient.get<ConversationsListResponse>('/api/conversations');
          convId = listRes.data.conversations?.[0]?.id ?? null;
          if (convId) {
            conversationIdRef.current = convId;
            localStorage.setItem('prakriti_active_conversation_id', convId);
          }
        }

        if (!convId || cancelled) return;

        const msgRes = await apiClient.get<ConversationMessagesResponse>(
          `/api/conversations/${convId}/messages`
        );
        if (cancelled) return;

        const mapped: ChatMessage[] = msgRes.data.messages.map((m) => ({
          id: m.id,
          sender: m.role === 'USER' ? 'user' : m.role === 'ASSISTANT' ? 'bot' : 'system',
          text: m.content,
        }));
        setMessages(mapped);
      } catch {
        // Non-fatal: fresh conversation will be created on first send
      }
    }

    void loadHistory();
    return () => {
      cancelled = true;
    };
  }, [isOpen, isAuthenticated]);

  // Auto-scroll to bottom
  useEffect(() => {
    const el = messagesContainerRef.current;
    if (!el) return;
    requestAnimationFrame(() => {
      el.scrollTop = el.scrollHeight;
    });
    messageRef.current?.focus();
  }, [messages, typing]);

  // WebSocket connection using short-lived single-use WS ticket
  useEffect(() => {
    if (!isOpen) return;

    if (!isAuthenticated || !token) {
      setConnectionError('Please sign in to use the Prakriti chatbot.');
      return;
    }

    if (!isBackendConfigured) {
      setConnectionError('Backend API URL is not configured.');
      return;
    }

    let cancelled = false;
    let activeSocket: WebSocket | null = null;

    async function connectWithTicket() {
      setConnecting(true);
      setConnectionError(null);

      try {
        const ticketRes = await apiClient.post<{ ticket: string }>('/api/ws-ticket');
        if (cancelled) return;

        const wsUrl = getWebSocketUrl(ticketRes.data.ticket);
        const ws = new WebSocket(wsUrl);
        activeSocket = ws;
        wsRef.current = ws;

        ws.onopen = () => {
          if (cancelled) {
            ws.close();
            return;
          }
          setConnected(true);
          setConnecting(false);
          setConnectionError(null);
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data as string) as {
              type?: string;
              part?: string;
              answer?: string;
              error?: string;
              conversationId?: string;
            };

            if (data.conversationId) {
              conversationIdRef.current = data.conversationId;
              localStorage.setItem('prakriti_active_conversation_id', data.conversationId);
            }

            if (data.type === 'prakriti-answer' && typeof data.answer === 'string') {
              append({ sender: 'bot', text: data.answer });
              setTyping(false);
              setLoading(false);
              if (timeoutRef.current) clearTimeout(timeoutRef.current);
            } else if (data.type === 'prakriti-answer-part' && typeof data.part === 'string') {
              currentBotMessageRef.current += data.part;
              updateLastBotMessage(currentBotMessageRef.current);
              resetStreamTimeout();
            } else if (data.type === 'prakriti-answer-complete') {
              setTyping(false);
              setLoading(false);
              if (timeoutRef.current) clearTimeout(timeoutRef.current);
            } else if (data.type === 'error') {
              append({ sender: 'system', text: `Error: ${data.error || 'Unknown error'}` });
              setTyping(false);
              setLoading(false);
              if (timeoutRef.current) clearTimeout(timeoutRef.current);
            }
          } catch {
            append({ sender: 'system', text: 'Malformed message from server.' });
          }
        };

        ws.onerror = () => {
          setConnected(false);
          setConnecting(false);
          setTyping(false);
          setLoading(false);
          setConnectionError('WebSocket connection error. Please retry.');
          if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };

        ws.onclose = () => {
          setConnected(false);
          setConnecting(false);
        };
      } catch (err) {
        if (cancelled) return;
        setConnecting(false);
        setConnected(false);
        setConnectionError(
          extractApiErrorMessage(err, 'Unable to initialize chatbot connection.')
        );
      }
    }

    void connectWithTicket();

    return () => {
      cancelled = true;
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (activeSocket) {
        try {
          activeSocket.close();
        } catch {
          // ignore close errors
        }
      }
      wsRef.current = null;
      setConnected(false);
    };
  }, [isOpen, isAuthenticated, token, reconnectTick, append, updateLastBotMessage, resetStreamTimeout]);

  const handleSendMessage = () => {
    const messageToSend = messageRef.current?.value?.trim();
    if (!messageToSend || loading) return;

    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      append({ sender: 'system', text: 'Connection not ready. Please wait or reconnect.' });
      return;
    }

    append({ sender: 'user', text: messageToSend });
    setLoading(true);
    setTyping(true);

    append({ sender: 'bot', text: '' });
    currentBotMessageRef.current = '';

    wsRef.current.send(
      JSON.stringify({
        type: 'prakriti-doubt',
        question: messageToSend,
        ...(conversationIdRef.current ? { conversationId: conversationIdRef.current } : {}),
      })
    );

    resetStreamTimeout();
    if (messageRef.current) messageRef.current.value = '';
  };

  const handleStartNewConversation = () => {
    conversationIdRef.current = null;
    localStorage.removeItem('prakriti_active_conversation_id');
    setMessages([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Prakriti Chatbot"
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 w-full max-w-md sm:max-w-lg md:max-w-xl lg:max-w-2xl rounded-2xl shadow-lg flex flex-col h-full sm:h-[80vh] border border-emerald-800/50">
        <div className="p-4 border-b border-slate-950 flex items-center justify-between bg-gradient-to-r from-slate-800 to-slate-900 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Prakriti Chatbot logo" className="w-10 h-8 object-contain" />
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-100">Prakriti Chatbot</h2>
              <p className="text-xs text-emerald-300/80">
                {connected ? 'Connected (Gemini)' : connecting ? 'Connecting...' : 'Disconnected'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleStartNewConversation}
              className="text-xs px-2.5 py-1 rounded border border-emerald-600/50 text-emerald-300 hover:bg-emerald-700/30"
            >
              New Chat
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-gray-200 hover:text-white px-2 py-1"
              aria-label="Close chat"
            >
              ✕
            </button>
          </div>
        </div>

        <div
          ref={messagesContainerRef}
          className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-900"
          aria-live="polite"
        >
          <div className="bg-slate-100 p-2.5 rounded-lg self-start text-gray-800 max-w-[85%] sm:max-w-[75%] text-sm">
            👋 Hello! I'm your Prakriti Bot. Ask educational questions about Ayurveda, Prakriti, and lifestyle balance.
          </div>

          {connectionError && (
            <div className="bg-red-900/40 border border-red-500/50 text-red-200 p-3 rounded-lg text-xs flex items-center justify-between gap-2">
              <span>{connectionError}</span>
              <button
                type="button"
                onClick={() => setReconnectTick((n) => n + 1)}
                className="shrink-0 px-2.5 py-1 rounded bg-red-600 hover:bg-red-500 text-white font-semibold"
              >
                Retry
              </button>
            </div>
          )}

          {messages.map((msg) =>
            msg.sender === 'user' ? (
              <div key={msg.id} className="flex justify-end">
                <UserMessage message={msg.text} />
              </div>
            ) : msg.sender === 'bot' ? (
              <div key={msg.id} className="flex justify-start">
                <PrakritiMessage message={msg.text} />
              </div>
            ) : (
              <div key={msg.id} className="flex justify-center">
                <div className="text-xs text-amber-200 bg-amber-900/30 px-3 py-1 rounded-full">
                  {msg.text}
                </div>
              </div>
            )
          )}

          {typing && (
            <div className="flex items-center gap-2 pl-2 text-gray-200 animate-pulse text-sm">
              <div className="h-3 w-3 rounded-full bg-emerald-300 animate-bounce mr-1" />
              Bot is typing...
            </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-950 bg-slate-900 rounded-b-2xl flex items-center gap-2">
          <input
            ref={messageRef}
            placeholder="Ask Prakriti AI"
            onKeyDown={handleKeyDown}
            className="flex-1 px-3 py-2 rounded bg-slate-800 text-white placeholder-slate-400 border border-slate-600 focus:outline-none focus:border-2 focus:border-emerald-500"
            type="text"
          />
          <button
            type="button"
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-4 py-2 rounded transition flex items-center gap-2 disabled:opacity-60"
            onClick={handleSendMessage}
            disabled={loading || !connected}
          >
            {loading ? <ProcessingIcon /> : null}
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
