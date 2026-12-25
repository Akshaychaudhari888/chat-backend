import { Response } from "express";
import prisma from "../config/prisma";
import { AuthRequest } from "../middleware/auth.middleware";

export const getUserChats = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.params.userId;

    if (typeof userId !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
      return;
    }

    if (userId !== req.userId) {
      res.status(403).json({
        success: false,
        message: "You can only access your own chats",
      });
      return;
    }

    const chats = await prisma.chatMember.findMany({
      where: { userId },
      include: {
        chat: {
          include: {
            members: {
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      count: chats.length,
      data: chats.map((item) => ({
        chatId: item.chat.id,
        isGroup: item.chat.isGroup,
        members: item.chat.members.map((member) => ({
          userId: member.user.id,
          name: member.user.name,
          email: member.user.email,
        })),
        createdAt: item.chat.createdAt,
      })),
    });
  } catch (error) {
    console.error("Get user chats error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch user chats",
    });
  }
};