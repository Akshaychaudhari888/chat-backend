import { Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import prisma from "../config/prisma";
import { sendMessage as saveMessage } from "../services/message.service";
import { getMessages as fetchMessages } from "../services/message.service";
import { markMessageAsRead, updateLastSeen } from "../services/message.service";

export const sendMessage = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const chatId = req.params.chatId;

    if (typeof chatId !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid chat ID",
      });
      return;
    }
    const { text } = req.body;
    const senderId = req.userId;

    if (!senderId || !text || typeof text !== "string" || !text.trim()) {
      res.status(400).json({
        success: false,
        message: "Message text is required",
      });
      return;
    }

    const membership = await prisma.chatMember.findUnique({
      where: {
        chatId_userId: {
          chatId,
          userId: senderId,
        },
      },
    });

    if (!membership) {
      res.status(403).json({
        success: false,
        message: "You are not a member of this chat",
      });
      return;
    }

    const message = await saveMessage(chatId, senderId, text.trim());

    res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: message,
    });
  } catch (error) {
    console.error("Send message error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send message",
    });
  }
};

export const getMessages = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const chatId = req.params.chatId;

    if (typeof chatId !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid chat ID",
      });
      return;
    }

    const userId = req.userId;

    const membership = await prisma.chatMember.findUnique({
      where: {
        chatId_userId: {
          chatId,
          userId: userId!,
        },
      },
    });

    if (!membership) {
      res.status(403).json({
        success: false,
        message: "You are not a member of this chat",
      });
      return;
    }

    const rawLimit = req.query.limit;
    const limit = Math.min(Math.max(Number(rawLimit) || 50, 1), 100);

    const messages = await fetchMessages(chatId, limit);

    res.status(200).json({
      success: true,
      count: messages.length,
      data: messages.reverse(),
    });
  } catch (error) {
    console.error("Get messages error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch messages",
    });
  }
};

export const markAsRead = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const { chatId, messageId } = req.params;
    const userId = req.userId;

    if (
      typeof chatId !== "string" ||
      typeof messageId !== "string" ||
      !userId
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid request",
      });
      return;
    }

    const membership = await prisma.chatMember.findUnique({
      where: {
        chatId_userId: {
          chatId,
          userId,
        },
      },
    });

    if (!membership) {
      res.status(403).json({
        success: false,
        message: "You are not a member of this chat",
      });
      return;
    }

    const receipt = await markMessageAsRead(chatId, messageId, userId);

    res.status(200).json({
      success: true,
      message: "Message marked as read",
      data: receipt,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "MESSAGE_NOT_FOUND") {
      res.status(404).json({
        success: false,
        message: "Message not found",
      });
      return;
    }

    console.error("Mark as read error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to mark message as read",
    });
  }
};

export const updateLastSeenController = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const chatId = req.params.chatId;
    const userId = req.userId;
    const messageId = req.body?.messageId;
    if (
      typeof chatId !== "string" ||
      !userId ||
      typeof messageId !== "string" ||
      !messageId.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Valid messageId is required",
      });
      return;
    }

    const membership = await prisma.chatMember.findUnique({
      where: {
        chatId_userId: {
          chatId,
          userId,
        },
      },
    });

    if (!membership) {
      res.status(403).json({
        success: false,
        message: "You are not a member of this chat",
      });
      return;
    }

    const result = await updateLastSeen(chatId, userId, messageId.trim());

    res.status(200).json({
      success: true,
      message: "Last seen updated successfully",
      data: result,
    });
  } catch (error) {
    console.error("Update last seen error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update last seen",
    });
  }
};
