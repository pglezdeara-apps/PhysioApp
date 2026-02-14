
import React, { useState, useEffect } from 'react';
import { getHistory, clearHistory } from './HistoryManager';
import { HistoryEntry } from '../types';

const History: React.FC = () => {
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  const handleClear = () => {
    if (confirm("¿Seguro que quieres borrar todo tu historial de aprendizaje y razonamiento?")) {
      clearHistory();
      setHistory([]);
    }
  };

  const getTypeIcon = (type: string) => {
    switch(type) {
      case 'diagnostic': return 'fa-stethoscope text-blue-500';
      case 'simulation': return 'fa-comments text-purple-500';
      case 'learning': return 'fa-book text-emerald-500';
      case 'quiz': return 'fa-file-pen text-rose-500';
      default: return 'fa-clock text-slate-400';
    }
  };

  const getTypeName = (type: string) => {
    switch(type) {
      case 'diagnostic': return 'Análisis Clínico';
      case 'simulation': return 'Práctica Simulada';
      case 'learning': return 'Contenido Académico';
      case 'quiz': return 'Cuestionario';
      default: return 'Registro';
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-12 animate-in fade-in duration-500">
      <header className="mb-12 flex flex-col md:flex-row justify-between md:items-end gap-6">
        <div>
          <h2 className="text-4xl font-black text-slate-800 tracking-tighter">Mi Registro Académico</h2>
          <p className="text-slate-500 font-medium mt-1">Evolución de tus sesiones y hallazgos guardados.</p>
        </div>
        {(history || []).length > 0 && (
          <button 
            onClick={handleClear}
            className="text-[10px] font-black text-rose-600 uppercase tracking-widest bg-rose-50 hover:bg-rose-100 px-6 py-4 rounded-2xl transition-all active:scale-95"
          >
            Borrar Todo el Historial
          </button>
        )}
      </header>

      {(history || []).length === 0 ? (
        <div className="bg-white rounded-[50px] p-24 text-center border-4 border-dashed border-slate-50 flex flex-col items-center">
          <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center text-slate-200 text-4xl mb-8">
            <i className="fa-solid fa-box-open"></i>
          </div>
          <p className="text-slate-400 font-black uppercase tracking-widest text-xs">Sin registros por el momento.</p>
          <p className="text-slate-300 text-sm mt-2 font-medium">Todo lo que hagas en la app se guardará aquí.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {(history || []).map((entry) => (
            <div key={entry.id} className="bg-white p-8 rounded-[35px] shadow-sm hover:shadow-2xl transition-all border border-slate-50 flex items-center gap-8 group cursor-pointer relative overflow-hidden">
              <div className="absolute left-0 top-0 h-full w-1.5 bg-slate-100 group-hover:bg-blue-500 transition-colors"></div>
              <div className={`w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center text-2xl shadow-inner group-hover:scale-110 transition-transform flex-shrink-0`}>
                <i className={`fa-solid ${getTypeIcon(entry.type)}`}></i>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">{getTypeName(entry.type)}</span>
                    <h4 className="font-black text-slate-800 tracking-tight text-xl leading-none truncate">{entry.title}</h4>
                  </div>
                  <span className="text-[10px] font-black text-slate-400 bg-slate-50 px-3 py-1.5 rounded-full uppercase tracking-widest">
                    {new Date(entry.date).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm text-slate-500 font-bold truncate pr-10">{entry.summary}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-slate-50 text-slate-300 group-hover:bg-blue-600 group-hover:text-white transition-all flex items-center justify-center">
                <i className="fa-solid fa-arrow-right"></i>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;
