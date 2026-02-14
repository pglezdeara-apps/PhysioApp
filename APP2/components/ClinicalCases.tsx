
import React, { useState, useRef, useEffect } from 'react';
import { simulatePatientInteraction, evaluateDiagnosis } from '../services/geminiService';
import { SimulatorMessage } from '../types';
import { saveToHistory } from './HistoryManager';

const ClinicalCases: React.FC = () => {
  const [history, setHistory] = useState<SimulatorMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentHypothesis, setCurrentHypothesis] = useState('');
  const [hypothesesList, setHypothesesList] = useState<string[]>([]);
  const [finalDiagnosis, setFinalDiagnosis] = useState('');
  const [evaluation, setEvaluation] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [history]);

  const startSession = async () => {
    setLoading(true);
    setHistory([]);
    setEvaluation(null);
    setFinalDiagnosis('');
    setHypothesesList([]);
    try {
      const resp = await simulatePatientInteraction([], "Hola, soy el fisioterapeuta. ¿Qué le ocurre?");
      setHistory([{ role: 'paciente', text: resp }]);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg: SimulatorMessage = { role: 'terapeuta', text: input };
    setHistory(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    try {
      const resp = await simulatePatientInteraction([...history, userMsg], input);
      setHistory(prev => [...prev, { role: 'paciente', text: resp }]);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const addHypothesis = () => {
    if (!currentHypothesis.trim()) return;
    setHypothesesList(prev => [...prev, currentHypothesis.trim()]);
    setCurrentHypothesis('');
  };

  const removeHypothesis = (index: number) => {
    setHypothesesList(prev => prev.filter((_, i) => i !== index));
  };

  const handleEvaluate = async () => {
    if (!finalDiagnosis.trim()) {
      alert("Por favor, introduce tu juicio clínico final antes de confirmar.");
      return;
    }
    setLoading(true);
    try {
      const evalResp = await evaluateDiagnosis(history, hypothesesList, finalDiagnosis);
      setEvaluation(evalResp);
      saveToHistory({
        type: 'simulation',
        title: `Simulación Paciente`,
        summary: `Fisioterapeuta evaluado por el sistema.`,
        data: { history, hypothesesList, evaluation: evalResp }
      });
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-10 flex flex-col h-[calc(100vh-120px)] animate-in fade-in duration-700">
      <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black text-slate-800 tracking-tighter flex items-center gap-4">
            <i className="fa-solid fa-hospital-user text-purple-600"></i>
            Simulador Clínico
          </h2>
          <p className="text-slate-500 font-medium italic">Roleplay realista con perfiles de pacientes heterogéneos.</p>
        </div>
        <button 
          onClick={startSession}
          className="bg-purple-600 hover:bg-purple-700 text-white px-10 py-4 rounded-[20px] font-black shadow-xl shadow-purple-100 transition-all uppercase text-xs tracking-[0.2em] active:scale-95"
        >
          {history.length > 0 ? 'Cambiar Paciente' : 'Abrir Consulta'}
        </button>
      </header>

      <div className="flex-1 flex flex-col md:flex-row gap-8 overflow-hidden">
        {/* Chat Area */}
        <div className="flex-1 bg-white rounded-[48px] shadow-2xl border border-slate-100 flex flex-col overflow-hidden">
          <div className="p-6 bg-slate-50/50 border-b flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Paciente en camilla</span>
            </div>
            <i className="fa-solid fa-user-check text-slate-300"></i>
          </div>
          
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-10 space-y-6 scroll-smooth">
            {history.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-slate-300 text-center p-10 opacity-40">
                <i className="fa-solid fa-stethoscope text-8xl mb-8"></i>
                <p className="text-2xl font-black tracking-tight">Preparando box de consulta...</p>
              </div>
            )}
            {history.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'paciente' ? 'justify-start' : 'justify-end'} animate-in slide-in-from-bottom-2`}>
                <div className={`max-w-[80%] p-6 rounded-[32px] shadow-sm ${
                  m.role === 'paciente' 
                    ? 'bg-white text-slate-800 rounded-tl-none border-2 border-slate-50 shadow-md' 
                    : 'bg-purple-600 text-white rounded-tr-none shadow-xl shadow-purple-100'
                }`}>
                  <p className={`text-[10px] font-black mb-2 uppercase tracking-tighter opacity-50 ${m.role === 'paciente' ? 'text-purple-600' : 'text-white'}`}>
                    {m.role === 'paciente' ? 'Paciente' : 'Tú (Fisio)'}
                  </p>
                  <p className="text-sm leading-relaxed font-bold whitespace-pre-wrap">{m.text}</p>
                </div>
              </div>
            ))}
            {loading && <div className="text-purple-500 text-[10px] font-black animate-pulse flex items-center gap-3 px-6 py-3 bg-purple-50 rounded-full w-fit">
              <i className="fa-solid fa-spinner-third animate-spin"></i> Simulando respuesta...
            </div>}
          </div>

          <div className="p-6 bg-white border-t border-slate-50 flex gap-4">
            <input 
              type="text"
              placeholder="Haz una pregunta clínica al paciente..."
              className="flex-1 p-5 bg-slate-50 border-2 border-slate-100 rounded-3xl outline-none focus:ring-4 focus:ring-purple-50 font-bold text-slate-700 text-lg transition-all"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              disabled={history.length === 0 || loading}
            />
            <button 
              onClick={handleSend}
              disabled={history.length === 0 || loading}
              className="bg-purple-600 text-white w-16 h-16 rounded-[24px] flex items-center justify-center hover:bg-purple-700 transition-all shadow-xl active:scale-90"
            >
              <i className="fa-solid fa-paper-plane text-xl"></i>
            </button>
          </div>
        </div>

        {/* Diagnostic Sidebar */}
        <div className="w-full md:w-[420px] flex flex-col gap-6 overflow-y-auto pr-1">
          {/* Hypotheses Box */}
          <div className="bg-white rounded-[40px] p-8 shadow-xl border border-slate-100">
            <h3 className="font-black text-xs text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-3">
              <i className="fa-solid fa-brain text-purple-600"></i> Árbol de Sospecha
            </h3>
            <div className="space-y-3 mb-6">
              {(hypothesesList || []).map((h, i) => (
                <div key={i} className="flex items-center justify-between bg-slate-50 p-4 rounded-2xl border border-slate-100 group hover:border-purple-200 transition-all">
                  <span className="text-xs font-black text-slate-700 flex items-center gap-3">
                    <span className="w-1.5 h-1.5 bg-purple-400 rounded-full"></span> {h}
                  </span>
                  <button onClick={() => removeHypothesis(i)} className="text-slate-300 hover:text-red-500 transition-all">
                    <i className="fa-solid fa-trash-can"></i>
                  </button>
                </div>
              ))}
              {(hypothesesList || []).length === 0 && (
                <p className="text-slate-300 text-[10px] font-bold italic text-center py-4 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-100">
                  Añade hipótesis según deduzcas.
                </p>
              )}
            </div>
            <div className="flex flex-col gap-3">
              <input 
                type="text"
                className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-xs font-bold outline-none focus:border-purple-300 transition-colors"
                placeholder="Ejem: Radiculopatía L5-S1..."
                value={currentHypothesis}
                onChange={(e) => setCurrentHypothesis(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addHypothesis()}
              />
              <button 
                onClick={addHypothesis}
                className="w-full bg-purple-50 text-purple-700 font-black py-4 rounded-2xl text-[10px] uppercase tracking-widest hover:bg-purple-100 transition-all active:scale-98"
              >
                Registrar Hipótesis
              </button>
            </div>
          </div>

          {/* Diagnosis conclusion box */}
          <div className="bg-slate-900 rounded-[40px] p-10 shadow-2xl">
            <h3 className="font-black text-xs text-purple-400 uppercase tracking-widest mb-6">Juicio Clínico Final</h3>
            <textarea 
              className="w-full h-32 bg-slate-800 border-2 border-slate-700 rounded-3xl p-5 text-sm text-white focus:border-purple-500 outline-none transition-all placeholder:text-slate-600 font-medium mb-6"
              placeholder="¿Cuál es tu diagnóstico y razonamiento final?"
              value={finalDiagnosis}
              onChange={(e) => setFinalDiagnosis(e.target.value)}
            />
            <button 
              onClick={handleEvaluate}
              disabled={!finalDiagnosis || loading || history.length === 0}
              className="w-full bg-purple-600 hover:bg-purple-500 text-white py-5 rounded-[24px] font-black text-xs uppercase tracking-widest transition-all shadow-xl disabled:opacity-20"
            >
              Consultar Mentor
            </button>
          </div>

          {evaluation && (
            <div className="bg-emerald-50 rounded-[40px] p-10 shadow-xl border-l-[12px] border-emerald-500 animate-in slide-in-from-right-10 duration-700">
              <h3 className="font-black text-emerald-800 mb-6 flex items-center gap-3">
                <i className="fa-solid fa-graduation-cap text-xl"></i> Feedback del Mentor
              </h3>
              <div className="text-sm text-emerald-950 leading-relaxed font-bold whitespace-pre-wrap">
                {evaluation.replace(/\*/g, '')}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClinicalCases;
