
import { GoogleGenAI, Type } from "@google/genai";

// @google/genai guidelines: Create a new GoogleGenAI instance right before making an API call.
// The API key must be obtained exclusively from the environment variable process.env.API_KEY.
const getAI = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY as string });
};

/**
 * Checks if a piece of text is toxic using Gemini AI.
 */
export const checkToxicity = async (text: string): Promise<{ isToxic: boolean; reason?: string }> => {
  const ai = getAI();
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analyze the following social media post for toxicity, hate speech, or harassment. 
      Return JSON with 'isToxic' (boolean) and 'reason' (string, empty if not toxic).
      Post: "${text}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isToxic: { type: Type.BOOLEAN },
            reason: { type: Type.STRING }
          },
          required: ['isToxic']
        }
      }
    });

    // The GenerateContentResponse has a .text property (not a method).
    const jsonStr = (response.text || '{"isToxic": false}').trim();
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("Ethos AI: Toxicity check failed", error);
    return { isToxic: false };
  }
};

/**
 * Explains the algorithm behind a post recommendation.
 */
export const explainAlgorithm = async (postContent: string, userInterests: string[]): Promise<string> => {
  const ai = getAI();
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Explain simply and transparently why a user who likes [${userInterests.join(', ')}] might be interested in this post: "${postContent}". 
      Keep it brief, human-like, and honest about how recommendation systems work.`
    });
    // The GenerateContentResponse has a .text property (not a method).
    return response.text?.trim() || "This was recommended based on your past interactions.";
  } catch (error) {
    console.error("Ethos AI: Algorithm explanation failed", error);
    return "Recommended based on your current interests and trending topics.";
  }
};
