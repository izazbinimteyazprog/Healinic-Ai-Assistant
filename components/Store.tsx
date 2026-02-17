
import React, { useState, useMemo } from 'react';
import { Product } from '../types';

interface StoreProps {
  products: Product[];
  isLoading: boolean;
}

const Store: React.FC<StoreProps> = ({ products, isLoading }) => {
  const [filter, setFilter] = useState('All');

  const filteredProducts = useMemo(() => {
    let list = products;
    if (filter === 'Bundles') return list.filter(p => p.isBundle || p.categories.some(c => c.name.toLowerCase().includes('bundle')));
    if (filter === 'All') return list;
    return list.filter(p => p.categories.some(c => c.name === filter));
  }, [products, filter]);

  return (
    <div className="h-full flex flex-col bg-slate-50 font-sans">
      <div className="bg-white border-b border-gray-100 px-6 py-6 shrink-0 flex flex-col md:flex-row md:items-center justify-between gap-6 z-20 shadow-sm">
        <div>
          <h2 className="text-xl font-black text-gray-800 tracking-tight leading-none mb-1">Healinic Wellness Market</h2>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Organic • Pure • Certified</p>
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
          {['All', 'Bundles', 'Nutrition', 'Organic', 'Local Bundle'].map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-5 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                filter === cat 
                ? 'bg-emerald-600 text-white shadow-xl shadow-emerald-100 scale-105' 
                : 'bg-slate-50 text-gray-400 border border-slate-100 hover:bg-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 md:p-10">
        <div className="max-w-7xl mx-auto space-y-12">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-80">
              <div className="w-12 h-12 border-[6px] border-emerald-100 border-t-emerald-600 rounded-full animate-spin mb-6"></div>
              <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.4em]">Syncing Marketplace Data...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
             <div className="bg-white p-16 rounded-[3rem] text-center border border-gray-50 shadow-xl max-w-xl mx-auto">
                <div className="text-6xl mb-8">🏪</div>
                <h3 className="text-2xl font-black text-gray-800 mb-4">No Products Matching Filter</h3>
                <p className="text-gray-400 text-sm font-medium mb-10 leading-relaxed">Try adjusting your filter or check back later for new arrivals.</p>
             </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {filteredProducts.map(prod => (
                <div key={prod.id} className="group bg-white rounded-[2.5rem] border border-gray-50 overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 flex flex-col">
                  <div className="relative aspect-square overflow-hidden bg-slate-50">
                    <img src={prod.images[0]?.src || 'https://via.placeholder.com/400'} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt={prod.name} />
                  </div>
                  <div className="p-7 flex-1 flex flex-col">
                    <div className="flex items-center gap-1.5 mb-2">
                       <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span>
                       <span className="text-[9px] text-gray-400 font-black uppercase tracking-widest">{prod.categories[0]?.name || 'Healinic Choice'}</span>
                    </div>
                    <h3 className="font-black text-gray-800 text-base mb-2 leading-tight line-clamp-2">{prod.name}</h3>
                    <div className="flex items-center justify-between mt-auto pt-6 border-t border-slate-50">
                      <span className="text-2xl font-black text-gray-900">৳{prod.price}</span>
                      <a href={prod.permalink} target="_blank" className="p-4 bg-emerald-600 text-white rounded-2xl shadow-xl shadow-emerald-100 active:scale-95">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Store;
