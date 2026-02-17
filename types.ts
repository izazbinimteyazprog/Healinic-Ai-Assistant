
export type SubscriptionTier = 'free' | 'basic' | 'pro' | 'complete';
export type UserRole = 'user' | 'admin' | 'expert';

export interface Habit {
  id: string;
  title: string;
  completed: boolean;
  reminderEnabled: boolean;
  time?: string;
}

export interface Message {
  role: 'user' | 'model';
  content: string;
  timestamp: Date;
  metadata?: {
    productId?: string;
    tutorialId?: string;
  };
}

export interface UserContext {
  id?: string;
  email?: string;
  name?: string;
  role: UserRole;
  isRegistered: boolean;
  age: number | null;
  gender: string | null;
  height_cm: number | null;
  weight_kg: number | null;
  subscriptionTier: SubscriptionTier;
  goal: 'weight_loss' | 'weight_gain' | 'heart_health' | 'general_wellness' | 'stress_management' | 'disease_management';
  food_preference: 'veg' | 'non_veg' | 'mixed';
  lifestyle: 'sedentary' | 'moderate' | 'active';
  concerns: {
    diabetes: boolean;
    hypertension: boolean;
    heart_issues: boolean;
    gastric_issues: boolean;
    other?: string;
  };
  symptoms: string[];
  purchasedItems: string[];
  completedTutorials: string[];
  habits: Habit[];
  previous_interactions_summary: string;
  chatHistory?: Message[];
  nutritionistChatHistory?: Message[];
}

export interface Product {
  id: string;
  name: string;
  price: string;
  description: string;
  short_description: string;
  permalink: string;
  images: { src: string }[];
  categories: { name: string }[];
  isBundle?: boolean;
}

export interface ExpertProfile {
  id: string;
  name: string;
  specialty: string;
  status: 'pending' | 'active' | 'suspended';
  credentials: string;
  experienceYears: number;
  email: string;
  location?: string;
  mobile?: string;
}

export interface WooCommerceConfig {
  url: string;
  consumerKey?: string;
  consumerSecret?: string;
}

export interface Tutorial {
  id: string;
  title: string;
  category: 'diet' | 'exercise' | 'stress' | 'meal_plan' | 'knowledge';
  duration: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  thumbnail: string;
  content: string;
  premium?: boolean;
  status?: 'published' | 'draft';
}

export const TUTORIAL_LIBRARY: Tutorial[] = [
  {
    id: "t1",
    title: "ডায়াবেটিস নিয়ন্ত্রণে জীবনযাত্রা (Diabetes Management)",
    category: "diet",
    duration: "15 min Read",
    difficulty: "Beginner",
    thumbnail: "https://images.unsplash.com/photo-1505576399279-565b52d4ac71?auto=format&fit=crop&q=80&w=400",
    content: "# ডায়াবেটিস নিয়ন্ত্রণে সঠিক জীবনযাত্রা..."
  }
];
