import { useState, useRef, useEffect } from 'react';
import { Bot, X, Maximize2, Minimize2, Send, Mic, User } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useLocation, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { useAuth } from '@/contexts/AuthContext';

const CHAT_TIMEOUT_MS = 120000;

export default function FloatingChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const messagesEndRef = useRef(null);

  const toggleOpen = () => {
    setIsOpen((prev) => !prev);
    if (!isOpen) setIsMinimized(false);
  };

  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

  useEffect(() => {
    if (isOpen && !isMinimized) scrollToBottom();
  }, [messages, isTyping, isOpen, isMinimized]);

  if (location.pathname === '/ai-health-assistant') return null;

  const addAssistantMessage = (content) => {
    setMessages((prev) => {
      const updated = [...prev];
      if (updated.length && updated[updated.length - 1].role === 'assistant') {
        updated[updated.length - 1].content = content;
        return updated;
      }
      return [...updated, { role: 'assistant', content }];
    });
  };

  const appendAssistantMessage = (content) => setMessages((prev) => [...prev, { role: 'assistant', content }]);

  const getErrorMessage = (error, status) => {
    if (error?.name === 'AbortError') return 'The request timed out. Please try again.';
    if (status === 401) return 'Authentication failed. Please log in again to continue.';
    if (status === 404) return 'Chat service not found. Please try again later.';
    if (status === 429) return 'Too many requests. Please wait a moment and try again.';
    if (status >= 500) {
      console.error("FULL ERROR:", error);
      return error?.message || 'Server error while generating your response. Please try again later.';
    }
    if (error?.message?.includes('Failed to fetch')) return 'Network error. Check your internet connection and try again.';
    return error?.message || 'Unable to generate a response. Please try again.';
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), CHAT_TIMEOUT_MS);

    try {
      const token = localStorage.getItem('token');
      const baseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');
      const apiUrl = `${baseUrl}/chat`;

      const localContextRaw = localStorage.getItem('latestDiseaseAnalysis');
      let contextData = null;
      try {
        if (localContextRaw) contextData = JSON.parse(localContextRaw);
      } catch (e) {
        console.warn('Could not parse localContext for chat', e);
      }

      console.debug('[FloatingChatbot] Sending chat request', {
        apiUrl,
        sessionId,
        messageSnippet: userMessage.content.slice(0, 200),
      });

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ message: userMessage.content, sessionId, context: contextData }),
        signal: controller.signal,
      });

      console.debug('[FloatingChatbot] Chat response status', { status: response.status });

      if (!response.ok) {
        const text = await response.text();
        let serverMessage = text;
        try {
          const json = JSON.parse(text);
          serverMessage = json.message || json.error || text;
        } catch {
          serverMessage = text;
        }
        const err = new Error(serverMessage || 'Failed to send message');
        err.status = response.status;
        throw err;
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No response stream available from the chat server.');

      let assistantContent = '';
      appendAssistantMessage('');
      const decoder = new TextDecoder();

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n').filter(Boolean);

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const dataStr = line.slice(6).trim();
          console.debug('[FloatingChatbot] SSE data snippet', { dataStr: dataStr.slice(0, 500) });
          if (dataStr === '[DONE]') continue;

          try {
            const data = JSON.parse(dataStr);
            console.debug('[FloatingChatbot] SSE parsed', {
              sessionId: data.sessionId,
              hasError: !!data.error,
              chunkPreview: (data.chunk || '').slice(0, 200),
            });

            if (data.sessionId && !sessionId) setSessionId(data.sessionId);
            if (data.error) {
              addAssistantMessage(data.error);
              throw new Error(data.error);
            }
            if (data.chunk) {
              assistantContent += data.chunk;
              addAssistantMessage(assistantContent);
            }
          } catch (err) {
            // ignore incremental parse failures but log for debug
            console.warn('[FloatingChatbot] SSE parse error (partial chunk)', err?.message);
          }
        }
      }

      if (!assistantContent.trim()) addAssistantMessage('The assistant returned no response. Please try again.');
    } catch (error) {
      console.error('[FloatingChatbot] Chat error', error);
      const msg = getErrorMessage(error, error?.status);
      addAssistantMessage(msg);
    } finally {
      clearTimeout(timeoutId);
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {isOpen && (
        <Card className={`mb-4 shadow-2xl transition-all duration-300 flex flex-col ${isMinimized ? 'h-14 w-72' : 'h-[500px] w-80 sm:w-96'} border-primary/20 overflow-hidden`}>
          <CardHeader className="p-3 bg-gradient-to-r from-teal-600 to-blue-600 text-white flex flex-row justify-between items-center space-y-0 shrink-0 cursor-pointer" onClick={() => setIsMinimized(!isMinimized)}>
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5" />
              <CardTitle className="text-sm font-medium">AI Health Assistant</CardTitle>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="h-6 w-6 text-white hover:bg-white/20" onClick={(e) => { e.stopPropagation(); navigate('/ai-health-assistant'); }}>
                <Maximize2 className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-6 w-6 text-white hover:bg-white/20" onClick={(e) => { e.stopPropagation(); setIsMinimized(!isMinimized); }}>
                {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
              </Button>
              <Button variant="ghost" size="icon" className="h-6 w-6 text-white hover:bg-red-500/80" onClick={(e) => { e.stopPropagation(); setIsOpen(false); }}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>

          {!isMinimized && (
            <>
              <CardContent className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50 dark:bg-gray-900/50">
                {messages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`flex gap-2 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-primary text-white' : 'bg-teal-600 text-white'}`}>
                        {msg.role === 'user' ? <User className="w-3 h-3" /> : <Bot className="w-3 h-3" />}
                      </div>
                      <div className={`p-3 text-sm rounded-2xl ${msg.role === 'user' ? 'bg-primary text-primary-foreground rounded-tr-sm' : 'bg-white dark:bg-gray-800 shadow-sm border border-border/50 rounded-tl-sm'}`}>
                        {msg.role === 'user' ? (
                          <p className="whitespace-pre-wrap">{msg.content}</p>
                        ) : (
                          <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-1">
                            <ReactMarkdown>{msg.content}</ReactMarkdown>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="flex gap-2 max-w-[85%]">
                      <div className="w-6 h-6 rounded-full bg-teal-600 text-white flex items-center justify-center">
                        <Bot className="w-3 h-3" />
                      </div>
                      <div className="p-3 text-sm rounded-2xl bg-white dark:bg-gray-800 shadow-sm border border-border/50 rounded-tl-sm flex items-center gap-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </CardContent>

              <div className="p-3 bg-white dark:bg-gray-800 border-t border-border/50 shrink-0">
                <form onSubmit={handleSend} className="flex gap-2">
                  <Button type="button" size="icon" variant="outline" className="shrink-0 rounded-full h-10 w-10">
                    <Mic className="w-4 h-4 text-gray-500" />
                  </Button>
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-3 py-2 text-sm rounded-full border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                    disabled={isTyping}
                  />
                  <Button type="submit" size="icon" disabled={!input.trim() || isTyping} className="shrink-0 rounded-full h-10 w-10">
                    <Send className="w-4 h-4" />
                  </Button>
                </form>
              </div>
            </>
          )}
        </Card>
      )}

      {!isOpen && (
        <Button
          onClick={toggleOpen}
          className="h-14 w-14 rounded-full shadow-2xl bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-600 hover:to-blue-700 hover:scale-105 transition-all p-0 flex items-center justify-center"
        >
          <Bot className="w-7 h-7 text-white" />
        </Button>
      )}
    </div>
  );
}
