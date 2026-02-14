
import React from 'react';
import { PainType } from '../types';

interface PainBadgeProps {
  type: PainType;
  isActive: boolean;
}

const PainBadge: React.FC<PainBadgeProps> = ({ type, isActive }) => {
  const configs = {
    'Nociceptivo': { 
      color: 'bg-emerald-100 text-emerald-600 border-emerald-100', 
      active: 'bg-emerald-600 text-white border-emerald-700 shadow-xl shadow-emerald-200' 
    },
    'Neuropático': { 
      color: 'bg-rose-100 text-rose-600 border-rose-100', 
      active: 'bg-rose-600 text-white border-rose-700 shadow-xl shadow-rose-200' 
    },
    'Nociplástico': { 
      color: 'bg-indigo-100 text-indigo-600 border-indigo-100', 
      active: 'bg-indigo-600 text-white border-indigo-700 shadow-xl shadow-indigo-200' 
    },
  };

  const style = isActive 
    ? configs[type].active + ' scale-110 translate-y-[-2px]' 
    : configs[type].color + ' opacity-40 grayscale hover:opacity-100 transition-all cursor-default';

  return (
    <div className={`px-8 py-3 rounded-2xl border-2 transition-all duration-500 font-black text-xs uppercase tracking-widest ${style}`}>
      {type}
    </div>
  );
};

export default PainBadge;
