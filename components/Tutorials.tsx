
import React, { useState } from 'react';
import { UserContext, Tutorial } from '../types';

interface TutorialsProps {
  tutorials: Tutorial[];
  userContext: UserContext;
  onUpdateContext: (context: UserContext) => void;
}

const Tutorials: React.FC<TutorialsProps> = ({ tutorials, userContext, onUpdateContext }) => {
  const [selectedTutorial, setSelectedTutorial] = useState<Tutorial | null>(null);

  return (
    <div className="h-full overflow-y-auto bg-slate-50 pb-24">
      {!selectedTutorial ? (
        <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-10">
          <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-black text-emerald-600 uppercase tracking-[0.3em] mb-2 block">Learning Center</span>
              <h1 className="text-3xl font-black text-gray-800 tracking-tight">লার্নিং ও গাইড সেন্টার</h1>
              <p className="text-gray-500 font-medium">সুস্থ থাকার জন্য বিশেষজ্ঞের পরামর্শ ও নির্দেশিকা।</p>
            </div>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {tutorials.map((tut) => (
              <div 
                key={tut.id} 
                onClick={() => setSelectedTutorial(tut)}
                className="group bg-white rounded-[2rem] border border-gray-100 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer flex flex-col"
              >
                <div className="relative h-56 overflow-hidden">
                  <img src={tut.thumbnail} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  <div className="absolute top-5 left-5 px-4 py-1.5 bg-white/95 backdrop-blur shadow-xl rounded-full text-[9px] font-black text-emerald-600 uppercase tracking-widest">
                    {tut.category.replace('_', ' ')}
                  </div>
                </div>
                <div className="p-7 flex-1 flex flex-col">
                  <h3 className="text-xl font-black text-gray-800 mb-3 group-hover:text-emerald-600 transition-colors leading-tight">
                    {tut.title}
                  </h3>
                  <div className="flex justify-between items-center mt-auto pt-4 border-t border-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    <span className="flex items-center gap-1.5">⏱️ {tut.duration}</span>
                    <span className="text-emerald-600">{tut.difficulty}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="max-w-4xl mx-auto p-6 md:p-10">
          <button onClick={() => setSelectedTutorial(null)} className="mb-8 flex items-center gap-2 group">
            <div className="w-10 h-10 bg-white border border-gray-100 rounded-xl flex items-center justify-center text-gray-400 group-hover:text-emerald-600 transition-all shadow-sm">←</div>
            <span className="text-sm font-black text-gray-400 uppercase tracking-widest group-hover:text-emerald-600 transition-colors">ফিরে যান (Back)</span>
          </button>

          <article className="bg-white rounded-[2.5rem] overflow-hidden shadow-2xl border border-gray-50">
            <div className="relative h-[25rem]">
              <img src={selectedTutorial.thumbnail} className="w-full h-full object-cover" />
              <div className="absolute bottom-10 left-10 right-10">
                <span className="px-5 py-2 bg-emerald-600 text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg">{selectedTutorial.category}</span>
                <h1 className="text-4xl md:text-5xl font-black text-gray-900 mt-4 leading-tight">{selectedTutorial.title}</h1>
              </div>
            </div>

            <div className="px-8 md:px-16 py-12">
              <div className="prose prose-emerald prose-lg max-w-none prose-headings:font-black prose-p:text-gray-600">
                {selectedTutorial.content.split('\n').map((line, i) => {
                  if (line.startsWith('# ')) return <h1 key={i} className="text-4xl font-black mb-8">{line.replace('# ', '')}</h1>;
                  if (line.startsWith('## ')) return <h2 key={i} className="text-2xl font-black mt-10 mb-6 text-emerald-800">{line.replace('## ', '')}</h2>;
                  if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="mb-3 ml-6 list-disc">{line.substring(2)}</li>;
                  if (line.trim() === '') return <br key={i} />;
                  return <p key={i} className="mb-6">{line}</p>;
                })}
              </div>

              <div className="mt-16 pt-10 border-t border-gray-100 flex justify-end">
                 <button 
                  onClick={() => {
                    const currentCompleted = userContext.completedTutorials || [];
                    onUpdateContext({ ...userContext, completedTutorials: [...currentCompleted, selectedTutorial.id] });
                    setSelectedTutorial(null);
                  }}
                  className="px-12 py-5 bg-emerald-600 text-white font-black rounded-2xl shadow-xl uppercase tracking-widest text-xs"
                >
                  Confirm & Finish
                </button>
              </div>
            </div>
          </article>
        </div>
      )}
    </div>
  );
};

export default Tutorials;
