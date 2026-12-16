import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  History,
  Loader2,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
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

interface ConversationSummary {
  id: string;
  title: string | null;
  updatedAt?: string;
}

interface ConversationsListResponse {
  conversations: ConversationSummary[];
}

interface ConversationMessagesResponse {
  messages: Array<{
    id: string;
    role: 'USER' | 'ASSISTANT' | 'SYSTEM';
    content: string;
  }>;
}

const STREAM_IDLE_TIMEOUT_MS = 25_000;

const SUGGESTED_PROMPTS = [
  'What are the key traits of Vata, Pitta, and Kapha?',
  'Suggest a calming Ayurvedic Dinacharya morning routine.',
  'How does Ayurveda describe Agni and digestive balance?',
];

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

  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(conversationIdRef.current);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [typing, setTyping] = useState(false);
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [reconnectTick, setReconnectTick] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lastUserQuestion, setLastUserQuestion] = useState<string | null>(null);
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

  const loadConversationMessages = useCallback(async (convId: string) => {
    try {
      const msgRes = await apiClient.get<ConversationMessagesResponse>(
        `/api/conversations/${convId}/messages`
      );
      setMessages(
        msgRes.data.messages.map((m) => ({
          id: m.id,
          sender: m.role === 'USER' ? 'user' : m.role === 'ASSISTANT' ? 'bot' : 'system',
          text: m.content,
        }))
      );
    } catch {
      // ignore fetch error for fresh conversation
    }
  }, []);

  const refreshConversationsList = useCallback(async () => {
    try {
      const listRes = await apiClient.get<ConversationsListResponse>('/api/conversations');
      const list = listRes.data.conversations || [];
      setConversations(list);
      return list;
    } catch {
      return [];
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !isBackendConfigured) return;
    let cancelled = false;

    async function loadHistory() {
      const list = await refreshConversationsList();
      if (cancelled) return;
      let convId = conversationIdRef.current;
      if (!convId && list.length > 0) {
        convId = list[0].id;
        conversationIdRef.current = convId;
        setActiveConvId(convId);
        localStorage.setItem('prakriti_active_conversation_id', convId);
      }
      if (!convId || cancelled) return;
      await loadConversationMessages(convId);
    }

    void loadHistory();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, refreshConversationsList, loadConversationMessages]);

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
              const isNew = conversationIdRef.current !== data.conversationId;
              conversationIdRef.current = data.conversationId;
              setActiveConvId(data.conversationId);
              localStorage.setItem('prakriti_active_conversation_id', data.conversationId);
              if (isNew) {
                void refreshConversationsList();
              }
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
  }, [
    isAuthenticated,
    token,
    reconnectTick,
    append,
    updateLastBotMessage,
    resetStreamTimeout,
    refreshConversationsList,
  ]);

  const sendPrompt = (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      append({ sender: 'system', text: 'Connection not ready. Please wait or reconnect.' });
      return;
    }

    setLastUserQuestion(trimmed);
    append({ sender: 'user', text: trimmed });
    setLoading(true);
    setTyping(true);
    append({ sender: 'bot', text: '' });
    currentBotMessageRef.current = '';

    wsRef.current.send(
      JSON.stringify({
        type: 'prakriti-doubt',
        question: trimmed,
        ...(conversationIdRef.current ? { conversationId: conversationIdRef.current } : {}),
      })
    );

    resetStreamTimeout();
    if (messageRef.current) messageRef.current.value = '';
  };

  const handleSendMessage = () => {
    sendPrompt(messageRef.current?.value || '');
  };

  const handleStartNewConversation = () => {
    conversationIdRef.current = null;
    setActiveConvId(null);
    localStorage.removeItem('prakriti_active_conversation_id');
    setMessages([]);
  };

  const handleSelectConversation = async (convId: string) => {
    conversationIdRef.current = convId;
    setActiveConvId(convId);
    localStorage.setItem('prakriti_active_conversation_id', convId);
    await loadConversationMessages(convId);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // clipboard unsupported
    }
  };

  return (
    <PatientLayout title="Ayurvedic AI Assistant" breadcrumb="Patient Portal / AI Assistant">
      <Card className="flex overflow-hidden h-[calc(100vh-11.5rem)] min-h-[520px]">
        {/* Collapsible Conversation Sidebar */}
        {sidebarOpen && (
          <aside className="hidden md:flex md:w-64 shrink-0 flex-col border-r border-[#202E35]/10 bg-white/45">
            <div className="p-3.5 border-b border-[#202E35]/10 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#202E35]">
                <History className="h-3.5 w-3.5 text-[#627580]" />
                Conversations
              </span>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleStartNewConversation}
                leftIcon={<Plus className="h-3.5 w-3.5" />}
              >
                New Chat
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto p-2.5 space-y-1">
              {conversations.length === 0 ? (
                <p className="px-2.5 py-4 text-xs text-[#627580]">
                  Your persisted Ayurvedic conversations will appear here.
                </p>
              ) : (
                conversations.map((conv) => (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => void handleSelectConversation(conv.id)}
                    className={`w-full text-left rounded-xl px-3 py-2 text-xs transition-colors flex items-center gap-2 cursor-pointer ${
                      activeConvId === conv.id
                        ? 'dark-charcoal-gradient text-white font-medium'
                        : 'text-[#202E35] hover:bg-white'
                    }`}
                  >
                    <MessageSquare className="h-3.5 w-3.5 shrink-0 opacity-75" />
                    <span className="truncate">{conv.title || 'Ayurveda Conversation'}</span>
                  </button>
                ))
              )}
            </div>
          </aside>
        )}

        {/* Main Chat Surface */}
        <div className="flex-1 flex flex-col min-w-0 bg-white/75">
          <div className="px-5 py-3.5 border-b border-[#202E35]/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                aria-label={sidebarOpen ? 'Hide conversation history' : 'Show conversation history'}
                onClick={() => setSidebarOpen((o) => !o)}
                className="hidden md:inline-flex p-1.5 rounded-lg border border-[#202E35]/10 text-[#627580] hover:text-[#202E35] hover:bg-white/60 cursor-pointer"
              >
                {sidebarOpen ? (
                  <PanelLeftClose className="h-4 w-4" />
                ) : (
                  <PanelLeftOpen className="h-4 w-4" />
                )}
              </button>
              <div className="h-8 w-8 rounded-xl dark-charcoal-gradient text-[#24C78E] flex items-center justify-center">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[#202E35]">Educational Ayurveda Chat</h2>
              </div>
              <Badge
                variant={connected ? 'success' : connecting ? 'warning' : 'neutral'}
                dot
              >
                {connected ? 'Connected' : connecting ? 'Connecting...' : 'Disconnected'}
              </Badge>
              {demoAiRemaining !== null && (
                <Badge variant={demoAiRemaining > 0 ? 'info' : 'warning'} dot>
                  {demoAiRemaining > 0
                    ? `${demoAiRemaining} demo messages left`
                    : 'Demo AI limit reached'}
                </Badge>
              )}
            </div>

            <div className="flex items-center gap-2">
              {!sidebarOpen && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleStartNewConversation}
                  leftIcon={<Plus className="h-3.5 w-3.5" />}
                >
                  New Chat
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                className="md:hidden"
                onClick={handleStartNewConversation}
                leftIcon={<Plus className="h-3.5 w-3.5" />}
              >
                New Chat
              </Button>
            </div>
          </div>

          <div
            ref={messagesContainerRef}
            aria-live="polite"
            className="flex-1 overflow-y-auto p-5 space-y-4 bg-white/45"
          >
            <div className="rounded-2xl border border-[#202E35]/10 bg-white px-4 py-3 text-xs sm:text-sm text-[#627580] max-w-2xl">
              Ask educational questions about Ayurveda, Prakriti, Dosha concepts, and daily routines. This assistant provides general educational guidance only, not medical diagnosis.
            </div>

            {messages.length === 0 && (
              <div className="space-y-2.5 pt-2">
                <p className="text-xs font-medium text-[#627580]">Suggested conversation starters</p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_PROMPTS.map((starter) => (
                    <button
                      key={starter}
                      type="button"
                      disabled={!connected || loading || demoAiRemaining === 0}
                      onClick={() => sendPrompt(starter)}
                      className="rounded-full border border-[#202E35]/10 bg-white px-3.5 py-2 text-xs text-[#202E35] hover:border-[#28654D] hover:bg-[#F0F3F2] transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {starter}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {connectionError && (
              <div className="rounded-2xl border border-[#F7CACA] bg-[#FDECEC] px-4 py-3 text-xs text-[#B53434] flex items-center justify-between gap-3">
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
                  <div className="rounded-[18px] rounded-br-sm dark-charcoal-gradient text-white px-4 py-2.5 text-sm max-w-[80%] shadow-xs">
                    {msg.text}
                  </div>
                </div>
              ) : msg.sender === 'bot' ? (
                <div key={msg.id} className="flex flex-col items-start gap-1.5">
                  <div className="rounded-[18px] rounded-bl-sm border border-[#202E35]/10 bg-white text-[#202E35] px-4 py-3 text-sm max-w-[85%] whitespace-pre-wrap leading-relaxed shadow-[0_2px_10px_rgba(32,48,50,0.03)]">
                    {msg.text || '...'}
                  </div>
                  {msg.text && !loading && (
                    <button
                      type="button"
                      onClick={() => void handleCopy(msg.id, msg.text)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] text-[#627580] hover:text-[#202E35] cursor-pointer"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="h-3 w-3 text-[#24C78E]" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Copy
                        </>
                      )}
                    </button>
                  )}
                </div>
              ) : (
                <div key={msg.id} className="flex flex-col items-center gap-2">
                  <span className="rounded-full bg-[#FDF6E2] border border-[#F4DF9F] px-3.5 py-1 text-xs text-[#8F650D]">
                    {msg.text}
                  </span>
                  {lastUserQuestion && connected && !loading && demoAiRemaining !== 0 && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => sendPrompt(lastUserQuestion)}
                      leftIcon={<RotateCcw className="h-3 w-3" />}
                    >
                      Retry last question
                    </Button>
                  )}
                </div>
              )
            )}

            {typing && (
              <div className="flex items-center gap-2 text-xs text-[#627580]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#24C78E]" />
                <span>Generating response...</span>
              </div>
            )}
          </div>

          <div className="p-4 border-t border-[#202E35]/10 bg-white flex items-center gap-2.5">
            <label htmlFor="ai-chat-input" className="sr-only">
              Ask Prakriti AI
            </label>
            <input
              id="ai-chat-input"
              ref={messageRef}
              type="text"
              disabled={demoAiRemaining === 0}
              placeholder="Ask an educational question about Prakriti or Ayurveda..."
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              className="flex-1 rounded-[12px] border border-[#202E35]/10 bg-white/60 px-4 py-2.5 text-sm text-[#202E35] placeholder-[#98A29E] focus:bg-white focus:outline-none focus:border-[#28654D] focus:ring-2 focus:ring-[#28654D]/15 disabled:opacity-55"
            />
            <Button
              variant="dark"
              onClick={handleSendMessage}
              disabled={loading || !connected || demoAiRemaining === 0}
              loading={loading}
              rightIcon={!loading ? <Send className="h-4 w-4" /> : undefined}
            >
              Send
            </Button>
          </div>
        </div>
      </Card>
    </PatientLayout>
  );
}
