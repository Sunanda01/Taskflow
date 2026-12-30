import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import taskRoutes from "./routes/taskRoutes.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

const app = express();

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || "http://localhost:5173"
}));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "TaskFlow API is running"
  });
});

app.use("/api/tasks", taskRoutes);
app.use(notFound);
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5000;

try {
  await connectDB();
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`TaskFlow API listening on port ${PORT}`);
  });
} catch (error) {
  console.error("Failed to start server:", error.message);
  process.exit(1);
}
