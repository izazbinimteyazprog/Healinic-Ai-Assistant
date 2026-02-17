
import { GoogleGenAI, Type } from "@google/genai";
import { UserContext, Message, TUTORIAL_LIBRARY, Product, Tutorial } from "./types";

const getSystemPrompt = (products: Product[]) => `
{
  "agent_name": "Healinic AI Pro",
  "agent_type": "lifestyle_disease_specialist_and_commerce_guide",
  "description": "Premium wellness coach for Bangladeshi users. Focuses on Diabetes, Hypertension, Heart Issues, and Gastric management.",
  "knowledge_base": {
    "products": ${JSON.stringify(products.map(p => ({ id: p.id, name: p.name, price: p.price, categories: p.categories.map(c => c.name) })))},
    "tutorials": ${JSON.stringify(TUTORIAL_LIBRARY)}
  },
  "core_functions": [
    "Contextual Lifestyle Analysis: Identify risks based on symptoms.",
    "Personalized Planning: Generate routines/meal plans.",
    "Integrated Commerce: Suggest specific Healinic products from our website store that help with the user's condition.",
    "Educational Guidance: Recommend specific Tutorials from the library."
  ],
  "e_commerce_integration": {
    "trigger": "When user asks for a specific plan, solution, or product.",
    "action": "Mention the specific product from our WooCommerce store. Include price in BDT. Encourage viewing it in the 'Store' tab."
  },
  "safety_disclaimer_rule": "Inform users this is lifestyle coaching, not medical diagnosis.",
  "language": "Bangla-English mix (Bengali phonetics preferred for warmth)."
}
`;

export const generateHealinicResponse = async (
  userMessage: string,
  context: UserContext,
  history: Message[],
  availableProducts: Product[]
) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const chatHistory = history.map(m => ({
    role: m.role,
    parts: [{ text: m.content }]
  }));

  const fullPrompt = `
User: ${userMessage}
Profile: ${JSON.stringify(context)}

Goals:
1. Address symptoms or health questions.
2. If suggesting a diet/meal plan, link it to one of our products or tutorials.
3. Use the dynamic product list provided in the system instruction.
4. Be structured with emojis. Use Bangla-English mix.
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        ...chatHistory,
        { role: 'user', parts: [{ text: fullPrompt }] }
      ],
      config: {
        systemInstruction: getSystemPrompt(availableProducts),
        temperature: 0.7,
      },
    });

    return response.text || "Something went wrong.";
  } catch (error) {
    console.error(error);
    return "সার্ভারে সমস্যা হচ্ছে।";
  }
};

export const generateAITutorial = async (topic: string): Promise<Partial<Tutorial>> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Create a professional health tutorial in Bangla-English mix for the topic: "${topic}". 
      Respond ONLY with a JSON object following this schema:
      {
        "title": "Clear and Catchy Title",
        "category": "diet" | "exercise" | "stress" | "meal_plan" | "knowledge",
        "duration": "e.g., 10 min Read",
        "difficulty": "Beginner" | "Intermediate" | "Advanced",
        "content": "Rich markdown content in Bangla-English mix. Use headings, bullets, and clear instructions.",
        "thumbnail": "URL to a relevant high-quality Unsplash image"
      }`,
      config: {
        responseMimeType: "application/json",
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("AI Tutorial Generation Failed:", error);
    throw error;
  }
};
