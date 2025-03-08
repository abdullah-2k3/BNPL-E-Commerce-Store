import express from "express";
// import { isAuthenticatedUser } from "../middleware/auth.js";
import { getRecommendations } from "../controllers/recommendation.js";

const router = express.Router();

router.route("/recommendations").get(getRecommendations);
// router.route("/recommendations").get(isAuthenticatedUser, getRecommendations);

export const recommendationRouter = router;
