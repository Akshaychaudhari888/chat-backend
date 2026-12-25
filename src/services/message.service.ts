import firestore from "../config/firebase";
import { Timestamp } from "firebase-admin/firestore";

export const sendMessage = async (
  chatId: string,
  senderId: string,
  text: string
) => {
  const messageRef = firestore
    .collection("chats")
    .doc(chatId)
    .collection("messages")
    .doc();

  const message = {
    messageId: messageRef.id,
    chatId,
    senderId,
    text,
    timestamp: new Date(),
  };

  await messageRef.set(message);

  return message;
};

export const getMessages = async (
  chatId: string,
  limit: number
) => {
  const snapshot = await firestore
    .collection("chats")
    .doc(chatId)
    .collection("messages")
    .orderBy("timestamp", "desc")
    .limit(limit)
    .get();

  return snapshot.docs.map((doc) => ({
    messageId: doc.id,
    ...doc.data(),
  }));
};

export const markMessageAsRead = async (
  chatId: string,
  messageId: string,
  userId: string
) => {
  const messageRef = firestore
    .collection("chats")
    .doc(chatId)
    .collection("messages")
    .doc(messageId);

  const message = await messageRef.get();

  if (!message.exists) {
    throw new Error("MESSAGE_NOT_FOUND");
  }

  await messageRef
    .collection("readReceipts")
    .doc(userId)
    .set({
      userId,
      readAt: Timestamp.now(),
    });

  return {
    messageId,
    userId,
    readAt: new Date().toISOString(),
  };
};

export const updateLastSeen = async (
  chatId: string,
  userId: string,
  messageId: string
) => {
  const lastSeenRef = firestore
    .collection("chats")
    .doc(chatId)
    .collection("lastSeen")
    .doc(userId);

  await lastSeenRef.set({
    userId,
    lastSeenMessageId: messageId,
    lastSeenAt: Timestamp.now(),
  });

  return {
    userId,
    lastSeenMessageId: messageId,
    lastSeenAt: new Date().toISOString(),
  };
};