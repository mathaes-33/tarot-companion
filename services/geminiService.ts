import { GoogleGenerativeAI } from "@google/generative-ai";
import { type DrawnCard, type AlmanacInfo, type Interpretation } from '../types.ts';

if (!process.env.API_KEY) {
  // Use a more visible error in the console, but avoid crashing the app.
  // The UI should handle the failed API calls gracefully.
  console.error("CRITICAL: API_KEY environment variable not set. API calls will fail.");
}

const genAI = new GoogleGenerativeAI(process.env.API_KEY!); 

export const getSpreadInterpretation = async (
  drawnCards: DrawnCard[],
  almanac: AlmanacInfo,
  spreadName: string,
  question?: string,
): Promise<Interpretation> => {
  
  const cardsDetails = drawnCards.map(dc => 
    `- ${dc.position}: ${dc.card.name} (${dc.reversed ? 'Reversed' : 'Upright'})`
  ).join('\n');

  const prompt = `
    You are a wise and gentle Tarot reader. Provide a layered, synthesized interpretation for the following tarot spread, keeping in mind the user\'s question and the current spiritual and natural context. The interpretation should weave the meanings of the individual cards together into a single, coherent narrative, not just list them separately.
    
    ${question ? `User\'s Question/Focus: "${question}"\nAddress this question directly in your interpretation.` : 'The user has not provided a specific question. Provide a general reading based on the cards.'}

    Spread: ${spreadName}
    
    Cards Drawn:
    ${cardsDetails}
    
    Current Context:
    - Lunar Phase: ${almanac.lunarPhase}
    - Season: ${almanac.season}
    ${almanac.holiday ? `- Special Day: ${almanac.holiday}` : ''}

    Please provide your synthesized interpretation in a structured JSON format with three layers:
    1.  **Outer**: The traditional, worldly meaning of the entire spread.
    2.  **Inner**: The psychological or spiritual message of the entire spread.
    3.  **Whispers**: Three gentle, reflective questions for the user that reflect the spread\'s overall theme and the current context (lunar phase, season, etc.).
    
    The tone should be calm, sacred, and encouraging, like a personal journal companion.
  `;
  
  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash-latest",
    });

    const result = await model.generateContent(prompt);
    const response = result.response;
    const jsonText = response.text().trim();
    const interpretation = JSON.parse(jsonText);

    if (interpretation.outer && interpretation.inner && Array.isArray(interpretation.whispers)) {
      return interpretation as Interpretation;
    } else {
      throw new Error("Invalid JSON structure received from API.");
    }
    
  } catch (error) {
    console.error("Error fetching interpretation from Gemini API:", error);
    throw error;
  }
};

export const identifyCardFromImage = async (base64Image: string): Promise<string | null> => {
    const imagePart = {
      inlineData: {
        mimeType: 'image/jpeg',
        data: base64Image,
      },
    };

    const textPart = {
      text: "Identify the primary Tarot card in this image. Respond with only the card's name (e.g., 'The Fool', 'Ten of Wands'). If no card is clearly identifiable, respond with 'Unknown'.",
    };

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" });
        const result = await model.generateContent([textPart, imagePart]);
        const response = result.response;
        const cardName = response.text().trim();
        if (cardName && cardName.toLowerCase() !== 'unknown') {
            return cardName;
        }
        return null;
    } catch (error) {
        console.error("Error identifying card from image:", error);
        throw error;
    }
};

export const generateCardImage = async (cardName: string): Promise<string> => {
  // Image generation with Imagen is not directly available through the client-side @google/generative-ai SDK.
  // This functionality typically requires a server-side implementation to securely handle API keys and interact with the image generation models.
  // As a placeholder, this function will throw an error.
  console.error("Image generation is not implemented in the client-side service.");
  throw new Error("Image generation is not available.");
};