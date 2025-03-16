import { getRecommendationsForUser } from "../utils/modelTrainingCron.js";
import path from "path";
import { fileURLToPath } from "url";
import { SearchHistory } from "../models/searchhistory.js";
import { Custorder } from "../models/custorder.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cache recommendations for 1 hour
const recommendationCache = new Map();
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour in milliseconds

export const getRecommendations = async (req, res) => {
  try {
    const userId = req.params.userId;

    // Check if user has order or search history
    const hasSearchHistory = await SearchHistory.exists({ user: userId });
    const hasOrders = await Custorder.exists({ buyerID: userId });

    if (!hasSearchHistory && !hasOrders) {
      console.log(
        `User ${userId} has no order or search history. Skipping recommendations.`
      );
      return res.status(200).json([]);
    }

    // Check cache first
    const cachedRecommendations = recommendationCache.get(userId);
    if (
      cachedRecommendations &&
      Date.now() - cachedRecommendations.timestamp < CACHE_DURATION
    ) {
      return res.status(200).json(cachedRecommendations.data);
    }

    // Get recommendations using the ML model
    try {
      const recommendedProducts = await getRecommendationsForUser(
        userId.toString()
      );

      // Cache the results
      recommendationCache.set(userId, {
        timestamp: Date.now(),
        data: recommendedProducts,
      });

      console.log(recommendedProducts);
      res.status(200).json(recommendedProducts);
    } catch (error) {
      console.error("Error getting recommendations:", error);
      res.status(500).json({
        error: "Failed to generate recommendations",
      });
    }
  } catch (error) {
    console.error("Recommendation error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
