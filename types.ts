
export interface UserContext {
  id?: string;
  email?: string;
  name?: string;
  isRegistered: boolean;
  age: number | null;
  gender: string | null;
  height_cm: number | null;
  weight_kg: number | null;
  goal: 'weight_loss' | 'weight_gain' | 'heart_health' | 'general_wellness' | 'stress_management' | 'disease_management';
  food_preference: 'veg' | 'non_veg' | 'mixed';
  lifestyle: 'sedentary' | 'moderate' | 'active';
  
  // Specific Lifestyle Disease Concerns
  concerns: {
    diabetes: boolean;
    hypertension: boolean;
    heart_issues: boolean;
    gastric_issues: boolean;
    other?: string;
  };
  
  symptoms: string[];
  previous_interactions_summary: string;
}

export interface Message {
  role: 'user' | 'model';
  content: string;
  timestamp: Date;
}

export interface Product {
  name: string;
  recommendedFor: string[];
  description: string;
  image: string;
}

export const HEALINIC_PRODUCTS: Product[] = [
  {
    name: "Cardiac Blend",
    recommendedFor: ["heart health", "blood circulation", "hypertension"],
    description: "A natural blend designed to support cardiovascular wellness and healthy blood pressure.",
    image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=200&h=200"
  },
  {
    name: "Rosella Tea",
    recommendedFor: ["weight management", "diabetes", "gastric support"],
    description: "Rich in antioxidants, helps maintain a healthy weight and supports digestive health.",
    image: "https://images.unsplash.com/photo-1576091160550-2173dad99a01?auto=format&fit=crop&q=80&w=200&h=200"
  },
  {
    name: "Gastric Care Plus",
    recommendedFor: ["gastric issues", "digestion", "acid reflux"],
    description: "Herbal support for soothing the stomach lining and promoting balanced digestion.",
    image: "https://images.unsplash.com/photo-1559839734-2b71f1e59816?auto=format&fit=crop&q=80&w=200&h=200"
  }
];
