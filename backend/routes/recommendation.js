import express from "express";
import { getRecommendations } from "../controllers/recommendation.js";

const router = express.Router();

router.route("/recommendations/:userId").get(getRecommendations);

export const recommendationRouter = router;
