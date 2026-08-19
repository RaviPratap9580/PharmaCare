import asyncHandler from 'express-async-handler';
import util from 'util';
import prisma from '../config/prisma.js';
import { generateGeminiResponseStream } from '../services/geminiService.js';

import { serializeBigInt } from '../utils/bigint.js';

const CHAT_FALLBACK_MESSAGE =
  'I’m currently unable to reach the AI assistant. Please try again in a moment. In the meantime, rest, stay hydrated, and contact a healthcare professional if symptoms worsen.';

const streamResponseEvent = (res, payload) => {
  res.write(`data: ${JSON.stringify(serializeBigInt(payload))}\n\n`);
};

// @desc    Handle chatbot message
// @route   POST /api/chat
// @access  Private
const handleChatMessage = asyncHandler(async (req, res) => {
  const { message, sessionId, context } = req.body;
  const userId = Number(req.user?._id || req.user?.id || 0);

  console.log('[ChatController] Chat request received', {
    userId,
    sessionId,
    messageSnippet: message ? message.slice(0, 200) : null,
  });

  if (!message || typeof message !== 'string' || !message.trim()) {
    res.status(400);
    throw new Error('Message is required.');
  }

  let session = null;

  if (req.user) {
    if (sessionId) {
      session = await prisma.chatSession.findUnique({ where: { id: Number(sessionId) } });
    }

    if (!session) {
      session = await prisma.chatSession.create({
        data: {
          user_id: userId,
          title: `${message.substring(0, 30)}...`,
        },
      });
      console.log('[ChatController] Created new chat session', { sessionId: session.id.toString() });
    }

    await prisma.chatMessage.create({
      data: {
        session_id: session.id,
        sender: 'USER',
        message: message,
      },
    });
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  try {
    const start = Date.now();
    console.log('[ChatController] Calling Gemini stream', { userId, sessionId, messageLength: message.length });
    
    let contextString = '';
    if (context) {
      contextString = `\nContext from earlier disease prediction:\n`;
      if (context.prediction) contextString += `Predicted Disease: ${context.prediction}\n`;
      if (context.severity) contextString += `Severity: ${context.severity}\n`;
      if (context.guidance) contextString += `Guidance provided to user: ${JSON.stringify(context.guidance)}\n`;
      if (context.recoveryEstimate) contextString += `Recovery Estimate: ${JSON.stringify(context.recoveryEstimate)}\n`;
      contextString += `Please answer the user using this context if relevant.\n`;
    }

    const systemPrompt = `You are an AI Health Assistant. 
    A user has sent the following message: "${message}"
    ${contextString}
    Provide:
    * General guidance
    * Hydration advice
    * Diet suggestions
    * Monitoring advice
    * Medical disclaimer
    
    Do NOT diagnose the user.
    Do NOT prescribe medication.
    Keep your response concise and structured.`;

    const stream = generateGeminiResponseStream(systemPrompt, { temperature: 0.7, maxOutputTokens: 2000 });
    console.log('[ChatController] Gemini stream started', { sessionId: session?.id?.toString() });
    let fullResponse = '';

    for await (const chunk of stream) {
      const content =
        chunk?.choices?.[0]?.delta?.content ?? chunk?.choices?.[0]?.message?.content ?? '';

      if (!content) continue;
      fullResponse += content;
      console.log('[ChatController] Stream chunk', { len: content.length, snippet: content.slice(0, 100) });
      streamResponseEvent(res, { chunk: content, sessionId: session?.id });
    }

    fullResponse = fullResponse.trim() || CHAT_FALLBACK_MESSAGE;
    console.log('[ChatController] Full AI response', { length: fullResponse.length, snippet: fullResponse.slice(0, 500) });

    if (req.user && session) {
      await prisma.chatMessage.create({
        data: {
          session_id: session.id,
          sender: 'BOT',
          message: fullResponse,
        },
      });
    }

    streamResponseEvent(res, { sessionId: session?.id, done: true });
    res.write('data: [DONE]\n\n');
    res.end();
    console.log('[ChatController] Response completed in', Date.now() - start, 'ms');
  } catch (error) {
    console.error('[ChatController] Error details:', {
      message: error.message,
      stack: error.stack,
    });

    const fallbackText = "AI service is temporarily unavailable.";
    
    if (!res.headersSent) {
      return res.status(200).json(serializeBigInt({
        success: true,
        response: fallbackText,
      }));
    }

    streamResponseEvent(res, {
      chunk: fallbackText,
      sessionId: session?.id,
    });
    res.write('data: [DONE]\n\n');
    return res.end();
  }
});

// @desc    Get chat sessions
// @route   GET /api/chat/sessions
// @access  Private
const getChatSessions = asyncHandler(async (req, res) => {
  const sessions = await prisma.chatSession.findMany({
    where: { user_id: Number(req.user._id) },
    orderBy: { updated_at: 'desc' },
  });

  res.json(serializeBigInt({ sessions }));
});

// @desc    Get chat messages for a session
// @route   GET /api/chat/sessions/:id/messages
// @access  Private
const getChatMessages = asyncHandler(async (req, res) => {
  const messages = await prisma.chatMessage.findMany({
    where: { session_id: Number(req.params.id) },
    orderBy: { created_at: 'asc' },
  });

  const formatted = messages.map((m) => ({
    ...m,
    id: Number(m.id),
    session_id: Number(m.session_id),
  }));

  res.json({ messages: formatted });
});

export { handleChatMessage, getChatSessions, getChatMessages };

