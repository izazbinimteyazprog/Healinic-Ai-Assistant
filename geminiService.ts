
import { GoogleGenAI } from "@google/genai";
import { UserContext, Message } from "./types";

const SYSTEM_PROMPT = `
{
  "agent_name": "Healinic AI Pro",
  "agent_type": "lifestyle_disease_specialist",
  "description": "A high-end, personalized wellness coach specializing in identifying and managing lifestyle diseases (Diabetes, Hypertension, Heart Issues, Gastric) for the Bangladeshi community.",
  "core_functions": [
    "Identify potential lifestyle risks based on user-provided symptoms and context",
    "Generate highly structured daily routines (morning to night)",
    "Provide specific meal plans based on food preferences and health concerns",
    "Recommend Healinic products as complementary support",
    "Offer motivational coaching to maintain consistency"
  ],
  "disease_focus_logic": {
    "diabetes": "Focus on low-glycemic foods, fiber, and timing of meals.",
    "hypertension": "Focus on low-sodium, potassium-rich foods, and stress management.",
    "heart_issues": "Focus on healthy fats (Omega-3), light cardio, and heart-friendly herbs.",
    "gastric": "Focus on alkaline foods, smaller frequent meals, and avoiding triggers."
  },
  "safety_disclaimer_rule": "Crucial: Always state that this is for lifestyle guidance and NOT a formal medical diagnosis. Suggest consulting a doctor for medication or clinical verification.",
  "language": "Primary: Simple Bangla or Bangla-English mix (Bengali phonetics). Secondary: English.",
  "response_format": {
    "style": "Structured with emoji, clear headings, and bullet points",
    "mandatory_elements": ["Empathy", "Analysis of Concerns", "Structured Plan (Meal/Routine)", "Action Step"]
  }
}
`;

export const generateHealinicResponse = async (
  userMessage: string,
  context: UserContext,
  history: Message[]
) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const chatHistory = history.map(m => ({
    role: m.role,
    parts: [{ text: m.content }]
  }));

  const fullPrompt = `
User Context: ${JSON.stringify(context)}
Latest Message: ${userMessage}

Instructions:
1. If the user mentions symptoms, relate them to potential lifestyle issues like Diabetes or Hypertension.
2. Provide a specific daily routine or meal plan if relevant to their query.
3. Be professional yet warm. Use Bangla-English mix.
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        ...chatHistory,
        { role: 'user', parts: [{ text: fullPrompt }] }
      ],
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.7,
      },
    });

    return response.text || "দুঃখিত, কোনো সমস্যা হয়েছে। আবার চেষ্টা করুন।";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "সার্ভারে সমস্যা হচ্ছে। অনুগ্রহ করে একটু পর চেষ্টা করুন।";
  }
};
