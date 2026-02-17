
import React from 'react';
import { UserContext, SubscriptionTier } from '../types';

interface SubscriptionPortalProps {
  userContext: UserContext;
  onUpgrade: (tier: SubscriptionTier) => void;
  onClose: () => void;
}

const SubscriptionPortal: React.FC<SubscriptionPortalProps> = ({ userContext, onUpgrade, onClose }) => {
  const plans = [
    {
      id: 'basic' as SubscriptionTier,
      name: 'Basic Plan',
      price: '499',
      color: 'border-emerald-200 bg-white',
      tagline: 'Personalized Foundation',
      features: [
        'Personalized Diet & Exercise',
        'Daily Habit Tracker',
        'Limited AI Coaching',
        'Discount on Products'
      ]
    },
    {
      id: 'pro' as SubscriptionTier,
      name: 'Pro Subscription',
      price: '999',
      color: 'border-emerald-500 bg-emerald-50 shadow-xl scale-105 z-10',
      popular: true,
      tagline: 'Advanced AI Care',
      features: [
        'Everything in Basic',
        'Advanced AI (Dynamic Updates)',
        'Nutritionist Chat Support',
        'Product Bundles Included',
        'Health Progress Dashboard'
      ]
    },
    {
      id: 'complete' as SubscriptionTier,
      name: 'Complete Care',
      price: '1999',
      color: 'border-emerald-200 bg-white',
      tagline: 'Medical Grade Support',
      features: [
        'Everything in Pro',
        'Doctor Video Consultations',
        'Priority Support',
        'Family Account (Up to 3)',
        'Full Lifestyle Integration'
      ]
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/40 backdrop-blur-sm">
      <div className="bg-white w-full max-w-5xl rounded-[3rem] shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]">
        {/* Left Side: Summary / Lead Magnet */}
        <div className="bg-emerald-900 text-white p-10 md:w-1/3 flex flex-col justify-between overflow-y-auto">
          <div>
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-2xl mb-6">🏆</div>
            <h2 className="text-3xl font-black leading-tight mb-4">Elevate Your Health Journey</h2>
            <p className="text-emerald-100/80 mb-8">
              Hi {userContext.name}, your Health Snapshot shows you're ready for the next level. Unlock premium features to reach your goal: 
              <span className="block mt-2 font-black text-white uppercase text-sm tracking-widest">{userContext.goal.replace('_', ' ')}</span>
            </p>
            
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center text-xs">✓</div>
                <span className="text-sm">Trusted by 50k+ users</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center text-xs">✓</div>
                <span className="text-sm">Expert Consultation</span>
              </div>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="mt-12 text-emerald-300 font-bold text-sm uppercase tracking-widest hover:text-white transition-colors"
          >
            Not now, I'll stay free
          </button>
        </div>

        {/* Right Side: Plans Selection */}
        <div className="flex-1 p-8 md:p-12 overflow-y-auto bg-slate-50">
          <header className="text-center mb-10">
            <h3 className="text-2xl font-black text-gray-800">Select Your Personalized Plan</h3>
            <p className="text-gray-500">Choose the best support for your lifestyle.</p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            {plans.map((plan) => (
              <div 
                key={plan.id}
                className={`relative p-6 rounded-[2rem] border-2 transition-all flex flex-col h-full ${plan.color}`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-emerald-600 text-white px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg">
                    Best Value
                  </div>
                )}
                
                <div className="mb-6">
                  <h4 className="font-black text-gray-800 text-lg">{plan.name}</h4>
                  <p className="text-[10px] text-emerald-600 font-black uppercase tracking-widest">{plan.tagline}</p>
                </div>

                <div className="mb-6">
                  <span className="text-3xl font-black text-gray-800">৳{plan.price}</span>
                  <span className="text-gray-400 text-xs ml-1">/ month</span>
                </div>

                <ul className="space-y-3 mb-8 flex-1">
                  {plan.features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-gray-600 font-medium">
                      <span className="text-emerald-500 mt-0.5">✔</span>
                      {feat}
                    </li>
                  ))}
                </ul>

                <button 
                  onClick={() => onUpgrade(plan.id)}
                  className={`w-full py-4 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${
                    plan.popular 
                      ? 'bg-emerald-600 text-white shadow-xl shadow-emerald-200 hover:bg-emerald-700' 
                      : 'bg-white border-2 border-emerald-600 text-emerald-600 hover:bg-emerald-50'
                  }`}
                >
                  Upgrade Now
                </button>
              </div>
            ))}
          </div>

          <div className="mt-12 p-6 bg-white rounded-3xl border border-gray-100 flex items-center justify-between">
             <div className="flex items-center gap-4">
               <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-xl">💳</div>
               <div>
                 <p className="text-xs font-black text-gray-800">Secure Payment</p>
                 <p className="text-[10px] text-gray-400">SSL Encrypted • bKash, Card, Rocket</p>
               </div>
             </div>
             <p className="text-[10px] text-gray-400 max-w-[200px] text-right">
               By subscribing, you agree to our Terms of Service and Privacy Policy.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionPortal;
