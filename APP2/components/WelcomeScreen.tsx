
import React, { useState, useEffect } from 'react';

const QUOTES = [
  "La fisioterapia no es solo añadir años a la vida, sino vida a los años.",
  "La evidencia es el mapa, pero el paciente es el territorio. – Razonamiento Clínico.",
  "Mueve a tus pacientes hoy para que ellos se muevan solos mañana.",
  "El dolor no siempre significa daño, y el daño no siempre significa dolor. – Educación en Neurociencia.",
  "La mejor postura es la siguiente postura. El movimiento es medicina.",
  "Trata a la persona, no a la patología. El enfoque biopsicosocial es la clave.",
  "La confianza del paciente es el factor pronóstico más potente.",
  "Escucha al paciente, te está dando el diagnóstico."
];

interface WelcomeScreenProps {
  onStart: (name: string) => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart }) => {
  const [name, setName] = useState('');
  const [quote, setQuote] = useState('');

  useEffect(() => {
    setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) onStart(name.trim());
  };

  return (
    <div className="fixed inset-0 bg-[#f0f4f8] z-50 flex items-center justify-center p-6 font-['Inter']">
      <div className="max-w-2xl w-full bg-white rounded-[60px] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.08)] p-12 md:p-20 animate-in zoom-in-95 duration-1000 border border-slate-50 relative overflow-hidden text-center">
        
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-blue-50 rounded-full blur-3xl opacity-40"></div>
        <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-emerald-50 rounded-full blur-3xl opacity-40"></div>

        <div className="relative z-10">
          <div className="w-28 h-28 bg-blue-600 rounded-[35px] flex items-center justify-center text-white mx-auto shadow-3xl shadow-blue-100 mb-10 transition-transform hover:scale-110 active:rotate-12 cursor-pointer">
            <i className="fa-solid fa-notes-medical text-5xl"></i>
          </div>
          
          <h1 className="text-6xl font-black text-slate-800 tracking-tighter mb-4 leading-none">
            PhysioMaster<span className="text-blue-600">Pro</span>
          </h1>
          <p className="text-slate-400 font-black uppercase tracking-[0.4em] text-[10px] mb-12">Plataforma Académica Avanzada</p>

          <div className="bg-slate-50/80 p-8 rounded-[40px] mb-12 border border-slate-100 shadow-inner italic">
            <p className="text-slate-600 font-bold text-lg leading-relaxed">"{quote}"</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-10 max-w-sm mx-auto">
            <div className="text-left">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-4">Identidad del Fisioterapeuta</label>
              <input 
                type="text"
                required
                autoFocus
                className="w-full p-7 bg-white border-4 border-slate-50 rounded-3xl focus:border-blue-400 outline-none font-black text-2xl text-slate-800 transition-all placeholder:text-slate-100 shadow-sm"
                placeholder="¿Cuál es tu nombre?"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <button 
              type="submit"
              className="w-full bg-slate-900 hover:bg-black text-white font-black py-7 rounded-[30px] shadow-3xl transition-all uppercase tracking-[0.3em] text-sm flex items-center justify-center gap-4 group active:scale-95"
            >
              Iniciar Academia
              <i className="fa-solid fa-arrow-right group-hover:translate-x-2 transition-transform"></i>
            </button>
          </form>

          <p className="mt-16 text-[10px] text-slate-300 font-black uppercase tracking-[0.5em] opacity-60">
            V3.3 • Mentoría Clínica con IA
          </p>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
