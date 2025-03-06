import express from "express";
import { chatWithFreeGPT } from "../controllers/chatController.js"; // Importing the controller function

const router = express.Router();

// Define the POST route for chatbot interaction
router.post("/", chatWithFreeGPT);

export default router;
