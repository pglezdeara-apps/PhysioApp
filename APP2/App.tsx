
import React, { useState, useEffect } from 'react';
import ClinicalAssistant from './components/ClinicalAssistant';
import ClinicalCases from './components/ClinicalCases';
import AnatomyExplorer from './components/AnatomyExplorer';
import Quizzes from './components/Quizzes';
import WelcomeScreen from './components/WelcomeScreen';
import History from './components/History';

enum View {
  DASHBOARD = 'dashboard',
  ASSISTANT = 'assistant',
  CASES = 'cases',
  ANATOMY = 'anatomy',
  QUIZZES = 'quizzes',
  HISTORY = 'history'
}

const QUOTES = [
  "La mejor postura es la siguiente postura.",
  "El movimiento es vida, y el movimiento es medicina.",
  "La evidencia es tu guía, la empatía tu herramienta.",
  "Trata personas, no resonancias.",
  "El dolor es una opinión del cerebro sobre el estado de los tejidos.",
  "Fomentar la autonomía del paciente es el éxito real del tratamiento.",
  "Escuchar es el primer paso del razonamiento clínico.",
  "El ejercicio terapéutico es la píldora más potente que podemos recetar."
];

const App: React.FC = () => {
  const [userName, setUserName] = useState<string | null>(localStorage.getItem('physio_user_name'));
  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [quote, setQuote] = useState('');

  useEffect(() => {
    setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
  }, [currentView]);

  const handleStart = (name: string) => {
    setUserName(name);
    localStorage.setItem('physio_user_name', name);
  };

  const NavItem: React.FC<{ view: View; icon: string; label: string }> = ({ view, icon, label }) => (
    <button
      onClick={() => setCurrentView(view)}
      className={`flex items-center gap-5 px-8 py-5 rounded-[24px] transition-all duration-500 ${
        currentView === view 
          ? 'bg-blue-600 text-white shadow-3xl shadow-blue-200 translate-x-3' 
          : 'text-slate-400 hover:bg-slate-50 hover:text-slate-800'
      }`}
    >
      <i className={`fa-solid ${icon} text-xl w-6 text-center`}></i>
      {sidebarOpen && <span className="font-black text-xs tracking-[0.15em] uppercase">{label}</span>}
    </button>
  );

  if (!userName) {
    return <WelcomeScreen onStart={handleStart} />;
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col md:flex-row font-['Inter']">
      {/* Sidebar Navigation */}
      <aside className={`bg-white border-r border-slate-100 flex flex-col gap-10 shadow-2xl transition-all duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] relative z-20 ${sidebarOpen ? 'w-full md:w-[360px] p-10' : 'w-24 p-8 items-center'}`}>
        
        {/* Toggle Button */}
        <button 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute -right-5 top-14 bg-white border border-slate-100 w-10 h-10 rounded-full flex items-center justify-center text-slate-400 hover:text-blue-500 shadow-xl z-30 transition-transform active:scale-90"
        >
          <i className={`fa-solid ${sidebarOpen ? 'fa-chevron-left' : 'fa-bars-staggered'}`}></i>
        </button>

        <div className={`flex items-center gap-5 ${!sidebarOpen && 'justify-center'} cursor-pointer`} onClick={() => setCurrentView(View.DASHBOARD)}>
          <div className="w-14 h-14 bg-blue-600 rounded-[20px] flex items-center justify-center text-white shadow-2xl shadow-blue-100 flex-shrink-0">
            <i className="fa-solid fa-notes-medical text-3xl"></i>
          </div>
          {sidebarOpen && (
            <h1 className="text-3xl font-black text-slate-800 tracking-tighter leading-none animate-in fade-in duration-700">
              PhysioMaster<span className="text-blue-600">Pro</span>
            </h1>
          )}
        </div>

        {sidebarOpen && (
          <div className="px-8 py-8 bg-slate-50/50 rounded-[40px] border border-slate-100 animate-in slide-in-from-left-4 duration-500">
            <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] mb-4">Perfil del Usuario</p>
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center text-blue-600 text-2xl font-black shadow-lg border-2 border-slate-50">
                {userName[0].toUpperCase()}
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-black text-slate-800 tracking-tighter leading-none">{userName}</span>
                <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mt-2 flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                  En sesión
                </span>
              </div>
            </div>
          </div>
        )}

        <nav className="flex flex-col gap-4 flex-1">
          <NavItem view={View.ASSISTANT} icon="fa-stethoscope" label="Diagnosticar" />
          <NavItem view={View.CASES} icon="fa-hospital-user" label="Simulador" />
          <NavItem view={View.ANATOMY} icon="fa-book-open-reader" label="Aprender" />
          <NavItem view={View.QUIZZES} icon="fa-file-pen" label="Cuestionarios" />
          <div className="h-px bg-slate-100 my-6 mx-4"></div>
          <NavItem view={View.HISTORY} icon="fa-clock-rotate-left" label="Historial" />
        </nav>

        {sidebarOpen && (
          <div className="bg-slate-900 rounded-[45px] p-10 text-white shadow-3xl animate-in slide-in-from-bottom-10 duration-700 relative overflow-hidden group">
            <div className="absolute inset-0 bg-blue-600 opacity-0 group-hover:opacity-5 transition-opacity duration-700"></div>
            <p className="text-[10px] font-black text-blue-400 uppercase mb-5 tracking-[0.4em]">Soporte Inteligente</p>
            <div className="flex items-center justify-between mb-6">
              <span className="text-2xl font-black tracking-tighter italic">Pablo</span>
              <span className="text-[10px] font-black bg-white/10 px-4 py-1.5 rounded-full uppercase tracking-widest border border-white/10">v3.3</span>
            </div>
            <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
              <div className="w-full h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-500"></div>
            </div>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto relative scroll-smooth transition-all duration-700 bg-slate-50/30">
        {/* Mobile Header */}
        <div className="sticky top-0 z-30 bg-white/90 backdrop-blur-2xl border-b border-slate-100 px-8 py-6 flex justify-between items-center md:hidden">
          <div className="flex items-center gap-4" onClick={() => setCurrentView(View.DASHBOARD)}>
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-xl">
              <i className="fa-solid fa-notes-medical text-xl"></i>
            </div>
            <h1 className="text-xl font-black text-slate-800 tracking-tighter leading-none">PhysioMaster<span className="text-blue-600">Pro</span></h1>
          </div>
          <button className="text-slate-400 text-3xl" onClick={() => setSidebarOpen(true)}>
            <i className="fa-solid fa-bars-staggered"></i>
          </button>
        </div>

        <div className="pb-24 min-h-full">
          {currentView === View.DASHBOARD && (
            <div className="max-w-5xl mx-auto p-10 md:p-16 animate-in fade-in zoom-in-95 duration-700">
              <header className="text-center mb-16">
                <div className="w-24 h-24 bg-white rounded-[35px] shadow-2xl flex items-center justify-center text-blue-600 mx-auto mb-10 text-4xl border border-slate-50">
                  <i className="fa-solid fa-hands-holding-circle"></i>
                </div>
                <h2 className="text-5xl font-black text-slate-800 tracking-tighter mb-4 leading-none">
                  Hola, <span className="text-blue-600">{userName}</span>
                </h2>
                <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-xs">Bienvenido a tu Academia Clínica Avanzada</p>
              </header>

              <div className="bg-white p-10 rounded-[50px] shadow-xl border border-slate-50 italic mb-16 max-w-2xl mx-auto text-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-2 h-full bg-blue-500"></div>
                <p className="text-2xl text-slate-600 font-bold leading-relaxed">"{quote}"</p>
                <p className="mt-4 text-[10px] font-black text-slate-300 uppercase tracking-widest">— Reflexión del día</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                <button onClick={() => setCurrentView(View.ASSISTANT)} className="group bg-white p-10 rounded-[45px] shadow-lg border border-slate-100 flex flex-col items-center gap-6 hover:shadow-2xl hover:border-blue-100 transition-all text-center active:scale-95">
                  <div className="w-20 h-20 bg-blue-50 rounded-[30px] flex items-center justify-center text-blue-600 text-3xl group-hover:bg-blue-600 group-hover:text-white transition-all">
                    <i className="fa-solid fa-stethoscope"></i>
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight mb-2">Diagnosticar</h3>
                    <p className="text-sm text-slate-400 font-medium">Análisis clínico y fenotipado de dolor</p>
                  </div>
                </button>

                <button onClick={() => setCurrentView(View.CASES)} className="group bg-white p-10 rounded-[45px] shadow-lg border border-slate-100 flex flex-col items-center gap-6 hover:shadow-2xl hover:border-purple-100 transition-all text-center active:scale-95">
                  <div className="w-20 h-20 bg-purple-50 rounded-[30px] flex items-center justify-center text-purple-600 text-3xl group-hover:bg-purple-600 group-hover:text-white transition-all">
                    <i className="fa-solid fa-hospital-user"></i>
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight mb-2">Simulador</h3>
                    <p className="text-sm text-slate-400 font-medium">Entrevista y razonamiento con pacientes reales</p>
                  </div>
                </button>

                <button onClick={() => setCurrentView(View.ANATOMY)} className="group bg-white p-10 rounded-[45px] shadow-lg border border-slate-100 flex flex-col items-center gap-6 hover:shadow-2xl hover:border-emerald-100 transition-all text-center active:scale-95">
                  <div className="w-20 h-20 bg-emerald-50 rounded-[30px] flex items-center justify-center text-emerald-600 text-3xl group-hover:bg-emerald-600 group-hover:text-white transition-all">
                    <i className="fa-solid fa-book-open-reader"></i>
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight mb-2">Aprender</h3>
                    <p className="text-sm text-slate-400 font-medium">Enciclopedia de anatomía y fisiopatología</p>
                  </div>
                </button>

                <button onClick={() => setCurrentView(View.QUIZZES)} className="group bg-white p-10 rounded-[45px] shadow-lg border border-slate-100 flex flex-col items-center gap-6 hover:shadow-2xl hover:border-rose-100 transition-all text-center active:scale-95">
                  <div className="w-20 h-20 bg-rose-50 rounded-[30px] flex items-center justify-center text-rose-600 text-3xl group-hover:bg-rose-600 group-hover:text-white transition-all">
                    <i className="fa-solid fa-file-pen"></i>
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight mb-2">Cuestionarios</h3>
                    <p className="text-sm text-slate-400 font-medium">Tests académicos basados en evidencia</p>
                  </div>
                </button>
              </div>
            </div>
          )}
          {currentView === View.ASSISTANT && <ClinicalAssistant />}
          {currentView === View.CASES && <ClinicalCases />}
          {currentView === View.ANATOMY && <AnatomyExplorer />}
          {currentView === View.QUIZZES && <Quizzes />}
          {currentView === View.HISTORY && <History />}
        </div>
      </main>
    </div>
  );
};

export default App;
