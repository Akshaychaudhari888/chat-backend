
import express, { Application } from "express";
import authRoutes from "./routes/auth.routes";
import chatRoutes from "./routes/chat.routes";
import userRoutes from "./routes/user.routes";
import cors from "cors";

const app: Application = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/auth", authRoutes);
app.use("/chat", chatRoutes);
app.use("/user", userRoutes);

app.get("/health", (_req, res) => {  res.status(200).json({
    success: true,
    message: "Chat Backend is running successfully"
  });
});

export default app;
