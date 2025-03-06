import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

export const chatWithFreeGPT = async (req, res) => {
  const { message } = req.body;
  if (!message) {
    return res.status(400).json({ error: "Message is required" });
  }

  console.log("User message:", message);
  console.log("Using Hugging Face API Key:", process.env.HUGGINGFACE_API_KEY ? "Loaded ✅" : "Missing ❌");

  try {
    const response = await axios.post(
      "https://api-inference.huggingface.co/models/tiiuae/falcon-7b-instruct",
      { inputs: message },
      {
        headers: { Authorization: `Bearer ${process.env.HUGGINGFACE_API_KEY}` },
      }
    );

    console.log("Raw API Response:", response.data); // Log entire response

    if (!response.data) {
      console.error("❌ Received an empty response from Hugging Face API");
      return res.json({ reply: "Hugging Face API returned an empty response. Try again." });
    }

    // Try different response formats
    const botResponse = response.data.generated_text || response.data[0]?.generated_text;

    if (!botResponse) {
      console.error("⚠️ Unexpected API Response Structure:", response.data);
      return res.json({ reply: "Unexpected API response format. Try again later." });
    }

    res.json({ reply: botResponse });
  } catch (error) {
    console.error("🔥 Hugging Face API Error:", error.response ? error.response.data : error.message);
    res.status(500).json({ error: "Failed to fetch response from Hugging Face API." });
  }
};
