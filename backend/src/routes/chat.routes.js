import { Router } from "express";
import {
  getUserChats,
  getChatMessages,
  createOrGetChat,
  sendMessage,
  markChatAsRead,
} from "../controllers/chat.controller.js";
import { requireAuth } from "../middlewares/auth.js";

const router = Router();

// All chat routes require authentication
router.use(requireAuth);

router.get("/", getUserChats);
router.get("/:chatId", getChatMessages);
router.post("/create", createOrGetChat);
router.post("/message", sendMessage);
router.put("/:chatId/read", markChatAsRead);

export default router;
