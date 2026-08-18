import { summarizeText } from "../services/groq.service.js";

export const summarizeNote = async (req, res) => {
  try {
    const { text } = req.body;
    const summary = await summarizeText(text);
    res.json({ success: true, summary });
  } catch (error) {
    console.error("Groq summarization error:", error);
    res.status(500).json({ success: false, message: error.message || "Failed to summarize note" });
  }
};
