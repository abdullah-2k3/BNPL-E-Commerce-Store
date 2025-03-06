import { SearchHistory } from "../models/searchhistory.js";

export const storeSearchHistory = async (req, res) => {
  try {
    const { userId, keyword, category, brand, minPrice, maxPrice } = req.body;

    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    const searchEntry = new SearchHistory({
      user: userId,
      keyword,
      category,
      brand,
      minPrice,
      maxPrice,
    });

    await searchEntry.save();

    return res.status(201).json({ message: "Search history stored successfully", searchEntry });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};