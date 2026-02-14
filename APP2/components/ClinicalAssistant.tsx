
import React, { useState } from 'react';
import { analyzeClinicalCase, updateHypothesesWithExploration, proposeTreatment } from '../services/geminiService';
import { AIAnalysisResult, TreatmentPlan, DiagnosisUpdate } from '../types';
import PainBadge from './PainBadge';
import { saveToHistory } from './HistoryManager';

const ClinicalAssistant: React.FC = () => {
  const [patientInfo, setPatientInfo] = useState({ nombre: '', edad: '', ocupacion: '' });
  const [input, setInput] = useState('');
  const [result, setResult] = useState<AIAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [explorationInputs, setExplorationInputs] = useState<Record<string, string>>({});
  const [updateData, setUpdateData] = useState<DiagnosisUpdate | null>(null);
  const [treatment, setTreatment] = useState<TreatmentPlan | null>(null);
  const [treating, setTreating] = useState(false);

  const handleAnalyze = async () => {
    if (!input.trim() || !patientInfo.nombre) {
      alert("Por favor rellena al menos el nombre del paciente y la anamnesis.");
      return;
    }
    setLoading(true);
    setUpdateData(null);
    setTreatment(null);
    try {
      const data = await analyzeClinicalCase(input, patientInfo);
      setResult(data);
    } catch (error) { console.error(error); }
    finally { setLoading(false); }
  };

  const handleSendExploration = async () => {
    if (!result) return;
    setUpdating(true);
    try {
      const explorationData = (result.exploracion_sugerida || [])
        .filter(ex => explorationInputs[ex.nombre])
        .map(ex => ({ nombre: ex.nombre, resultado: explorationInputs[ex.nombre] }));

      if (explorationData.length === 0) {
        alert("Introduce al menos un resultado de exploración clínica.");
        setUpdating(false);
        return;
      }

      const updated = await updateHypothesesWithExploration(input, result.hipotesis || [], explorationData);
      if (updated) {
        setUpdateData(updated);
        setResult({ ...result, hipotesis: updated.hipotesis_actualizadas || [] });
        
        saveToHistory({
          type: 'diagnostic',
          title: `Caso: ${patientInfo.nombre}`,
          summary: `Dolor ${result.analisis_dolor?.tipo || 'N/A'}. Diagnóstico final: ${updated.conclusion_final}`,
          data: { patientInfo, input, result, updated }
        });
      }
    } catch (error) { console.error(error); }
    finally { setUpdating(false); }
  };

  const handleProposeTreatment = async () => {
    if (!updateData) return;
    setTreating(true);
    try {
      const plan = await proposeTreatment(updateData.conclusion_final, input);
      setTreatment(plan);
    } catch (error) { console.error(error); }
    finally { setTreating(false); }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-10 animate-in fade-in duration-700">
      <header className="mb-10">
        <h2 className="text-4xl font-black text-slate-800 flex items-center gap-4 tracking-tighter">
          <i className="fa-solid fa-stethoscope text-blue-500"></i>
          Diagnosticar
        </h2>
        <p className="text-slate-500 font-medium mt-1">Razonamiento clínico avanzado basado en evidencia.</p>
      </header>

      {/* Inputs */}
      <div className="bg-white rounded-[40px] shadow-2xl p-10 border border-slate-100 mb-10 transition-all hover:shadow-blue-50">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div>
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block ml-2">Nombre del Paciente</label>
            <input 
              className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-blue-400 outline-none font-bold text-slate-700 transition-colors"
              placeholder="Juan García"
              value={patientInfo.nombre}
              onChange={e => setPatientInfo({...patientInfo, nombre: e.target.value})}
            />
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block ml-2">Edad</label>
            <input 
              className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-blue-400 outline-none font-bold text-slate-700"
              placeholder="Ejem: 45"
              value={patientInfo.edad}
              onChange={e => setPatientInfo({...patientInfo, edad: e.target.value})}
            />
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block ml-2">Ocupación / Contexto</label>
            <input 
              className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-blue-400 outline-none font-bold text-slate-700"
              placeholder="Ejem: Carpintero / Sedentario"
              value={patientInfo.ocupacion}
              onChange={e => setPatientInfo({...patientInfo, ocupacion: e.target.value})}
            />
          </div>
        </div>
        <textarea
          className="w-full h-40 p-6 bg-slate-50 border-2 border-slate-100 rounded-3xl focus:ring-4 focus:ring-blue-100 focus:border-blue-300 outline-none transition-all resize-none font-medium text-slate-700 mb-6"
          placeholder="Describe la anamnesis, tipo de dolor, comportamiento de los síntomas..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button
          onClick={handleAnalyze}
          disabled={loading || !input}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-5 rounded-3xl transition-all flex items-center justify-center gap-4 shadow-xl active:scale-95 disabled:bg-slate-300"
        >
          {loading ? <i className="fa-solid fa-spinner animate-spin"></i> : <i className="fa-solid fa-brain-circuit"></i>}
          Iniciar Análisis Clínico
        </button>
      </div>

      {result && (
        <div className="space-y-12 animate-in slide-in-from-bottom-8 duration-500">
          {/* Pain Highlight */}
          <div className="bg-white rounded-[40px] shadow-xl p-10 border-t-[12px] border-blue-600">
            <h3 className="text-xs font-black text-slate-300 uppercase tracking-[0.2em] mb-8">Fenotipo Clínico del Dolor</h3>
            <div className="flex flex-wrap gap-5 mb-10">
              <PainBadge type="Nociceptivo" isActive={result.analisis_dolor?.tipo === 'Nociceptivo'} />
              <PainBadge type="Neuropático" isActive={result.analisis_dolor?.tipo === 'Neuropático'} />
              <PainBadge type="Nociplástico" isActive={result.analisis_dolor?.tipo === 'Nociplástico'} />
            </div>
            <div className="p-8 bg-blue-50/30 rounded-[32px] border-l-8 border-blue-500">
              <p className="text-slate-800 font-bold text-xl leading-relaxed italic">
                "{result.analisis_dolor?.justificacion || 'Sin justificación disponible'}"
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Hypotheses */}
            <div className="bg-white rounded-[40px] shadow-xl p-10 border border-slate-100 h-fit">
              <h3 className="font-black text-slate-400 text-xs uppercase tracking-widest mb-8 flex items-center gap-3">
                <i className="fa-solid fa-list-ol text-amber-500"></i> Árbol de Probabilidades
              </h3>
              <div className="space-y-5">
                {(result.hipotesis || []).slice().sort((a,b) => b.probabilidad - a.probabilidad).map((h, i) => (
                  <div key={i} className={`p-6 rounded-[32px] border-2 transition-all ${
                    h.estado === 'confirmada' ? 'bg-emerald-50 border-emerald-300' : 
                    h.estado === 'descartada' ? 'bg-slate-50 border-slate-100 opacity-40 grayscale' :
                    'bg-slate-50/20 border-slate-100'
                  }`}>
                    <div className="flex justify-between items-center mb-2">
                      <span className={`font-black text-lg tracking-tight ${h.estado === 'confirmada' ? 'text-emerald-800' : 'text-slate-800'}`}>{h.nombre}</span>
                      <span className="text-[10px] font-black bg-blue-100 text-blue-700 px-3 py-1 rounded-full">{h.probabilidad}%</span>
                    </div>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed">{h.justificacion}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Red Flags */}
            <div className="bg-rose-50/40 rounded-[40px] p-10 border-2 border-rose-100 h-fit">
              <h3 className="font-black text-rose-800 text-xs uppercase tracking-widest mb-8 flex items-center gap-3">
                <i className="fa-solid fa-shield-virus"></i> Seguridad y Descarte
              </h3>
              <div className="space-y-4">
                {(result.banderas_rojas?.a_descartar || []).map((br, i) => (
                  <div key={i} className="flex items-center gap-4 bg-white p-4 rounded-[20px] border border-rose-100 shadow-sm">
                    <i className="fa-solid fa-circle-check text-rose-400"></i>
                    <span className="text-sm font-bold text-rose-900 leading-tight">{br}</span>
                  </div>
                ))}
                {(result.banderas_rojas?.a_descartar || []).length === 0 && (
                  <p className="text-slate-400 text-xs font-bold italic">No se sugieren banderas rojas específicas para descartar.</p>
                )}
              </div>
            </div>
          </div>

          {/* Tests battery */}
          <div className="bg-slate-900 rounded-[60px] p-12 shadow-3xl overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
            <h3 className="text-3xl font-black text-white mb-10 flex items-center gap-5 relative z-10">
              <div className="w-14 h-14 bg-blue-600 rounded-3xl flex items-center justify-center text-white shadow-xl shadow-blue-500/20">
                <i className="fa-solid fa-microscope"></i>
              </div>
              Batería de Pruebas Sugerida
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12 relative z-10">
              {(result.exploracion_sugerida || []).map((ex, i) => (
                <div key={i} className="bg-slate-800/40 border border-slate-700/50 p-8 rounded-[40px] hover:bg-slate-800 transition-all group">
                  <h4 className="font-black text-blue-400 text-xl mb-6 tracking-tight uppercase group-hover:text-blue-300 transition-colors">{ex.nombre}</h4>
                  
                  <div className="space-y-6 mb-8">
                    <div className="p-5 bg-blue-600/10 rounded-2xl border border-blue-500/10">
                      <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-2">Razón Clínica (¿Por qué?)</p>
                      <p className="text-sm text-blue-50 font-medium leading-relaxed">{ex.por_que}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Procedimiento de Ejecución</p>
                      <p className="text-sm text-slate-300 font-medium leading-snug">{ex.procedimiento}</p>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-slate-700/50">
                    <textarea 
                      className="w-full bg-slate-950 border-2 border-slate-800 rounded-2xl p-4 text-sm text-white focus:border-blue-500 outline-none h-24 placeholder:text-slate-700 font-bold transition-all"
                      placeholder="Registra el hallazgo (ej: Positivo, Dolor 7/10...)"
                      value={explorationInputs[ex.nombre] || ''}
                      onChange={(e) => setExplorationInputs({...explorationInputs, [ex.nombre]: e.target.value})}
                    />
                  </div>
                </div>
              ))}
            </div>

            <button 
              onClick={handleSendExploration}
              disabled={updating}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-6 rounded-3xl shadow-2xl transition-all flex items-center justify-center gap-4 uppercase tracking-widest text-lg relative z-10"
            >
              {updating ? <i className="fa-solid fa-spinner animate-spin"></i> : <i className="fa-solid fa-wand-sparkles"></i>}
              Evaluar resultados y Concluir Caso
            </button>

            {updateData && (
              <div className="mt-16 space-y-10 animate-in zoom-in-95 duration-700 relative z-10">
                <div className="p-12 bg-white rounded-[50px] text-slate-900 shadow-3xl border-b-[15px] border-slate-200 relative overflow-hidden">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.4em] mb-6 text-blue-600">Juicio Clínico Definitivo</h4>
                  <p className="text-5xl font-black leading-none tracking-tighter mb-10 text-slate-900">
                    {updateData.conclusion_final}
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="bg-slate-50 p-8 rounded-[32px] border border-slate-100">
                      <h5 className="text-[10px] font-black uppercase tracking-widest mb-4 flex items-center gap-2 text-slate-400">
                        <i className="fa-solid fa-heart-pulse"></i> Abordaje Biopsicosocial
                      </h5>
                      <p className="text-sm font-bold text-slate-600 leading-relaxed italic">
                        {updateData.comunicacion_biopsicosocial}
                      </p>
                    </div>
                    <div className="flex flex-col justify-center">
                      <button 
                        onClick={handleProposeTreatment}
                        className="bg-slate-900 text-white font-black py-6 rounded-3xl shadow-2xl hover:bg-black transition-all uppercase tracking-widest text-sm flex items-center justify-center gap-3"
                      >
                        {treating ? <i className="fa-solid fa-spinner animate-spin"></i> : <i className="fa-solid fa-prescription-bottle-medical"></i>}
                        Sugerir Tratamiento Basado en Evidencia
                      </button>
                    </div>
                  </div>
                </div>

                {treatment && (
                  <div className="bg-white rounded-[50px] p-12 shadow-2xl border border-slate-100 animate-in slide-in-from-top-10 duration-700">
                    <h4 className="text-2xl font-black text-slate-800 mb-10 flex items-center gap-4">
                      <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center text-white">
                        <i className="fa-solid fa-notes-medical"></i>
                      </div>
                      Plan de Intervención Sesión 1
                    </h4>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                      <div className="space-y-10">
                        <section>
                          <h5 className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-5 ml-2">Ejercicio Terapéutico</h5>
                          <ul className="space-y-4">
                            {(treatment.ejercicio_terapeutico || []).map((ej, i) => (
                              <li key={i} className="flex items-center gap-4 text-slate-700 font-bold text-sm bg-slate-50 p-5 rounded-2xl border border-slate-100">
                                <i className="fa-solid fa-circle-dot text-emerald-400 text-[8px]"></i> {ej}
                              </li>
                            ))}
                          </ul>
                        </section>
                        <section>
                          <h5 className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-5 ml-2">Terapia Manual</h5>
                          <p className="p-6 bg-blue-50/50 text-blue-900 font-bold text-sm rounded-3xl border border-blue-100 leading-relaxed">{treatment.terapia_manual}</p>
                        </section>
                      </div>

                      <div className="space-y-10">
                        <section>
                          <h5 className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-5 ml-2">Educación y Neurociencia</h5>
                          <p className="p-6 bg-amber-50/50 text-amber-900 font-bold text-sm rounded-3xl border border-amber-100 italic leading-relaxed">"{treatment.educacion_neurociencia}"</p>
                        </section>
                        <section>
                          <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-5 ml-2">Sustento Científico</h5>
                          <p className="text-xs text-slate-500 font-medium leading-relaxed bg-slate-50 p-8 rounded-[32px] border border-slate-100">{treatment.justificacion_evidencia}</p>
                        </section>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ClinicalAssistant;
