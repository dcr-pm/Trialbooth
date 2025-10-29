import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";
import type { ImageData } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const BASE_PROMPT = `You are a virtual stylist. Your task is to realistically place the clothing item from the second image onto a person in the first image. 
- If the second image (the clothing item) includes a person, you MUST ignore that person and extract only the clothing item.
- The person's face, body shape, pose, and the original background from the first image MUST remain completely unchanged. 
- Only replace the clothing the person is currently wearing with the new item. 
- Ensure the new clothing fits naturally, maintaining realistic proportions, lighting, and shadows consistent with the original photo.`;

export const generateTryOnImage = async (
    personImage: ImageData, 
    clothingImage: ImageData,
    targetPersonDescription: string
): Promise<ImageData | null> => {
  try {
    let fullPrompt = BASE_PROMPT;
    if (targetPersonDescription) {
      fullPrompt += ` The user has specified which person to dress in the first photo: "${targetPersonDescription}". Apply the clothing to this person only.`;
    }

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: personImage.base64,
              mimeType: personImage.mimeType,
            },
          },
          {
            inlineData: {
              data: clothingImage.base64,
              mimeType: clothingImage.mimeType,
            },
          },
          {
            text: fullPrompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return {
            base64: part.inlineData.data,
            mimeType: part.inlineData.mimeType,
        };
      }
    }
    
    // Fallback if no image is found in the response parts
    const textResponse = response.text;
    console.error("Gemini API did not return an image. Text response:", textResponse);
    throw new Error(`Model did not return an image. Response: ${textResponse || 'No text response.'}`);

  } catch (error) {
    console.error("Error generating image with Gemini API:", error);
    throw error;
  }
};
