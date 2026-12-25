import { Router } from "express";
import { createChat } from "../controllers/chat.controller";
import {
  sendMessage,
  getMessages,
  markAsRead,
  updateLastSeenController,
} from "../controllers/message.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

router.post("/create", authenticate, createChat);
router.post("/:chatId/message/send", authenticate, sendMessage);
router.get("/:chatId/messages", authenticate, getMessages);
router.post("/:chatId/message/:messageId/read", authenticate, markAsRead);
router.post("/:chatId/lastseen", authenticate, updateLastSeenController);

export default router;
