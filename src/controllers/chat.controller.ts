import { Response } from "express";
import prisma from "../config/prisma";
import { AuthRequest } from "../middleware/auth.middleware";

export const createChat = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userAId = req.userId;
    const { userBId } = req.body;

    if (!userAId || !userBId) {
      res.status(400).json({
        success: false,
        message: "userBId is required",
      });
      return;
    }

    if (userAId === userBId) {
      res.status(400).json({
        success: false,
        message: "You cannot create a chat with yourself",
      });
      return;
    }

    const users = await prisma.user.findMany({
      where: {
        id: { in: [userAId, userBId] },
      },
      select: { id: true },
    });

    if (users.length !== 2) {
      res.status(404).json({
        success: false,
        message: "One or both users not found",
      });
      return;
    }

    const directPairKey = [userAId, userBId].sort().join("_");

    const existingChat = await prisma.chat.findUnique({
      where: { directPairKey },
    });

    if (existingChat) {
      res.status(200).json({
        success: true,
        message: "Chat already exists",
        data: { chatId: existingChat.id },
      });
      return;
    }

    const chat = await prisma.chat.create({
      data: {
        isGroup: false,
        directPairKey,
        members: {
          create: [{ userId: userAId }, { userId: userBId }],
        },
      },
    });

    res.status(201).json({
      success: true,
      message: "Chat created successfully",
      data: { chatId: chat.id },
    });
  } catch (error) {
    console.error("Create chat error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create chat",
    });
  }
};