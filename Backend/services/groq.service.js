import OpenAI from "openai";

const getGroqClient = () => {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || apiKey === "your_groq_api_key_here") {
    throw new Error("GROQ_API_KEY is not configured. Add your Groq API key to Backend/.env");
  }

  return new OpenAI({
    apiKey,
    baseURL: "https://api.groq.com/openai/v1",
  });
};

export const summarizeText = async (text) => {
  if (!text?.trim()) throw new Error("Text is required");

  const client = getGroqClient();
  const response = await client.responses.create({
    model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
    input: `Summarize the following note clearly and concisely. Keep the important points and use short bullet points where helpful.\n\n${text}`,
  });

  return response.output_text;
};
