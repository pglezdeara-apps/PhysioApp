
import React, { useState } from 'react';
import { learnTopic } from '../services/geminiService';
import { LearningResult } from '../types';
import { saveToHistory } from './HistoryManager';

const AnatomyExplorer: React.FC = () => {
  const [query, setQuery] = useState('');
  const [info, setInfo] = useState<LearningResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [showSimple, setShowSimple] = useState(false);

  const handleSearch = async () => {
    if (!query) return;
    setLoading(true);
    setShowSimple(false);
    try {
      const data = await learnTopic(query);
      if (data) {
        setInfo(data);
        saveToHistory({
          type: 'learning',
          title: `Aprender: ${data.titulo}`,
          summary: `Concepto clínico: ${data.titulo}`,
          data: data
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-10 animate-in fade-in duration-700">
      <header className="mb-10">
        <h2 className="text-4xl font-black text-slate-800 tracking-tighter flex items-center gap-4">
          <i className="fa-solid fa-book-open-reader text-emerald-500"></i>
          Aprender
        </h2>
        <p className="text-slate-500 font-medium mt-2">Ciencias de la salud, biomecánica y anatomía clínica.</p>
      </header>

      <div className="flex gap-4 mb-12 bg-white p-3 rounded-[32px] shadow-2xl border border-slate-50">
        <input 
          type="text"
          className="flex-1 p-5 bg-transparent outline-none text-xl font-bold text-slate-700 placeholder:text-slate-300"
          placeholder="¿Qué quieres entender hoy? Ejem: Biomecánica del hombro..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        />
        <button 
          onClick={handleSearch}
          className="bg-emerald-500 hover:bg-emerald-600 text-white px-10 py-5 rounded-[24px] font-black flex items-center gap-3 transition-all shadow-xl shadow-emerald-100 active:scale-95"
        >
          <i className="fa-solid fa-dna"></i> Consultar
        </button>
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center py-24 animate-pulse">
          <div className="w-20 h-20 border-4 border-emerald-100 border-t-emerald-500 rounded-full animate-spin mb-8"></div>
          <p className="text-slate-400 font-black tracking-widest uppercase text-sm">Destilando conocimiento clínico...</p>
        </div>
      )}

      {info && !loading && (
        <div className="space-y-10 animate-in slide-in-from-bottom-10 duration-700">
          <div className="bg-white rounded-[48px] shadow-2xl border border-slate-50 overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-5">
              <div className="lg:col-span-2 bg-slate-900 relative min-h-[500px]">
                <img 
                  src={`https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=1000&q=query=${encodeURIComponent(info.imageUrl)}`} 
                  alt={info.titulo}
                  className="w-full h-full object-cover opacity-50"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 p-12 flex flex-col justify-end">
                  <h3 className="text-5xl font-black text-white mb-4 leading-none tracking-tighter uppercase">{info.titulo}</h3>
                  <div className="flex gap-3">
                    <span className="text-[10px] font-black bg-emerald-500 text-white px-4 py-1 rounded-full uppercase tracking-widest">Base Científica</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-3 p-12">
                <div className="flex justify-between items-center mb-10">
                  <h4 className="font-black text-slate-300 uppercase tracking-widest text-xs">Explicación Académica Avanzada</h4>
                  <button 
                    onClick={() => setShowSimple(!showSimple)}
                    className={`flex items-center gap-3 px-6 py-3 rounded-2xl font-black text-[10px] transition-all uppercase tracking-[0.2em] shadow-lg ${
                      showSimple ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }`}
                  >
                    <i className="fa-solid fa-wand-magic-sparkles"></i> Entiéndelo más fácil
                  </button>
                </div>

                {showSimple ? (
                  <div className="bg-amber-50 border-4 border-dashed border-amber-200 p-10 rounded-[32px] animate-in zoom-in-95 duration-500">
                    <h5 className="text-amber-800 font-black mb-6 flex items-center gap-3 uppercase text-sm">
                      <i className="fa-solid fa-lightbulb text-2xl"></i> Concepto Clave Simplificado
                    </h5>
                    <p className="text-amber-950 leading-relaxed font-bold text-2xl tracking-tight">
                      {info.explicacion_simplificada}
                    </p>
                  </div>
                ) : (
                  <div className="prose prose-slate max-w-none">
                    <div className="whitespace-pre-wrap text-slate-700 leading-relaxed text-xl font-medium border-l-[10px] border-emerald-500/20 pl-10 py-4">
                      {info.contenido_detallado}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnatomyExplorer;
