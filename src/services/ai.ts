import { GoogleGenAI, Type } from "@google/genai";

export async function generateExamples(word: string, meaning: string): Promise<{ examples: { english: string; japanese: string }[], difficulty: number, definitions: {"cambridge": string, "oxford": string, "merriamWebster": string}, meaning: string, error?: string }> {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const meaningPrompt = meaning ? `with the meaning "${meaning}"` : `with its most common and useful meaning`;
    
    // Add a manual timeout promise to prevent infinite hanging
    const timeoutPromise = new Promise((_, reject) => {
       setTimeout(() => reject(new Error("The request timed out. Please try again.")), 15000);
    });

    const generatePromise = ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are an English teacher generating example sentences for a Japanese student.
      Generate 3 highly useful, natural English example sentences using the word "${word}" ${meaningPrompt}.
      Also, give the word a difficulty rating from 1 to 100 based on how advanced it is.
      Crucially, look up the English-to-English definition of "${word}" exactly as it appears (or as close as you can simulate based on your extensive knowledge) in Cambridge Dictionary, Oxford Advanced Learner's Dictionary, and Merriam-Webster.
      Finally, provide the most appropriate Japanese meaning/translation for this word in this context.
      Return a JSON object with "examples" (array), "difficulty" (number), "definitions" (object with 'cambridge', 'oxford', 'merriamWebster' strings), and "meaning" (string).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            examples: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  english: { type: Type.STRING },
                  japanese: { type: Type.STRING },
                },
                required: ["english", "japanese"]
              }
            },
            difficulty: {
              type: Type.NUMBER,
              description: "Difficulty from 1 to 100"
            },
            definitions: {
              type: Type.OBJECT,
              properties: {
                 cambridge: { type: Type.STRING },
                 oxford: { type: Type.STRING },
                 merriamWebster: { type: Type.STRING },
              },
              required: ["cambridge", "oxford", "merriamWebster"]
            },
            meaning: {
              type: Type.STRING,
              description: "The Japanese meaning/translation of the word"
            }
          },
          required: ["examples", "difficulty", "definitions", "meaning"]
        },
      },
    });

    const response: any = await Promise.race([generatePromise, timeoutPromise]);
    
    if (response?.text) {
      return JSON.parse(response.text);
    }
    return { examples: [], difficulty: 10, definitions: {cambridge:"", oxford:"", merriamWebster:""}, meaning: meaning || "", error: "Failed to parse response." };
  } catch (error: any) {
    console.error("AI Generation Error: ", error);
    return { examples: [], difficulty: 10, definitions: {cambridge:"", oxford:"", merriamWebster:""}, meaning: meaning || "", error: error.message || "The request timed out. Please try again." };
  }
}

