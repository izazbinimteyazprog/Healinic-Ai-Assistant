
import React, { useState } from 'react';
import { UserContext, ExpertProfile, Tutorial, Product } from '../types';
import { generateAITutorial } from '../geminiService';
import { fetchWooCommerceProducts } from '../woocommerceService';

interface AdminPanelProps {
  userContext: UserContext;
  onLogout: () => void;
  sharedData: {
    tutorials: Tutorial[];
    setTutorials: React.Dispatch<React.SetStateAction<Tutorial[]>>;
    experts: ExpertProfile[];
    setExperts: React.Dispatch<React.SetStateAction<ExpertProfile[]>>;
    products: Product[];
    setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  };
}

type AdminTab = 'stats' | 'experts' | 'tutorials' | 'store';

const AdminPanel: React.FC<AdminPanelProps> = ({ userContext, onLogout, sharedData }) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('stats');
  const { tutorials, setTutorials, experts, setExperts, products, setProducts } = sharedData;

  // Mock users data
  const [allUsers] = useState<UserContext[]>([
    { id: 'u1', name: 'Rahat Islam', email: 'rahat@mail.com', role: 'user', isRegistered: true, age: 28, gender: 'male', height_cm: 175, weight_kg: 82, subscriptionTier: 'pro', goal: 'weight_loss', food_preference: 'non_veg', lifestyle: 'sedentary', concerns: { diabetes: false, hypertension: true, heart_issues: false, gastric_issues: true }, symptoms: [], purchasedItems: [], completedTutorials: ['t1'], habits: [], previous_interactions_summary: '' },
    { id: 'u2', name: 'Sumaiya Akter', email: 'sumaiya@mail.com', role: 'user', isRegistered: true, age: 34, gender: 'female', height_cm: 158, weight_kg: 65, subscriptionTier: 'basic', goal: 'general_wellness', food_preference: 'veg', lifestyle: 'moderate', concerns: { diabetes: true, hypertension: false, heart_issues: false, gastric_issues: false }, symptoms: [], purchasedItems: [], completedTutorials: [], habits: [], previous_interactions_summary: '' },
  ]);

  return (
    <div className="flex h-screen bg-slate-50 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col p-6 shrink-0">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center font-black">H</div>
          <div>
            <h1 className="font-black text-sm tracking-tight">HEALINIC ADMIN</h1>
            <p className="text-[8px] text-emerald-400 font-bold uppercase tracking-widest">Control Center</p>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          <AdminNavBtn active={activeTab === 'stats'} onClick={() => setActiveTab('stats')} icon="📊" label="Overview" />
          <AdminNavBtn active={activeTab === 'experts'} onClick={() => setActiveTab('experts')} icon="🏥" label="Expert Recruitment" />
          <AdminNavBtn active={activeTab === 'tutorials'} onClick={() => setActiveTab('tutorials')} icon="🎓" label="CMS (Tutorials)" />
          <AdminNavBtn active={activeTab === 'store'} onClick={() => setActiveTab('store')} icon="🛒" label="Marketplace" />
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-800">
          <p className="text-[10px] text-slate-500 font-bold mb-4">LOGGED IN AS</p>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 bg-slate-700 rounded-full"></div>
            <div className="overflow-hidden">
              <p className="text-[10px] font-bold truncate">{userContext.name}</p>
              <p className="text-[8px] text-slate-500 truncate">{userContext.email}</p>
            </div>
          </div>
          <button onClick={onLogout} className="w-full py-3 bg-rose-600/10 text-rose-500 text-[10px] font-black uppercase rounded-xl hover:bg-rose-600 hover:text-white transition-all">Log Out</button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-10">
        {activeTab === 'stats' && <AdminOverview allUsers={allUsers} />}
        {activeTab === 'experts' && (
          <AdminExpertManager 
            experts={experts} 
            onAdd={(exp) => setExperts(prev => [exp, ...prev])}
            onUpdate={(id, updates) => setExperts(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e))}
          />
        )}
        {activeTab === 'tutorials' && (
          <AdminTutorialManager 
            tutorials={tutorials} 
            onAdd={(t) => setTutorials(prev => [t, ...prev])}
            onUpdate={(id, updates) => setTutorials(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t))}
            onDelete={(id) => setTutorials(prev => prev.filter(t => t.id !== id))}
          />
        )}
        {activeTab === 'store' && (
          <AdminStoreManager 
            products={products} 
            onAdd={(p) => setProducts(prev => [p, ...prev])}
            setProducts={setProducts} 
          />
        )}
      </main>
    </div>
  );
};

// --- SUB-COMPONENTS ---

const AdminOverview = ({ allUsers }: { allUsers: UserContext[] }) => (
  <div className="space-y-8 animate-in fade-in duration-500">
    <header>
      <h2 className="text-3xl font-black text-slate-900 tracking-tight">Platform Overview</h2>
      <p className="text-slate-500 font-medium">Real-time database analytics and user monitoring.</p>
    </header>
    
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      <StatCard label="Total Users" value={allUsers.length.toString()} growth="+12%" />
      <StatCard label="Pro Members" value={allUsers.filter(u => u.subscriptionTier === 'pro').length.toString()} growth="+2" />
      <StatCard label="Diabetes Cases" value={allUsers.filter(u => u.concerns.diabetes).length.toString()} growth="Synced" />
      <StatCard label="Platform Health" value="99.9%" growth="Online" />
    </div>

    <section className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm">
      <h3 className="text-xl font-black text-slate-800 mb-6">Individual User Data</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <th className="px-6 py-4">User Name</th>
              <th className="px-6 py-4">Email</th>
              <th className="px-6 py-4">Tier</th>
              <th className="px-6 py-4">Concerns</th>
              <th className="px-6 py-4">Lifestyle</th>
              <th className="px-6 py-4">Weight/Height</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 text-xs">
            {allUsers.map(user => (
              <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-bold text-slate-800">{user.name}</td>
                <td className="px-6 py-4 text-slate-500">{user.email}</td>
                <td className="px-6 py-4 uppercase font-black text-emerald-600">{user.subscriptionTier}</td>
                <td className="px-6 py-4">
                  <div className="flex gap-1">
                    {Object.entries(user.concerns).map(([key, val]) => val && (
                      <span key={key} className="px-2 py-0.5 bg-slate-100 rounded text-[8px] uppercase">{key}</span>
                    ))}
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-500 capitalize">{user.lifestyle}</td>
                <td className="px-6 py-4 text-slate-500">{user.weight_kg}kg / {user.height_cm}cm</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  </div>
);

const AdminExpertManager = ({ experts, onAdd, onUpdate }: { experts: ExpertProfile[], onAdd: (exp: ExpertProfile) => void, onUpdate: (id: string, updates: Partial<ExpertProfile>) => void }) => {
  const [showForm, setShowForm] = useState(false);
  const [newExp, setNewExp] = useState<Partial<ExpertProfile>>({
    name: '', specialty: '', experienceYears: 0, location: '', mobile: '', email: '', status: 'active'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({ ...newExp as ExpertProfile, id: 'exp_' + Date.now().toString(), status: 'active' });
    setShowForm(false);
    setNewExp({ name: '', specialty: '', experienceYears: 0, location: '', mobile: '', email: '', status: 'active' });
  };

  const handleApprove = (id: string) => {
    onUpdate(id, { status: 'active' });
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Expert Recruitment</h2>
          <p className="text-slate-500 font-medium">Recruit and verify professionals for the User App.</p>
        </div>
        <button 
          onClick={() => setShowForm(true)}
          className="px-6 py-3 bg-emerald-600 text-white font-black text-[10px] uppercase tracking-widest rounded-xl shadow-lg hover:scale-105 transition-all"
        >
          New Recruitment
        </button>
      </header>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <form onSubmit={handleSubmit} className="bg-white p-10 rounded-[2.5rem] shadow-2xl max-w-lg w-full space-y-4">
            <h3 className="text-xl font-black text-slate-900 mb-6">Expert Recruitment Form</h3>
            <div className="grid grid-cols-2 gap-4">
              <input type="text" placeholder="Full Name" required className="admin-input" value={newExp.name} onChange={e => setNewExp({...newExp, name: e.target.value})} />
              <input type="text" placeholder="Specialty" required className="admin-input" value={newExp.specialty} onChange={e => setNewExp({...newExp, specialty: e.target.value})} />
              <input type="number" placeholder="Exp Years" required className="admin-input" value={newExp.experienceYears || ''} onChange={e => setNewExp({...newExp, experienceYears: Number(e.target.value)})} />
              <input type="text" placeholder="Location" required className="admin-input" value={newExp.location} onChange={e => setNewExp({...newExp, location: e.target.value})} />
              <input type="tel" placeholder="Mobile Number" required className="admin-input" value={newExp.mobile} onChange={e => setNewExp({...newExp, mobile: e.target.value})} />
              <input type="email" placeholder="Email Address" required className="admin-input" value={newExp.email} onChange={e => setNewExp({...newExp, email: e.target.value})} />
            </div>
            <div className="flex gap-4 pt-6">
              <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-3 bg-slate-100 text-slate-500 font-bold rounded-xl uppercase tracking-widest text-[10px]">Cancel</button>
              <button type="submit" className="flex-1 py-3 bg-emerald-600 text-white font-black rounded-xl uppercase tracking-widest text-[10px] shadow-lg">Submit & Activate</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-[2rem] border border-slate-100 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <th className="px-8 py-5">Expert Name</th>
              <th className="px-8 py-5">Specialty</th>
              <th className="px-8 py-5">Status</th>
              <th className="px-8 py-5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 text-sm">
            {experts.map(e => (
              <tr key={e.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-8 py-5">
                  <p className="font-bold text-slate-800">{e.name}</p>
                  <p className="text-[10px] text-slate-400">{e.experienceYears} Years Exp</p>
                </td>
                <td className="px-8 py-5 text-slate-500">{e.specialty}</td>
                <td className="px-8 py-5">
                  <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${e.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                    {e.status}
                  </span>
                </td>
                <td className="px-8 py-5">
                  {e.status === 'pending' && (
                    <button 
                      onClick={() => handleApprove(e.id)}
                      className="px-3 py-1.5 bg-emerald-600 text-white font-black text-[9px] uppercase tracking-widest rounded-lg shadow-sm"
                    >
                      Accept
                    </button>
                  )}
                  {e.status === 'active' && (
                    <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Live in App</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const AdminTutorialManager = ({ tutorials, onAdd, onUpdate, onDelete }: { tutorials: Tutorial[], onAdd: (t: Tutorial) => void, onUpdate: (id: string, updates: Partial<Tutorial>) => void, onDelete: (id: string) => void }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [topic, setTopic] = useState('');
  const [editingTutorial, setEditingTutorial] = useState<Tutorial | null>(null);

  const handleAICompose = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setIsGenerating(true);
    try {
      const result = await generateAITutorial(topic);
      onAdd({ ...result as Tutorial, id: 'tut_' + Date.now().toString(), status: 'published' });
      setTopic('');
    } catch (err) {
      alert("AI Generation failed.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTutorial) {
      onUpdate(editingTutorial.id, editingTutorial);
      setEditingTutorial(null);
    }
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Learning CMS</h2>
          <p className="text-slate-500 font-medium">All changes here reflect instantly in the User's Learn section.</p>
        </div>
      </header>

      <section className="bg-slate-900 p-10 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden group">
        <div className="relative z-10 max-w-2xl">
          <h3 className="text-2xl font-black mb-2 flex items-center gap-3">
             <span className="text-emerald-400 animate-pulse">●</span> AI Post Creator
          </h3>
          <p className="text-slate-400 text-sm mb-8">Type a problem or health topic below, and AI will compose a tutorial.</p>
          <form onSubmit={handleAICompose} className="flex gap-2 bg-white/10 p-2 rounded-2xl border border-white/20 focus-within:border-emerald-500 transition-all">
             <input 
              type="text" 
              className="flex-1 bg-transparent px-4 py-3 outline-none text-sm font-medium placeholder:text-slate-600"
              placeholder="e.g., Blood sugar control methods..."
              value={topic}
              onChange={e => setTopic(e.target.value)}
              disabled={isGenerating}
             />
             <button type="submit" disabled={isGenerating || !topic} className="px-8 py-3 bg-emerald-600 rounded-xl font-black text-[10px] uppercase tracking-widest disabled:opacity-50">
               {isGenerating ? 'Generating...' : 'Compose AI'}
             </button>
          </form>
        </div>
      </section>

      {editingTutorial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <form onSubmit={handleSaveEdit} className="bg-white p-10 rounded-[2.5rem] shadow-2xl max-w-4xl w-full space-y-4 max-h-[90vh] overflow-y-auto">
             <h3 className="text-2xl font-black text-slate-900 mb-6">Edit Tutorial</h3>
             <input type="text" className="admin-input w-full" value={editingTutorial.title} onChange={e => setEditingTutorial({...editingTutorial, title: e.target.value})} />
             <textarea className="admin-input w-full h-64 font-mono" value={editingTutorial.content} onChange={e => setEditingTutorial({...editingTutorial, content: e.target.value})} />
             <div className="flex gap-4">
                <button type="button" onClick={() => setEditingTutorial(null)} className="flex-1 py-3 bg-slate-100 rounded-xl font-bold uppercase text-[10px]">Cancel</button>
                <button type="submit" className="flex-1 py-3 bg-emerald-600 text-white font-black rounded-xl uppercase text-[10px] shadow-lg">Save Article</button>
             </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tutorials.map(t => (
          <div key={t.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm group hover:shadow-xl transition-all">
             <div className="h-40 bg-slate-100 rounded-2xl mb-4 overflow-hidden relative">
                <img src={t.thumbnail} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all" />
             </div>
             <h4 className="font-black text-slate-800 mb-2 line-clamp-2">{t.title}</h4>
             <div className="flex justify-between items-center text-[9px] font-bold text-slate-400 uppercase tracking-widest pt-4 border-t border-slate-50">
               <span>⏱ {t.duration}</span>
               <div className="flex gap-2">
                 <button onClick={() => setEditingTutorial(t)} className="text-emerald-600 hover:underline">Edit</button>
                 <button onClick={() => onDelete(t.id)} className="text-rose-500 hover:underline">Trash</button>
               </div>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const AdminStoreManager = ({ products, onAdd, setProducts }: { products: Product[], onAdd: (p: Product) => void, setProducts: (p: Product[]) => void }) => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [storeUrl, setStoreUrl] = useState('https://healinic.online/product-category/healthy-food/');
  const [manualProd, setManualProd] = useState<Partial<Product>>({
    name: '', price: '', description: '', short_description: '', images: [{ src: '' }], categories: [{ name: 'Local Bundle' }]
  });

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      const fetched = await fetchWooCommerceProducts({ url: storeUrl });
      setProducts(fetched);
    } catch (err) {
      alert("Sync failed.");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({ ...manualProd as Product, id: 'manual_' + Date.now().toString(), permalink: storeUrl });
    setShowForm(false);
    setManualProd({ name: '', price: '', description: '', short_description: '', images: [{ src: '' }], categories: [{ name: 'Local Bundle' }] });
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Marketplace Admin</h2>
          <p className="text-slate-500 font-medium">Add manual products or sync with WooCommerce.</p>
        </div>
        <div className="flex gap-4">
          <button onClick={() => setShowForm(true)} className="px-6 py-3 bg-white border border-slate-200 text-slate-800 font-black text-[10px] uppercase rounded-xl">Manual Add</button>
          <button onClick={handleSync} disabled={isSyncing} className="px-6 py-3 bg-emerald-600 text-white font-black text-[10px] uppercase tracking-widest rounded-xl shadow-lg">
            {isSyncing ? 'Syncing...' : 'Sync WooCommerce'}
          </button>
        </div>
      </header>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <form onSubmit={handleManualSubmit} className="bg-white p-10 rounded-[2.5rem] shadow-2xl max-w-lg w-full space-y-4">
             <h3 className="text-xl font-black text-slate-900 mb-6">Manual Product Entry</h3>
             <input type="text" placeholder="Product Name" required className="admin-input w-full" value={manualProd.name} onChange={e => setManualProd({...manualProd, name: e.target.value})} />
             <input type="text" placeholder="Price (BDT)" required className="admin-input w-full" value={manualProd.price} onChange={e => setManualProd({...manualProd, price: e.target.value})} />
             <input type="text" placeholder="Image URL" required className="admin-input w-full" value={manualProd.images?.[0]?.src} onChange={e => setManualProd({...manualProd, images: [{ src: e.target.value }]})} />
             <textarea placeholder="Short Description" className="admin-input w-full h-16" value={manualProd.short_description} onChange={e => setManualProd({...manualProd, short_description: e.target.value})}></textarea>
             <div className="flex gap-4">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-3 bg-slate-100 font-bold rounded-xl uppercase text-[10px]">Cancel</button>
                <button type="submit" className="flex-1 py-3 bg-emerald-600 text-white font-black rounded-xl uppercase text-[10px] shadow-lg">Add Product</button>
             </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {products.map(p => (
          <div key={p.id} className="bg-white rounded-3xl border border-slate-100 p-4 shadow-sm group">
             <img src={p.images[0]?.src || 'https://via.placeholder.com/400'} className="w-full h-32 object-cover rounded-2xl mb-4" />
             <h5 className="font-black text-slate-800 text-xs mb-1 line-clamp-1">{p.name}</h5>
             <p className="text-[10px] text-emerald-600 font-black">৳{p.price}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const StatCard = ({ label, value, growth }: { label: string, value: string, growth: string }) => (
  <div className="bg-white p-6 rounded-[2.25rem] border border-slate-100 shadow-sm hover:shadow-md transition-all">
    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
    <p className="text-2xl font-black text-slate-900 tracking-tight">{value}</p>
    <div className={`text-[8px] font-black mt-2 inline-flex items-center px-2 py-0.5 rounded-full ${growth.startsWith('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
       {growth}
    </div>
  </div>
);

const AdminNavBtn = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: string, label: string }) => (
  <button onClick={onClick} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${active ? 'bg-emerald-600 text-white shadow-xl shadow-emerald-900/40 translate-x-1' : 'text-slate-400 hover:bg-slate-800 hover:text-white hover:translate-x-1'}`}>
    <span className="text-base">{icon}</span>
    {label}
  </button>
);

export default AdminPanel;
