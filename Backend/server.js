import "dotenv/config";
import express from "express";
import morgan from "morgan";
import cors from "cors";
import { dbConnect } from "./mongo/dbConnection.js";
import authRoute from "./routes/auth.route.js";
import taskRoute from "./routes/task.route.js";
import aiRoute from "./routes/ai.route.js";

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
}));
app.use(express.json());
app.use(morgan("dev"));

app.get("/", (_req, res) => {
  res.json({ success: true, message: "Note Taker backend is running" });
});

app.use("/api/auth", authRoute);
app.use("/task", taskRoute);
app.use("/api/ai", aiRoute);

const startServer = async () => {
  try {
    await dbConnect();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
