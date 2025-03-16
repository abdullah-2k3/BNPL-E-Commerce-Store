import express from "express";
import cors from "cors";
import { userRouter } from "./routes/user.js";
import { productRouter } from "./routes/product.js";
import { cartRouter } from "./routes/cart.js";
import { custorderRouter } from "./routes/custorder.js";
import authRoutes from "./routes/auth.js";
import chatRouter from "./routes/chat.js";
import { searchHistoryRouter } from "./routes/searchhistory.js";
import { recommendationRouter } from "./routes/recommendation.js";
import { initModelTrainingCron } from "./utils/modelTrainingCron.js";

export const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send("Hello World");
});

app.use("/user", userRouter);

app.use("/product", productRouter);
app.use("/cart", cartRouter);
app.use("/auth", authRoutes);
app.use("/custorder", custorderRouter);
app.use("/chat", chatRouter);
app.use("/searchhistory", searchHistoryRouter);
app.use("/api/v1", recommendationRouter);

// Initialize the model training cron job (runs daily at 2 AM)
initModelTrainingCron("0 2 * * *");

import path from "path";
import { fileURLToPath } from "url";

// Polyfill __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve uploaded images
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
