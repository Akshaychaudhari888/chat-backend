
import express, { Application } from "express";
import cors from "cors";

const app: Application = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/health", (_req, res) => {  res.status(200).json({
    success: true,
    message: "Chat Backend is running successfully"
  });
});

export default app;
