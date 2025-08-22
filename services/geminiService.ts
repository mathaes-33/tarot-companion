import { GoogleGenAI, Type } from '@google/genai';
import { DrawnCard, AlmanacInfo, Interpretation } from '../types';

if (!process.env.API_KEY) {
  // Use a more visible error in the console, but avoid crashing the app.
  // The UI should handle the failed API calls gracefully.
  console.error("CRITICAL: API_KEY environment variable not set. API calls will fail.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const interpretationSchema = {
  type: Type.OBJECT,
  properties: {
    outer: {
      type: Type.STRING,
      description: 'The "Outer" meaning: The traditional, external, or worldly interpretation of the spread. Synthesize the cards to describe events, actions, and the material situation.'
    },
    inner: {
      type: Type.STRING,
      description: 'The "Inner" meaning: The psychological, archetypal, or spiritual interpretation. Synthesize the cards to describe internal states, personal growth, and subconscious influences.'
    },
    whispers: {
      type: Type.ARRAY,
      items: {
        type: Type.STRING,
      },
      description: 'Three "Whispers": Gentle, evocative questions or prompts for reflection that connect the spread\'s overall message to the user\'s personal life and the current almanac context.'
    }
  },
  required: ['outer', 'inner', 'whispers']
};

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
    You are a wise and gentle Tarot reader. Provide a layered, synthesized interpretation for the following tarot spread, keeping in mind the user's question and the current spiritual and natural context. The interpretation should weave the meanings of the individual cards together into a single, coherent narrative, not just list them separately.
    
    ${question ? `User's Question/Focus: "${question}"\nAddress this question directly in your interpretation.` : 'The user has not provided a specific question. Provide a general reading based on the cards.'}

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
    3.  **Whispers**: Three gentle, reflective questions for the user that reflect the spread's overall theme and the current context (lunar phase, season, etc.).
    
    The tone should be calm, sacred, and encouraging, like a personal journal companion.
  `;
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: interpretationSchema,
        temperature: 0.8,
      },
    });

    const jsonText = response.text.trim();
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
        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: { parts: [imagePart, textPart] },
        });

        const cardName = response.text.trim();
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
  const prompt = `A beautiful tarot card illustration of ${cardName}. Occult, mystical, detailed, vibrant colors, art nouveau style, ethereal lighting.`;
  try {
    const response = await ai.models.generateImages({
      model: 'imagen-3.0-generate-002',
      prompt: prompt,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/jpeg',
        aspectRatio: '3:4', // Typical tarot card aspect ratio
      },
    });

    if (response.generatedImages && response.generatedImages.length > 0) {
      const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
      return `data:image/jpeg;base64,${base64ImageBytes}`;
    }
    throw new Error("Image generation service returned no images.");
  } catch (error) {
    console.error("Error generating card image:", error);
    throw error;
  }
};
