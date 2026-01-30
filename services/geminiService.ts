import { GoogleGenAI } from "@google/genai";

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateCampaignContent = async (
  clubName: string,
  topic: string,
  tone: string
): Promise<string> => {
  try {
    const ai = getAiClient();
    const model = ai.models;

    const prompt = `
      You are a marketing assistant for a golf club named "${clubName}".
      Write a short, engaging push notification or email snippet (max 300 chars) for members.
      
      Topic: ${topic}
      Tone: ${tone}
      
      Keep it punchy and golf-themed if appropriate.
    `;

    const response = await model.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "Could not generate content.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error generating content. Please check your API key.";
  }
};
