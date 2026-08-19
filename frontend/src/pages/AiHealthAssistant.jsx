import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Download, Search, PlusCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import api from '@/lib/axios';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import ReactMarkdown from 'react-markdown';
import { jsPDF } from 'jspdf';

export default function AiHealthAssistant() {
  const CHAT_TIMEOUT_MS = 120000;
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const messagesEndRef = useRef(null);
  const queryClient = useQueryClient();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const { data: sessions, isLoading: sessionsLoading } = useQuery({
    queryKey: ['chatSessions'],
    queryFn: async () => {
      const { data } = await api.get('/chat/sessions');
      return data.sessions;
    }
  });

  const loadSession = async (sessionId) => {
    try {
      const { data } = await api.get(`/chat/sessions/${sessionId}/messages`);
      const formattedMessages = data.messages.map(msg => ({
        role: msg.sender === 'USER' ? 'user' : 'assistant',
        content: msg.message_text ?? msg.message ?? '',
      }));
      setMessages(formattedMessages);
      setCurrentSessionId(sessionId);
    } catch (error) {
      console.error('[AiHealthAssistant] Failed to load conversation', error);
      toast.error('Failed to load conversation.');
    }
  };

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

  const getErrorMessage = (error, status) => {
    if (error?.name === 'AbortError') {
      return 'The request timed out. Please try again.';
    }
    if (status === 401) {
      return 'Authentication failed. Please log in again.';
    }
    if (status === 404) {
      return 'Chat service not found. Please try again later.';
    }
    if (status === 429) {
      return 'Too many requests. Please wait a moment and try again.';
    }
    if (status >= 500) {
      console.error("FULL ERROR:", error);
      return error?.message || 'Server error while generating your response. Please try again later.';
    }
    if (error?.message?.includes('Failed to fetch')) {
      return 'Network error. Check your connection and try again.';
    }
    return error?.message || 'Unable to generate a response. Please try again.';
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), CHAT_TIMEOUT_MS);

    try {
      const token = localStorage.getItem('token');
      const baseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');
      const response = await fetch(`${baseUrl}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ message: userMessage.content, sessionId: currentSessionId }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const text = await response.text();
        let errorMessage = text;
        try {
          const json = JSON.parse(text);
          errorMessage = json.message || json.error || text;
        } catch {
          errorMessage = text || errorMessage;
        }
        throw { message: errorMessage || 'Failed to send message', status: response.status };
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('No response stream from the chat server.');
      }

      let assistantContent = '';
      addAssistantMessage('');
      const decoder = new TextDecoder();

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n').filter(Boolean);

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const dataStr = line.slice(6).trim();
          if (dataStr === '[DONE]') continue;

          try {
            const data = JSON.parse(dataStr);
            if (data.sessionId && !currentSessionId) setCurrentSessionId(data.sessionId);
            if (data.error) {
              const message = getErrorMessage({ message: data.error });
              addAssistantMessage(message);
              throw new Error(message);
            }
            if (data.chunk) {
              assistantContent += data.chunk;
              addAssistantMessage(assistantContent);
            }
          } catch {
            // ignore partial chunk parse errors
          }
        }
      }

      if (!assistantContent.trim()) {
        addAssistantMessage('The assistant returned no response. Please try again.');
      }

      queryClient.invalidateQueries(['chatSessions']);
    } catch (error) {
      const errorMessage = getErrorMessage(error, error?.status);
      addAssistantMessage(errorMessage);
    } finally {
      clearTimeout(timeoutId);
      setIsTyping(false);
    }
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    let y = 10;
    doc.setFontSize(16);
    doc.text('PharmaCare - AI Health Assistant Conversation', 10, y);
    y += 10;
    doc.setFontSize(12);

    messages.forEach((msg) => {
      const role = msg.role === 'user' ? 'You' : 'AI Assistant';
      doc.setFont(undefined, 'bold');
      doc.text(`${role}:`, 10, y);
      y += 6;
      doc.setFont(undefined, 'normal');
      
      const splitText = doc.splitTextToSize(msg.content, 180);
      doc.text(splitText, 15, y);
      y += (splitText.length * 5) + 5;

      if (y > 280) {
        doc.addPage();
        y = 10;
      }
    });

    doc.save(`conversation-${currentSessionId || 'new'}.pdf`);
  };

  const filteredSessions = sessions?.filter(s => s.title?.toLowerCase().includes(searchTerm.toLowerCase())) || [];

  return (
    <div className="container mx-auto py-6 px-4 sm:px-6 lg:px-8 h-[calc(100vh-80px)] flex">
      {/* Sidebar */}
      <div className="w-1/4 pr-4 flex flex-col border-r border-gray-200 dark:border-gray-800">
        <Button 
          onClick={() => { setMessages([]); setCurrentSessionId(null); }}
          className="mb-4 w-full flex items-center gap-2"
        >
          <PlusCircle className="w-4 h-4" /> New Conversation
        </Button>
        <div className="relative mb-4">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-500" />
          <input 
            type="text" 
            placeholder="Search history..." 
            className="w-full pl-9 pr-3 py-2 border rounded-md dark:bg-gray-800 dark:border-gray-700"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex-1 overflow-y-auto space-y-2">
          {sessionsLoading ? <p className="text-sm text-gray-500 text-center">Loading...</p> : (
            filteredSessions.map(session => (
              <div 
                key={session.id}
                onClick={() => loadSession(session.id)}
                className={`p-3 rounded-md cursor-pointer border ${currentSessionId === session.id ? 'border-primary bg-primary/10' : 'border-transparent hover:bg-gray-100 dark:hover:bg-gray-800'}`}
              >
                <p className="text-sm font-medium truncate">{session.title || 'New Conversation'}</p>
                <p className="text-xs text-gray-500">{new Date(session.created_at).toLocaleDateString()}</p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col pl-4">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">AI Health Assistant</h1>
          {messages.length > 0 && (
            <Button variant="outline" size="sm" onClick={exportPDF} className="flex items-center gap-2">
              <Download className="w-4 h-4" /> Export PDF
            </Button>
          )}
        </div>

        <Card className="flex-1 flex flex-col overflow-hidden">
          <CardContent className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-900/50">
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-gray-500">
                <Bot className="w-16 h-16 mb-4 text-primary/50" />
                <p>Hello! I am your AI Health Assistant.</p>
                <p className="text-sm">How can I help you today?</p>
              </div>
            )}
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex gap-3 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-primary text-white' : 'bg-teal-600 text-white'}`}>
                    {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                  </div>
                  <div className={`p-4 rounded-2xl ${msg.role === 'user' ? 'bg-primary text-primary-foreground rounded-tr-sm' : 'bg-white dark:bg-gray-800 shadow-sm border border-border/50 rounded-tl-sm'}`}>
                    {msg.role === 'user' ? (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    ) : (
                      <div className="prose prose-sm dark:prose-invert max-w-none">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="flex gap-3 max-w-[80%]">
                  <div className="w-8 h-8 rounded-full bg-teal-600 text-white flex items-center justify-center">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 shadow-sm border border-border/50 rounded-tl-sm flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </CardContent>

          <div className="p-4 bg-white dark:bg-gray-800 border-t border-border/50">
            <form onSubmit={handleSend} className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your health query..."
                className="flex-1 px-4 py-2 rounded-full border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                disabled={isTyping}
              />
              <Button type="submit" size="icon" disabled={!input.trim() || isTyping} className="rounded-full">
                <Send className="w-4 h-4" />
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </div>
  );
}
