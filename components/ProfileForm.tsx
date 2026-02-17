
import React, { useState } from 'react';
import { UserContext } from '../types';

interface ProfileFormProps {
  initialEmail: string;
  initialName: string;
  onSave: (updates: Partial<UserContext>) => void;
}

const ProfileForm: React.FC<ProfileFormProps> = ({ initialEmail, initialName, onSave }) => {
  const [formData, setFormData] = useState<Partial<UserContext>>({
    email: initialEmail,
    name: initialName,
    age: 30,
    gender: 'male',
    height_cm: 170,
    weight_kg: 70,
    goal: 'general_wellness',
    food_preference: 'mixed',
    lifestyle: 'moderate',
    concerns: {
      diabetes: false,
      hypertension: false,
      heart_issues: false,
      gastric_issues: false
    }
  });

  const toggleConcern = (key: keyof NonNullable<UserContext['concerns']>) => {
    setFormData(prev => ({
      ...prev,
      concerns: {
        ...(prev.concerns || {
          diabetes: false,
          hypertension: false,
          heart_issues: false,
          gastric_issues: false
        }),
        [key]: !prev.concerns?.[key]
      }
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      isRegistered: true
    });
  };

  return (
    <div className="max-w-2xl w-full bg-white rounded-2xl shadow-2xl p-8 md:p-12 border border-emerald-50 overflow-y-auto max-h-[90vh]">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-emerald-800">Health Profile Setup</h1>
        <p className="text-emerald-600 mt-2">Welcome, {initialName}! Let's personalize your plan.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Physical Stats Section */}
        <section>
          <h2 className="text-lg font-bold text-gray-800 border-b pb-2 mb-4">Basic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Age</label>
              <input type="number" className="input-field mt-1" value={formData.age || ''} onChange={e => setFormData({...formData, age: Number(e.target.value)})} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Gender</label>
              <select className="input-field mt-1" value={formData.gender || ''} onChange={e => setFormData({...formData, gender: e.target.value as any})}>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Weight (kg)</label>
              <input type="number" className="input-field mt-1" value={formData.weight_kg || ''} onChange={e => setFormData({...formData, weight_kg: Number(e.target.value)})} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Height (cm)</label>
              <input type="number" className="input-field mt-1" value={formData.height_cm || ''} onChange={e => setFormData({...formData, height_cm: Number(e.target.value)})} required />
            </div>
          </div>
        </section>

        {/* Lifestyle Diseases Identification Section */}
        <section>
          <h2 className="text-lg font-bold text-gray-800 border-b pb-2 mb-4">Health Concerns (Identify Issues)</h2>
          <p className="text-sm text-gray-500 mb-4">Do you have or suspect any of these conditions?</p>
          <div className="grid grid-cols-2 gap-3">
            {[
              { id: 'diabetes', label: 'Diabetes (ডায়াবেটিস)' },
              { id: 'hypertension', label: 'High BP (উচ্চ রক্তচাপ)' },
              { id: 'heart_issues', label: 'Heart Issue (হার্টের সমস্যা)' },
              { id: 'gastric_issues', label: 'Gastric (গ্যাস্ট্রিক)' },
            ].map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleConcern(item.id as any)}
                className={`p-3 text-left rounded-xl border-2 transition-all ${
                  formData.concerns?.[item.id as keyof NonNullable<UserContext['concerns']>]
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                    : 'border-gray-100 bg-white text-gray-600 hover:border-emerald-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </section>

        {/* Preferences */}
        <section>
          <h2 className="text-lg font-bold text-gray-800 border-b pb-2 mb-4">Preferences & Lifestyle</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Primary Goal</label>
              <select className="input-field mt-1" value={formData.goal} onChange={e => setFormData({...formData, goal: e.target.value as any})}>
                <option value="weight_loss">ওজন কমানো (Weight Loss)</option>
                <option value="weight_gain">ওজন বাড়ানো (Weight Gain)</option>
                <option value="disease_management">রোগ নিয়ন্ত্রণ (Disease Management)</option>
                <option value="general_wellness">সুস্থ জীবনধারা (General Wellness)</option>
                <option value="stress_management">মানসিক প্রশান্তি (Stress Management)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Lifestyle</label>
              <select className="input-field mt-1" value={formData.lifestyle} onChange={e => setFormData({...formData, lifestyle: e.target.value as any})}>
                <option value="sedentary">Sedentary (বসে থাকা কাজ)</option>
                <option value="moderate">Moderate (মাঝারি পরিশ্রম)</option>
                <option value="active">Active (বেশি পরিশ্রম)</option>
              </select>
            </div>
          </div>
        </section>

        <button
          type="submit"
          className="w-full py-4 px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xl transition-all duration-200 active:scale-95"
        >
          Create My Personalized Plan
        </button>
      </form>
      
      <style>{`
        .input-field {
          width: 100%;
          border-radius: 0.75rem;
          border: 1px solid #e2e8f0;
          padding: 0.75rem;
          box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
          outline: none;
        }
        .input-field:focus {
          border-color: #10b981;
          ring: 2px solid #10b981;
        }
      `}</style>
    </div>
  );
};

export default ProfileForm;
