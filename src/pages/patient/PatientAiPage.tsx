import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, Plus, Send } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { apiClient, extractApiErrorMessage, getWebSocketUrl, isBackendConfigured } from '../../Config';
import { useAuth } from '../../context/AuthContext';
import { PatientLayout } from '../../layouts/PatientLayout';

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot' | 'system';
  text: string;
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

export default function PatientAiPage() {
  const { isAuthenticated, token, user } = useAuth();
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
  const [demoAiRemaining, setDemoAiRemaining] = useState<number | null>(() =>
    user?.isDemo && typeof user.demoAiLimit === 'number'
      ? Math.max(0, user.demoAiLimit - (user.demoAiUsed ?? 0))
      : null
  );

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

  useEffect(() => {
    if (!isAuthenticated || !isBackendConfigured) return;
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

        setMessages(
          msgRes.data.messages.map((m) => ({
            id: m.id,
            sender: m.role === 'USER' ? 'user' : m.role === 'ASSISTANT' ? 'bot' : 'system',
            text: m.content,
          }))
        );
      } catch {
        // Fresh conversation starts on first message
      }
    }

    void loadHistory();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  useEffect(() => {
    const el = messagesContainerRef.current;
    if (!el) return;
    requestAnimationFrame(() => {
      el.scrollTop = el.scrollHeight;
    });
  }, [messages, typing]);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      setConnectionError('Please sign in to use the AI Assistant.');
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

        const ws = new WebSocket(getWebSocketUrl(ticketRes.data.ticket));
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
              code?: string;
              conversationId?: string;
              demoAiRemaining?: number;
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
              if (typeof data.demoAiRemaining === 'number') {
                setDemoAiRemaining(data.demoAiRemaining);
              }
              if (timeoutRef.current) clearTimeout(timeoutRef.current);
            } else if (data.type === 'error') {
              if (data.code === 'DEMO_AI_LIMIT_REACHED') {
                setDemoAiRemaining(0);
              }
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
        setConnectionError(extractApiErrorMessage(err, 'Unable to initialize AI connection.'));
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
          // ignore
        }
      }
      wsRef.current = null;
      setConnected(false);
    };
  }, [isAuthenticated, token, reconnectTick, append, updateLastBotMessage, resetStreamTimeout]);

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

  return (
    <PatientLayout title="Ayurvedic AI Assistant" breadcrumb="Patient Portal / AI Assistant">
      <Card className="flex flex-col h-[calc(100vh-11rem)] min-h-[480px]">
        <div className="px-5 py-3.5 border-b border-[#DCE5DE] flex flex-wrap items-center justify-between gap-3 bg-white rounded-t-xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-sm font-semibold text-[#20332B]">Educational Ayurveda Chat</h2>
            <Badge variant={connected ? 'success' : connecting ? 'warning' : 'neutral'}>
              {connected ? 'Connected' : connecting ? 'Connecting...' : 'Disconnected'}
            </Badge>
            {demoAiRemaining !== null && (
              <Badge variant={demoAiRemaining > 0 ? 'sage' : 'warning'}>
                {demoAiRemaining > 0
                  ? `${demoAiRemaining} demo messages left`
                  : 'Demo AI limit reached'}
              </Badge>
            )}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleStartNewConversation}
            leftIcon={<Plus className="h-3.5 w-3.5" />}
          >
            New Chat
          </Button>
        </div>

        <div
          ref={messagesContainerRef}
          aria-live="polite"
          className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F7F9F6]"
        >
          <div className="rounded-xl border border-[#DCE5DE] bg-white px-4 py-3 text-sm text-[#20332B] max-w-2xl">
            Ask educational questions about Ayurveda, Prakriti, Dosha concepts, and daily routines. This assistant provides general educational guidance only, not medical diagnosis.
          </div>

          {connectionError && (
            <div className="rounded-xl border border-[#F5BDBD] bg-[#FDECEC] px-4 py-3 text-xs text-[#991B1B] flex items-center justify-between gap-3">
              <span>{connectionError}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setReconnectTick((n) => n + 1)}
              >
                Retry
              </Button>
            </div>
          )}

          {messages.map((msg) =>
            msg.sender === 'user' ? (
              <div key={msg.id} className="flex justify-end">
                <div className="rounded-xl bg-[#28654D] text-white px-4 py-2.5 text-sm max-w-[80%] shadow-xs">
                  {msg.text}
                </div>
              </div>
            ) : msg.sender === 'bot' ? (
              <div key={msg.id} className="flex justify-start">
                <div className="rounded-xl border border-[#DCE5DE] bg-white text-[#20332B] px-4 py-2.5 text-sm max-w-[85%] whitespace-pre-wrap">
                  {msg.text || '...'}
                </div>
              </div>
            ) : (
              <div key={msg.id} className="flex justify-center">
                <span className="rounded-full bg-[#FEF5E7] border border-[#F6D7A7] px-3 py-1 text-xs text-[#9A5B13]">
                  {msg.text}
                </span>
              </div>
            )
          )}

          {typing && (
            <div className="flex items-center gap-2 text-xs text-[#64756B]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#28654D]" />
              <span>Generating response...</span>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-[#DCE5DE] bg-white rounded-b-xl flex items-center gap-2.5">
          <label htmlFor="ai-chat-input" className="sr-only">
            Ask Prakriti AI
          </label>
          <input
            id="ai-chat-input"
            ref={messageRef}
            type="text"
            placeholder="Ask an educational question about Prakriti or Ayurveda..."
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            className="flex-1 rounded-[10px] border border-[#DCE5DE] bg-[#F7F9F6] px-3.5 py-2.5 text-sm text-[#20332B] placeholder-[#8A9A91] focus:outline-none focus:border-[#28654D] focus:ring-2 focus:ring-[#28654D]/20"
          />
          <Button
            onClick={handleSendMessage}
            disabled={loading || !connected}
            loading={loading}
            rightIcon={!loading ? <Send className="h-4 w-4" /> : undefined}
          >
            Send
          </Button>
        </div>
      </Card>
    </PatientLayout>
  );
}
