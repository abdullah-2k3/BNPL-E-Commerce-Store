import express from "express";
import { storeSearchHistory } from "../controllers/searchhistory.js";

export const searchHistoryRouter = express.Router();

searchHistoryRouter.post("/store", storeSearchHistory);