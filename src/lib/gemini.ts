import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export interface SpeechAnalysis {
  score: number;
  fluency: number;
  grammar: number;
  vocabulary: number;
  pronunciation: number;
  feedback: string;
  suggestions: string[];
}

export async function analyzeSpeech(transcript: string): Promise<SpeechAnalysis> {
  const model = "gemini-3.1-pro-preview";
  
  const response = await ai.models.generateContent({
    model,
    contents: `Analyze the following speech transcript for an English learner. Provide scores (0-100) and constructive feedback.
    
    Transcript: "${transcript}"`,
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER },
          fluency: { type: Type.NUMBER },
          grammar: { type: Type.NUMBER },
          vocabulary: { type: Type.NUMBER },
          pronunciation: { type: Type.NUMBER },
          feedback: { type: Type.STRING },
          suggestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["score", "fluency", "grammar", "vocabulary", "pronunciation", "feedback", "suggestions"]
      }
    }
  });

  try {
    return JSON.parse(response.text || '{}');
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    throw new Error("Failed to analyze speech");
  }
}
