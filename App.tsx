
import React, { useState, useEffect } from 'react';
import Auth from './components/Auth';
import ProfileForm from './components/ProfileForm';
import ChatInterface from './components/ChatInterface';
import { UserContext, HEALINIC_PRODUCTS } from './types';

type AppState = 'auth' | 'profile' | 'main';

const App: React.FC = () => {
  const [userContext, setUserContext] = useState<UserContext | null>(null);
  const [appState, setAppState] = useState<AppState>('auth');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('healinic_user_context');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setUserContext(parsed);
        setAppState('main');
      } catch (e) {
        console.error("Error parsing saved context", e);
      }
    }
  }, []);

  const handleAuthComplete = (email: string, name: string) => {
    // Stage 1: Registration complete
    setAppState('profile');
    // Pre-fill some context
    setUserContext({
      email,
      name,
      isRegistered: true,
      age: null,
      gender: null,
      height_cm: null,
      weight_kg: null,
      goal: 'general_wellness',
      food_preference: 'mixed',
      lifestyle: 'moderate',
      concerns: { diabetes: false, hypertension: false, heart_issues: false, gastric_issues: false },
      symptoms: [],
      previous_interactions_summary: ""
    });
  };

  const handleSaveProfile = (context: UserContext) => {
    setUserContext(context);
    localStorage.setItem('healinic_user_context', JSON.stringify(context));
    setAppState('main');
  };

  const handleLogout = () => {
    localStorage.removeItem('healinic_user_context');
    setUserContext(null);
    setAppState('auth');
  };

  if (appState === 'auth') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100 flex items-center justify-center p-4 font-sans">
        <Auth onAuthComplete={handleAuthComplete} />
      </div>
    );
  }

  if (appState === 'profile' && userContext) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100 flex items-center justify-center p-4 font-sans">
        <ProfileForm initialEmail={userContext.email!} initialName={userContext.name!} onSave={handleSaveProfile} />
      </div>
    );
  }

  if (appState === 'main' && userContext) {
    return (
      <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
        {/* Sidebar */}
        <aside className={`hidden md:flex flex-col w-80 bg-white border-r border-gray-200 transition-all duration-300 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full w-0 overflow-hidden'}`}>
          <div className="p-6 border-b border-gray-100 bg-emerald-600 text-white flex justify-between items-center">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <span className="p-1 bg-white/20 rounded">🌿</span>
              Healinic Pro
            </h2>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 space-y-8">
            <section>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center font-bold text-lg">
                  {userContext.name?.charAt(0) || 'U'}
                </div>
                <div>
                  <h4 className="font-bold text-gray-800">{userContext.name}</h4>
                  <p className="text-xs text-emerald-600 font-medium capitalize">{userContext.goal.replace('_', ' ')}</p>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Health Vitals</h3>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 bg-gray-50 rounded-xl">
                  <p className="text-[10px] text-gray-500">Weight</p>
                  <p className="font-bold text-gray-800">{userContext.weight_kg}kg</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl">
                  <p className="text-[10px] text-gray-500">Age</p>
                  <p className="font-bold text-gray-800">{userContext.age}</p>
                </div>
              </div>
            </section>

            {/* Concerns Identification Tags */}
            <section>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Active Concerns</h3>
              <div className="flex flex-wrap gap-2">
                {Object.entries(userContext.concerns).map(([key, val]) => val && (
                  <span key={key} className="px-2 py-1 bg-rose-50 text-rose-600 text-[10px] font-bold rounded-lg border border-rose-100 capitalize">
                    {key.replace('_', ' ')}
                  </span>
                ))}
              </div>
            </section>

            <section>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Healinic Solutions</h3>
              <div className="space-y-4">
                {HEALINIC_PRODUCTS.map((prod, idx) => (
                  <div key={idx} className="group p-3 border border-emerald-100 rounded-xl hover:bg-emerald-50 transition-colors cursor-pointer bg-white">
                    <div className="flex gap-3">
                      <img src={prod.image} alt={prod.name} className="w-12 h-12 rounded-lg object-cover" />
                      <div className="flex-1">
                        <h4 className="text-sm font-semibold text-gray-800">{prod.name}</h4>
                        <p className="text-[10px] text-gray-500 line-clamp-2">{prod.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="p-4 border-t border-gray-100 bg-gray-50">
            <button 
              onClick={handleLogout}
              className="w-full py-2 text-sm text-gray-500 hover:text-rose-600 font-medium flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
              Logout Account
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col min-w-0 h-full relative">
          <div className="flex-1 p-4 md:p-6 max-w-5xl mx-auto w-full h-full flex flex-col">
            <ChatInterface 
              userContext={userContext} 
              onUpdateContext={handleSaveProfile} 
            />
          </div>
        </main>
      </div>
    );
  }

  return null;
};

export default App;
