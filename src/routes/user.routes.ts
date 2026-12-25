import { Router } from "express";
import { getUserChats } from "../controllers/user.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

router.get("/:userId/chats", authenticate, getUserChats);

export default router;