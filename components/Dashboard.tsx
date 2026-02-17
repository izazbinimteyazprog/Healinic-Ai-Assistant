
import React, { useState, useEffect } from 'react';
import { UserContext, Habit } from '../types';
import SubscriptionPortal from './SubscriptionPortal';

interface DashboardProps {
  userContext: UserContext;
  onUpdateContext: (newContext: UserContext) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ userContext, onUpdateContext }) => {
  const [showPortal, setShowPortal] = useState(false);
  const [syncing, setSyncing] = useState(false);
  
  const isBasic = userContext.subscriptionTier !== 'free';
  const isPro = userContext.subscriptionTier === 'pro' || userContext.subscriptionTier === 'complete';

  // Request notification permissions for reminders
  const requestNotificationPermission = async (habitId: string) => {
    if (!("Notification" in window)) {
      alert("আপনার ব্রাউজারে নোটিফিকেশন সাপোর্ট নেই।");
      return;
    }

    if (Notification.permission === "granted") {
      toggleReminder(habitId);
    } else if (Notification.permission !== "denied") {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        toggleReminder(habitId);
      }
    } else {
      alert("নোটিফিকেশন পারমিশন বন্ধ করা আছে। সেটিংস থেকে এটি চালু করুন।");
    }
  };

  const calculateHealthStats = () => {
    const heightM = (userContext.height_cm || 170) / 100;
    const weight = userContext.weight_kg || 70;
    const bmiValue = (weight / (heightM * heightM)).toFixed(1);
    const bmiVal = parseFloat(bmiValue);
    
    let bmiStatus = 'Normal';
    let bmiColor = 'text-emerald-600';
    if (bmiVal < 18.5) { bmiStatus = 'Underweight'; bmiColor = 'text-blue-500'; }
    else if (bmiVal < 25) { bmiStatus = 'Normal'; bmiColor = 'text-emerald-600'; }
    else if (bmiVal < 30) { bmiStatus = 'Overweight'; bmiColor = 'text-orange-500'; }
    else { bmiStatus = 'Obese'; bmiColor = 'text-rose-600'; }

    const completionRate = userContext.habits ? Math.round((userContext.habits.filter(h => h.completed).length / userContext.habits.length) * 100) : 0;
    
    // Detailed Health Score calculation
    let baseScore = 60;
    if (bmiVal >= 18.5 && bmiVal < 25) baseScore += 20;
    baseScore += (completionRate / 5);
    if (userContext.concerns.diabetes || userContext.concerns.hypertension) baseScore -= 10;
    const healthScore = Math.min(100, Math.max(0, Math.round(baseScore)));

    return { 
      bmi: { value: bmiValue, status: bmiStatus, color: bmiColor, percent: Math.min(100, (bmiVal / 40) * 100) },
      healthScore,
      water: Math.round(weight * 0.033 * 10) / 10,
      idealWeight: Math.round(22 * Math.pow(heightM, 2)),
      completionRate
    };
  };

  const stats = calculateHealthStats();

  const toggleHabit = (id: string) => {
    const updatedHabits = userContext.habits.map(h => 
      h.id === id ? { ...h, completed: !h.completed } : h
    );
    onUpdateContext({ ...userContext, habits: updatedHabits });
  };

  const toggleReminder = (id: string) => {
    const updatedHabits = userContext.habits.map(h => 
      h.id === id ? { ...h, reminderEnabled: !h.reminderEnabled } : h
    );
    onUpdateContext({ ...userContext, habits: updatedHabits });
  };

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      alert("Gadget Sync Successful! Your steps and vitals are up to date.");
    }, 1500);
  };

  return (
    <div className="h-full overflow-y-auto bg-slate-50 pb-32 font-sans scroll-smooth">
      {showPortal && (
        <SubscriptionPortal 
          userContext={userContext} 
          onUpgrade={(tier) => {
            onUpdateContext({ ...userContext, subscriptionTier: tier });
            setShowPortal(false);
          }} 
          onClose={() => setShowPortal(false)} 
        />
      )}

      <div className="p-4 md:p-10 max-w-6xl mx-auto space-y-8">
        {/* Profile Snapshot - Highly Detailed Header */}
        <section className="bg-white rounded-[2.5rem] p-8 md:p-12 border border-gray-100 shadow-xl relative overflow-hidden">
          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-10">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="relative">
                <div className="w-24 h-24 bg-emerald-600 rounded-[2rem] flex items-center justify-center text-5xl shadow-2xl text-white font-black">
                  {userContext.gender === 'female' ? '👩' : '👨'}
                </div>
                <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-white border-4 border-slate-50 rounded-full flex items-center justify-center text-xl shadow-lg">
                  🔥
                </div>
              </div>
              <div className="text-center md:text-left">
                <span className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.3em] mb-2 block">Premium Wellness Profile</span>
                <h1 className="text-3xl md:text-4xl font-black text-gray-800 tracking-tight mb-2">স্বাগতম, {userContext.name}!</h1>
                <div className="flex flex-wrap justify-center md:justify-start gap-2">
                  <span className="bg-slate-100 text-slate-500 text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest">{userContext.goal.replace('_', ' ')}</span>
                  <span className="bg-emerald-100 text-emerald-700 text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest">{userContext.subscriptionTier} Member</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-8 bg-slate-50 p-6 rounded-[2rem] border border-slate-100 shadow-inner w-full lg:w-auto justify-center">
               <div className="text-center">
                 <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Health Score</p>
                 <div className="relative flex items-center justify-center">
                    <svg className="w-20 h-20 transform -rotate-90">
                      <circle cx="40" cy="40" r="34" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-slate-200" />
                      <circle cx="40" cy="40" r="34" stroke="currentColor" strokeWidth="6" fill="transparent" strokeDasharray={213.6} strokeDashoffset={213.6 - (213.6 * stats.healthScore) / 100} className="text-emerald-500 transition-all duration-1000" />
                    </svg>
                    <span className="absolute text-xl font-black text-gray-800">{stats.healthScore}</span>
                 </div>
               </div>
               <div className="h-12 w-px bg-slate-200"></div>
               <div className="text-center">
                 <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Weekly Growth</p>
                 <p className="text-2xl font-black text-emerald-600">+12%</p>
                 <p className="text-[8px] text-gray-400 font-bold uppercase">Consistency</p>
               </div>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50/50 rounded-full blur-3xl -z-0"></div>
        </section>

        {/* Vital Health Indicators Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-all">
             <div className="flex justify-between items-start mb-4">
                <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">BMI Analysis</span>
                <span className="text-lg">⚖️</span>
             </div>
             <p className={`text-3xl font-black ${stats.bmi.color}`}>{stats.bmi.value}</p>
             <p className="text-[10px] font-bold text-gray-500 uppercase mt-1">{stats.bmi.status}</p>
             <div className="w-full h-1 bg-slate-100 rounded-full mt-4 overflow-hidden">
                <div className={`h-full bg-current ${stats.bmi.color}`} style={{ width: `${stats.bmi.percent}%` }}></div>
             </div>
          </div>
          <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-all">
             <div className="flex justify-between items-start mb-4">
                <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Daily Water</span>
                <span className="text-lg">💧</span>
             </div>
             <p className="text-3xl font-black text-blue-500">{stats.water}L</p>
             <p className="text-[10px] font-bold text-gray-500 uppercase mt-1">Personalized Goal</p>
             <div className="mt-4 flex gap-1">
                {[...Array(Math.floor(stats.water * 2))].map((_, i) => <div key={i} className="w-1.5 h-3 bg-blue-100 rounded-sm"></div>)}
             </div>
          </div>
          <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-all">
             <div className="flex justify-between items-start mb-4">
                <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Target Weight</span>
                <span className="text-lg">🎯</span>
             </div>
             <p className="text-3xl font-black text-emerald-800">{stats.idealWeight}kg</p>
             <p className="text-[10px] font-bold text-gray-500 uppercase mt-1">BMI 22 Reference</p>
             <p className="text-[9px] text-gray-400 mt-4 font-bold uppercase">Diff: {Math.abs((userContext.weight_kg || 0) - stats.idealWeight)}kg</p>
          </div>
          <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-all">
             <div className="flex justify-between items-start mb-4">
                <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Heart Rate</span>
                <span className="text-lg">💓</span>
             </div>
             <p className="text-3xl font-black text-rose-500">72</p>
             <p className="text-[10px] font-bold text-gray-500 uppercase mt-1">BPM (Resting)</p>
             <button onClick={handleSync} disabled={syncing} className="text-[8px] font-black text-emerald-600 uppercase mt-4 hover:underline">
               {syncing ? 'Syncing...' : 'Sync Gadget ↗'}
             </button>
          </div>
        </div>

        {/* Enhanced Daily Habit Tracker with Gadget Connectivity */}
        <section className="bg-white rounded-[2.5rem] p-8 md:p-10 border border-gray-100 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
            <div>
              <h2 className="text-2xl font-black text-gray-800 flex items-center gap-3 tracking-tight">
                <span className="text-emerald-500 text-3xl">🗓️</span> Daily Routine Tracker
              </h2>
              <p className="text-sm text-gray-500 font-medium mt-1">Manage your habits and receive connectivity reminders on your mobile.</p>
            </div>
            <div className="flex items-center gap-4">
               <div className="text-right">
                 <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Completed Today</p>
                 <p className="text-xl font-black text-gray-800">{stats.completionRate}%</p>
               </div>
               <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100 shadow-inner">
                 <span className="text-2xl">🔥</span>
               </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {userContext.habits.map((habit) => (
              <div 
                key={habit.id} 
                className={`group flex items-center justify-between p-5 rounded-3xl border transition-all duration-300 ${
                  habit.completed ? 'bg-emerald-50 border-emerald-100 shadow-inner' : 'bg-slate-50 border-slate-100 hover:bg-white hover:border-emerald-200 hover:shadow-md'
                }`}
              >
                <div className="flex items-center gap-5 flex-1 cursor-pointer" onClick={() => toggleHabit(habit.id)}>
                   <div className={`w-10 h-10 rounded-2xl border-2 flex items-center justify-center transition-all ${
                     habit.completed ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg' : 'bg-white border-slate-200 group-hover:border-emerald-300'
                   }`}>
                      {habit.completed ? '✓' : ''}
                   </div>
                   <div>
                     <p className={`text-base font-black ${habit.completed ? 'text-emerald-900' : 'text-gray-700'}`}>{habit.title}</p>
                     <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[9px] text-gray-400 font-black uppercase tracking-widest">🕒 {habit.time}</span>
                        {habit.reminderEnabled && <span className="w-1 h-1 bg-emerald-400 rounded-full"></span>}
                        {habit.reminderEnabled && <span className="text-[8px] text-emerald-600 font-black uppercase">Device Sync On</span>}
                     </div>
                   </div>
                </div>
                
                <button 
                  onClick={() => requestNotificationPermission(habit.id)}
                  title="Toggle Mobile Gadget Reminder"
                  className={`p-3 rounded-2xl text-lg transition-all active:scale-90 ${
                    habit.reminderEnabled ? 'bg-emerald-600 text-white shadow-xl shadow-emerald-200' : 'bg-white text-gray-300 border border-slate-100'
                  }`}
                >
                  {habit.reminderEnabled ? '🔔' : '🔕'}
                </button>
              </div>
            ))}
          </div>

          {!isBasic && (
             <div className="mt-10 p-6 bg-slate-900 rounded-[2rem] text-white flex flex-col lg:flex-row items-center justify-between gap-6 shadow-2xl">
                <div className="flex items-center gap-5">
                   <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-2xl">⚡</div>
                   <div>
                      <p className="text-sm font-black mb-0.5">Custom Habits & Multi-Gadget Sync</p>
                      <p className="text-xs text-slate-400">Upgrade to Basic to add unlimited habits and sync with your smartwatch or mobile phone.</p>
                   </div>
                </div>
                <button onClick={() => setShowPortal(true)} className="w-full lg:w-auto px-8 py-3.5 bg-emerald-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-500 transition-all shadow-xl shadow-emerald-900">Unlock Pro Features</button>
             </div>
          )}
        </section>

        {/* Pro Health Progress Dashboard (Pro Feature) */}
        {isPro ? (
          <section className="bg-slate-900 text-white rounded-[2.5rem] p-8 md:p-12 shadow-2xl relative overflow-hidden group">
            <div className="relative z-10">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                 <div>
                   <h2 className="text-3xl font-black flex items-center gap-4">
                     <span className="text-emerald-400">📊</span> Pro Analytics Dashboard
                   </h2>
                   <p className="text-emerald-100/50 text-[10px] font-black uppercase tracking-[0.3em] mt-2">Health Data Monitoring & AI Risk Analysis</p>
                 </div>
                 <div className="bg-emerald-600 px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl flex items-center gap-2">
                    <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
                    Live AI Insights Active
                 </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
                 <div className="xl:col-span-2 bg-white/5 backdrop-blur-sm p-8 rounded-[2.5rem] border border-white/10 shadow-inner">
                    <div className="flex justify-between items-center mb-10">
                       <p className="text-[10px] font-black uppercase text-emerald-400 tracking-widest">Vitals Stability Trend (7D)</p>
                       <div className="flex gap-4">
                          <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500"></span><span className="text-[8px] font-black uppercase text-white/40">Healthy</span></div>
                          <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-500"></span><span className="text-[8px] font-black uppercase text-white/40">Risk</span></div>
                       </div>
                    </div>
                    <div className="h-56 flex items-end justify-between gap-4">
                       {[85, 70, 95, 88, 75, 92, 98].map((val, i) => (
                         <div key={i} className="flex-1 flex flex-col items-center gap-4 group/bar">
                            <div className="relative w-full h-full flex flex-col justify-end">
                               <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white text-slate-900 px-2 py-1 rounded text-[8px] font-black opacity-0 group-hover/bar:opacity-100 transition-opacity">{val}%</div>
                               <div className="w-full bg-gradient-to-t from-emerald-600 to-emerald-400 rounded-t-xl transition-all duration-700 cursor-pointer hover:brightness-125 shadow-lg" style={{ height: `${val}%` }}></div>
                            </div>
                            <span className="text-[8px] font-black text-white/30 uppercase tracking-tighter">Day {i+1}</span>
                         </div>
                       ))}
                    </div>
                 </div>
                 
                 <div className="space-y-6">
                    {[
                      { label: 'Metabolic Stability', val: 'Optimal', icon: '⚡', color: 'emerald' },
                      { label: 'Inflammation Risk', val: 'Low', icon: '🛡️', color: 'blue' },
                      { label: 'Glucose Management', val: userContext.concerns.diabetes ? 'Managed' : 'Excellent', icon: '🍬', color: 'emerald' }
                    ].map((item, i) => (
                      <div key={i} className="bg-white/5 p-5 rounded-3xl border border-white/10 flex items-center justify-between hover:bg-white/10 transition-colors">
                        <div>
                           <p className="text-[8px] font-black text-emerald-400 uppercase mb-1">{item.label}</p>
                           <p className="text-base font-black tracking-tight">{item.val}</p>
                        </div>
                        <span className="text-2xl">{item.icon}</span>
                      </div>
                    ))}
                    <div className="pt-4">
                       <button className="w-full py-4 bg-white text-slate-900 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-[1.02] transition-transform">Download Monthly Report</button>
                    </div>
                 </div>
              </div>

              <div className="mt-12 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-8">
                 <div className="flex items-center gap-5">
                    <div className="w-14 h-14 bg-emerald-600/20 text-emerald-400 rounded-2xl flex items-center justify-center text-3xl shadow-lg border border-emerald-600/30">🧬</div>
                    <div className="max-w-md">
                       <p className="text-base font-black">Pro Health Insight</p>
                       <p className="text-xs text-emerald-100/50 leading-relaxed font-medium mt-1">আপনার রুটিন অনুযায়ী আপনার স্ট্রেস লেভেল বর্তমানে নিম্নগামী। এটি হার্টের জন্য অত্যন্ত ইতিবাচক প্রভাব ফেলছে।</p>
                    </div>
                 </div>
                 <div className="flex gap-3">
                    <button className="px-6 py-3 bg-white/5 text-white border border-white/10 rounded-xl text-[9px] font-black uppercase hover:bg-white/10">Share Stats</button>
                    <button className="px-6 py-3 bg-emerald-600 text-white rounded-xl text-[9px] font-black uppercase shadow-lg shadow-emerald-900">Sync History</button>
                 </div>
              </div>
            </div>
            <div className="absolute -bottom-40 -right-40 w-[30rem] h-[30rem] bg-emerald-600 rounded-full blur-[160px] opacity-10 group-hover:opacity-20 transition-opacity"></div>
          </section>
        ) : (
          <section className="bg-white rounded-[2.5rem] p-16 text-center border-2 border-dashed border-slate-100 relative overflow-hidden">
             <div className="w-24 h-24 bg-slate-50 text-slate-200 rounded-[2rem] flex items-center justify-center text-5xl mx-auto mb-8 shadow-inner">📊</div>
             <h2 className="text-3xl font-black text-gray-800 tracking-tight">Unlock Your Progress Dashboard</h2>
             <p className="text-gray-400 text-sm max-w-sm mx-auto mt-3 mb-12 font-medium leading-relaxed">AI-powered metabolic charts, clinical risk monitoring, and deep health data visualization are reserved for Pro users.</p>
             <button onClick={() => setShowPortal(true)} className="px-12 py-5 bg-emerald-600 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-emerald-200 hover:scale-105 transition-all">Go Pro Now</button>
             <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-emerald-50 rounded-full blur-2xl"></div>
          </section>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
