import express from 'express';
import { handleChatMessage, getChatSessions, getChatMessages } from '../controllers/chatController.js';
import { protect, attachUserIfExists } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use((req, res, next) => {
  console.log('[ChatRoute] incoming request', {
    method: req.method,
    url: req.originalUrl,
    params: req.params,
    query: req.query,
    body: req.body,
  });
  next();
});

router.route('/').post(attachUserIfExists, handleChatMessage);
router.route('/sessions').get(protect, getChatSessions);
router.route('/sessions/:id/messages').get(protect, getChatMessages);

export default router;
