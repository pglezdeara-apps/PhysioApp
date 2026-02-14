
import React, { useState } from 'react';
import { generateQuiz } from '../services/geminiService';
import { Quiz, QuizQuestion } from '../types';
import { saveToHistory } from './HistoryManager';

const Quizzes: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [count, setCount] = useState(5);
  const [difficulty, setDifficulty] = useState('Media');
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const startQuiz = async () => {
    if (!topic) return;
    setLoading(true);
    setQuiz(null);
    setAnswers({});
    setSubmitted(false);
    try {
      const data = await generateQuiz(topic, count, difficulty);
      if (!data || !data.preguntas) {
        throw new Error("No se pudo generar el cuestionario.");
      }
      setQuiz(data);
    } catch (e) { 
      console.error(e); 
      alert("Hubo un error al generar el cuestionario. Inténtalo de nuevo.");
    }
    finally { setLoading(false); }
  };

  const handleFinish = () => {
    setSubmitted(true);
    if (quiz) {
      const score = calculateScore();
      saveToHistory({
        type: 'quiz',
        title: `Quiz: ${quiz.titulo}`,
        summary: `Puntuación: ${score} / ${quiz.preguntas.length}. Tema: ${topic}`,
        data: { quiz, answers, score }
      });
    }
  };

  const calculateScore = () => {
    if (!quiz) return 0;
    return (quiz.preguntas || []).reduce((acc, q, i) => acc + (answers[i] === q.respuesta_correcta ? 1 : 0), 0);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-12 animate-in fade-in duration-700">
      <header className="mb-10">
        <h2 className="text-4xl font-black text-slate-800 flex items-center gap-4 tracking-tighter">
          <i className="fa-solid fa-file-pen text-rose-600"></i>
          Cuestionarios Académicos
        </h2>
        <p className="text-slate-500 font-medium mt-2">Pon a prueba tu conocimiento con tests generados a partir de literatura científica.</p>
      </header>

      {!quiz ? (
        <div className="bg-white rounded-[40px] shadow-2xl p-10 border border-slate-100">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-4 ml-2">¿Sobre qué quieres el test?</label>
              <input 
                type="text"
                className="w-full p-5 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-rose-400 outline-none font-bold text-slate-700 transition-colors"
                placeholder="Ejem: Pares Craneales, Neurodinámica..."
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-4 ml-2">Extensión</label>
                <select 
                  className="w-full p-5 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-rose-400 outline-none font-bold text-slate-700"
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                >
                  <option value={5}>5 preguntas</option>
                  <option value={10}>10 preguntas</option>
                  <option value={15}>15 preguntas</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-4 ml-2">Complejidad</label>
                <select 
                  className="w-full p-5 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-rose-400 outline-none font-bold text-slate-700"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                >
                  <option value="Fácil">Fácil</option>
                  <option value="Media">Intermedia</option>
                  <option value="Dura">Avanzada</option>
                  <option value="Experto">Nivel Experto</option>
                </select>
              </div>
            </div>
          </div>
          <button 
            onClick={startQuiz}
            disabled={loading || !topic}
            className="w-full bg-rose-600 hover:bg-rose-700 text-white font-black py-6 rounded-3xl transition-all shadow-xl shadow-rose-100 flex items-center justify-center gap-4 uppercase tracking-widest text-lg disabled:bg-slate-200 disabled:shadow-none"
          >
            {loading ? <i className="fa-solid fa-spinner animate-spin"></i> : <i className="fa-solid fa-vial-circle-check"></i>}
            Generar Cuestionario Académico
          </button>
        </div>
      ) : (
        <div className="space-y-10 animate-in slide-in-from-bottom-8 duration-500">
          <div className="flex justify-between items-center bg-slate-900 p-8 rounded-[32px] text-white shadow-2xl relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="font-black text-2xl tracking-tight">{quiz.titulo}</h3>
              <p className="text-xs text-rose-400 font-bold uppercase tracking-widest mt-1">Evaluación en curso</p>
            </div>
            <button onClick={() => setQuiz(null)} className="relative z-10 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-2xl flex items-center justify-center transition-all"><i className="fa-solid fa-xmark"></i></button>
          </div>

          <div className="space-y-8">
            {(quiz.preguntas || []).map((q, i) => (
              <div key={i} className={`bg-white rounded-[40px] p-10 border-2 transition-all duration-500 ${
                submitted 
                  ? (answers[i] === q.respuesta_correcta ? 'border-emerald-500 shadow-emerald-50' : 'border-rose-500 shadow-rose-50') 
                  : 'border-slate-50 shadow-xl'
              }`}>
                <h4 className="font-black text-xl text-slate-800 mb-8 flex gap-6">
                  <span className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center text-sm flex-shrink-0">{i+1}</span>
                  {q.pregunta}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {(q.opciones || []).map((opt, idx) => (
                    <button 
                      key={idx}
                      disabled={submitted}
                      onClick={() => setAnswers({...answers, [i]: idx})}
                      className={`p-6 rounded-3xl border-2 text-left transition-all font-bold text-sm ${
                        answers[i] === idx 
                          ? 'bg-rose-600 text-white border-rose-700 shadow-xl shadow-rose-100' 
                          : 'bg-slate-50 text-slate-600 border-slate-50 hover:border-rose-200'
                      } ${submitted && idx === q.respuesta_correcta ? 'bg-emerald-500 text-white border-emerald-600 !shadow-emerald-100' : ''} ${
                        submitted && answers[i] === idx && idx !== q.respuesta_correcta ? 'bg-rose-600 text-white' : ''
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {submitted && (
                  <div className="mt-8 p-8 bg-slate-900/5 rounded-3xl border-2 border-dashed border-slate-200 text-sm italic text-slate-700 font-medium">
                    <span className="font-black text-slate-900 uppercase text-[10px] tracking-widest block mb-3 flex items-center gap-2">
                      <i className="fa-solid fa-graduation-cap"></i> Sustento Bibliográfico
                    </span>
                    {q.explicacion}
                  </div>
                )}
              </div>
            ))}
          </div>

          {!submitted ? (
            <button 
              onClick={handleFinish}
              className="w-full bg-slate-900 text-white font-black py-7 rounded-[35px] shadow-2xl uppercase tracking-[0.3em] text-sm hover:bg-black transition-all active:scale-95"
            >
              Corregir y Guardar en Historial
            </button>
          ) : (
            <div className="bg-white p-12 rounded-[50px] shadow-3xl border border-slate-100 text-center animate-in zoom-in-95">
              <div className="w-24 h-24 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center text-3xl mx-auto mb-8">
                <i className="fa-solid fa-trophy"></i>
              </div>
              <h4 className="text-6xl font-black text-slate-800 mb-2 leading-none">{calculateScore()} <span className="text-2xl text-slate-300">/ {(quiz.preguntas || []).length}</span></h4>
              <p className="text-slate-400 font-black mb-10 uppercase tracking-[0.4em] text-xs">Puntuación Académica</p>
              <button 
                onClick={() => setQuiz(null)}
                className="bg-rose-600 hover:bg-rose-700 text-white px-12 py-5 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-rose-100 transition-all active:scale-95"
              >
                Nuevo Desafío
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Quizzes;
