
import React, { useState, useEffect, useCallback } from 'react';
import Auth from './components/Auth';
import ProfileForm from './components/ProfileForm';
import ChatInterface from './components/ChatInterface';
import Dashboard from './components/Dashboard';
import Tutorials from './components/Tutorials';
import Store from './components/Store';
import AdminPanel from './components/AdminPanel';
import { UserContext, Product, Habit, UserRole, Tutorial, ExpertProfile, TUTORIAL_LIBRARY } from './types';
import { fetchWooCommerceProducts } from './woocommerceService';

type AppState = 'auth' | 'profile' | 'main';
type View = 'dashboard' | 'chat' | 'tutorials' | 'store' | 'consult';

const OFFICIAL_STORE_CONFIG = {
  url: 'https://healinic.online/product-category/healthy-food/'
};

const DEFAULT_HABITS: Habit[] = [
  { id: 'h1', title: 'Morning Warm Water', completed: false, reminderEnabled: true, time: '07:00 AM' },
  { id: 'h2', title: 'Healthy Breakfast', completed: false, reminderEnabled: false, time: '09:00 AM' },
  { id: 'h3', title: '30m Brisk Walk', completed: false, reminderEnabled: true, time: '05:00 PM' },
  { id: 'h4', title: 'Check Blood Sugar', completed: false, reminderEnabled: false, time: '10:00 PM' }
];

const App: React.FC = () => {
  const [userContext, setUserContext] = useState<UserContext | null>(null);
  const [appState, setAppState] = useState<AppState>('auth');
  const [currentView, setCurrentView] = useState<View>('dashboard');
  
  // Shared State for Connectivity between Admin and User
  const [products, setProducts] = useState<Product[]>([]);
  const [tutorials, setTutorials] = useState<Tutorial[]>(() => {
    const saved = localStorage.getItem('healinic_tutorials');
    return saved ? JSON.parse(saved) : TUTORIAL_LIBRARY;
  });
  const [experts, setExperts] = useState<ExpertProfile[]>(() => {
    const saved = localStorage.getItem('healinic_experts');
    return saved ? JSON.parse(saved) : [
      { id: 'e1', name: 'Dr. Sarah Ahmed', specialty: 'Diabetes Specialist', status: 'active', credentials: 'MD, Nutrition', experienceYears: 12, email: 'sarah@expert.healinic.online', location: 'Dhaka', mobile: '01711223344' }
    ];
  });
  
  const [isStoreLoading, setIsStoreLoading] = useState(false);

  // Persistence Effects
  useEffect(() => {
    localStorage.setItem('healinic_tutorials', JSON.stringify(tutorials));
  }, [tutorials]);

  useEffect(() => {
    localStorage.setItem('healinic_experts', JSON.stringify(experts));
  }, [experts]);

  useEffect(() => {
    if (products.length > 0) {
      localStorage.setItem('healinic_products', JSON.stringify(products));
    }
  }, [products]);

  const loadProducts = useCallback(async () => {
    setIsStoreLoading(true);
    try {
      const fetchedProducts = await fetchWooCommerceProducts(OFFICIAL_STORE_CONFIG);
      // Merge with locally stored products to ensure manual adds persist
      const savedProds = localStorage.getItem('healinic_products');
      const localProds: Product[] = savedProds ? JSON.parse(savedProds) : [];
      
      // Filter out WooCommerce products from local storage to avoid duplicates
      const manualOnly = localProds.filter(lp => lp.id.startsWith('manual_'));
      setProducts([...manualOnly, ...fetchedProducts]);
    } catch (e) {
      console.error("Store Sync Failed:", e);
      const saved = localStorage.getItem('healinic_products');
      if (saved) setProducts(JSON.parse(saved));
    } finally {
      setIsStoreLoading(false);
    }
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('healinic_user_context_v8');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setUserContext(parsed);
        setAppState('main');
        loadProducts();
      } catch (e) {
        console.error("Context Parse Error", e);
      }
    }
  }, [loadProducts]);

  const handleAuthComplete = (email: string, name: string) => {
    const role: UserRole = email.toLowerCase().endsWith('@healinic.online') ? 'admin' : 'user';
    
    const newContext: UserContext = {
      email,
      name,
      role,
      isRegistered: true,
      age: 30,
      gender: 'male',
      height_cm: 170,
      weight_kg: 70,
      subscriptionTier: 'free',
      goal: 'general_wellness',
      food_preference: 'mixed',
      lifestyle: 'moderate',
      concerns: { diabetes: false, hypertension: false, heart_issues: false, gastric_issues: false },
      symptoms: [],
      purchasedItems: [],
      completedTutorials: [],
      habits: DEFAULT_HABITS,
      previous_interactions_summary: "",
      chatHistory: [],
      nutritionistChatHistory: []
    };
    setUserContext(newContext);
    setAppState(role === 'admin' ? 'main' : 'profile');
    if (role === 'admin') loadProducts();
  };

  const handleSaveProfile = (updates: Partial<UserContext>) => {
    if (!userContext) return;
    const updatedContext: UserContext = { ...userContext, ...updates };
    setUserContext(updatedContext);
    localStorage.setItem('healinic_user_context_v8', JSON.stringify(updatedContext));
    setAppState('main');
  };

  const handleLogout = () => {
    localStorage.removeItem('healinic_user_context_v8');
    setUserContext(null);
    setAppState('auth');
  };

  if (appState === 'auth') return <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4"><Auth onAuthComplete={handleAuthComplete} /></div>;
  if (appState === 'profile' && userContext) return <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4"><ProfileForm initialEmail={userContext.email!} initialName={userContext.name!} onSave={handleSaveProfile} /></div>;

  if (appState === 'main' && userContext) {
    if (userContext.role === 'admin') {
      return (
        <AdminPanel 
          userContext={userContext} 
          onLogout={handleLogout}
          sharedData={{
            tutorials,
            setTutorials,
            experts,
            setExperts,
            products,
            setProducts
          }}
        />
      );
    }

    const isPro = userContext.subscriptionTier === 'pro' || userContext.subscriptionTier === 'complete';
    const activeExperts = experts.filter(e => e.status === 'active');

    return (
      <div className="flex flex-col h-screen bg-white overflow-hidden font-sans">
        <header className="bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center shrink-0 z-30 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-emerald-600 rounded-xl flex items-center justify-center text-white font-black shadow-lg">H</div>
            <span className="font-black text-gray-800 text-lg tracking-tight">Hilinic Pro</span>
          </div>
          <button onClick={handleLogout} className="text-[9px] font-black uppercase text-gray-400 bg-slate-100 px-3 py-2 rounded-lg hover:text-rose-500 transition-colors">Logout</button>
        </header>

        <main className="flex-1 overflow-hidden relative">
          {currentView === 'dashboard' && <Dashboard userContext={userContext} onUpdateContext={handleSaveProfile} />}
          {currentView === 'chat' && <ChatInterface userContext={userContext} onUpdateContext={handleSaveProfile} availableProducts={products} />}
          {currentView === 'tutorials' && <Tutorials tutorials={tutorials} userContext={userContext} onUpdateContext={handleSaveProfile} />}
          {currentView === 'store' && <Store products={products} isLoading={isStoreLoading} />}
          {currentView === 'consult' && (
            <div className="h-full flex flex-col bg-slate-50 overflow-y-auto p-6 md:p-10">
              <div className="max-w-4xl mx-auto w-full space-y-8">
                <header className="text-center mb-10">
                   <h2 className="text-3xl font-black text-gray-800">Expert Consultations</h2>
                   <p className="text-gray-500 font-medium">Connect with verified health professionals recruited by Healinic.</p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {activeExperts.map(expert => (
                    <div key={expert.id} className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-50 group hover:scale-[1.02] transition-all">
                      <div className="flex items-center gap-5 mb-6">
                        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center text-3xl font-black shadow-inner">
                          {expert.name.charAt(0)}
                        </div>
                        <div>
                          <h3 className="text-lg font-black text-gray-800">{expert.name}</h3>
                          <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{expert.specialty}</p>
                        </div>
                      </div>
                      <div className="space-y-2 mb-8">
                         <p className="text-xs text-gray-500 font-medium flex items-center gap-2">🎓 {expert.credentials}</p>
                         <p className="text-xs text-gray-500 font-medium flex items-center gap-2">💼 {expert.experienceYears} Years Experience</p>
                         <p className="text-xs text-gray-500 font-medium flex items-center gap-2">📍 {expert.location}</p>
                      </div>
                      
                      {isPro ? (
                        <button className="w-full py-4 bg-emerald-600 text-white font-black rounded-xl uppercase tracking-widest text-[10px] shadow-lg hover:bg-emerald-700 transition-all">Start Consult</button>
                      ) : (
                        <div className="text-center p-4 bg-slate-50 rounded-xl">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Premium Feature</p>
                          <button onClick={() => setCurrentView('dashboard')} className="mt-2 text-xs font-black text-emerald-600 hover:underline">Upgrade to Pro</button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>

        <nav className="bg-white/95 backdrop-blur-xl border-t border-gray-100 flex justify-around p-3 pb-8 shrink-0 shadow-[0_-10px_20px_-5px_rgba(0,0,0,0.05)] z-30">
          <NavButton active={currentView === 'dashboard'} onClick={() => setCurrentView('dashboard')} icon="🏠" label="Home" />
          <NavButton active={currentView === 'chat'} onClick={() => setCurrentView('chat')} icon="💬" label="Coach" />
          <NavButton active={currentView === 'consult'} onClick={() => setCurrentView('consult')} icon="🏥" label="Expert" />
          <NavButton active={currentView === 'tutorials'} onClick={() => setCurrentView('tutorials')} icon="🎓" label="Learn" />
          <NavButton active={currentView === 'store'} onClick={() => setCurrentView('store')} icon="🛒" label="Store" />
        </nav>
      </div>
    );
  }
  return null;
};

const NavButton = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: string, label: string }) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-1.5 min-w-[65px] transition-all duration-300 ${active ? 'text-emerald-600 scale-110 translate-y-[-4px]' : 'text-gray-400 opacity-60'}`}>
    <span className="text-2xl drop-shadow-sm">{icon}</span>
    <span className="text-[8px] font-black uppercase tracking-widest">{label}</span>
  </button>
);

export default App;
