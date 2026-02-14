
export type PainType = 'Nociceptivo' | 'Neuropático' | 'Nociplástico';

export interface Hypothesis {
  nombre: string;
  probabilidad: number; // 0-100
  justificacion: string;
  estado?: 'confirmada' | 'descartada' | 'pendiente';
}

export interface ExplorationTechnique {
  nombre: string;
  objetivo: string;
  por_que: string; // Razón clínica del test
  procedimiento: string;
  resultado_esperado: string;
  resultado_usuario?: string;
}

export interface TreatmentPlan {
  ejercicio_terapeutico: string[];
  terapia_manual: string;
  educacion_neurociencia: string;
  recomendaciones_estilo_vida: string[];
  justificacion_evidencia: string;
}

export interface AIAnalysisResult {
  analisis_dolor: {
    tipo: PainType;
    justificacion: string;
  };
  banderas_rojas: {
    detectadas: string[];
    a_descartar: string[];
  };
  hipotesis: Hypothesis[];
  exploracion_sugerida: ExplorationTechnique[];
  fisiopatologia_didactica: string;
}

export interface DiagnosisUpdate {
  hipotesis_actualizadas: Hypothesis[];
  razonamiento: string;
  conclusion_final: string;
  comunicacion_biopsicosocial: string;
}

export interface SimulatorMessage {
  role: 'paciente' | 'terapeuta';
  text: string;
}

export interface LearningResult {
  titulo: string;
  contenido_detallado: string;
  explicacion_simplificada: string;
  imageUrl: string;
}

export interface QuizQuestion {
  pregunta: string;
  opciones: string[];
  respuesta_correcta: number;
  explicacion: string;
}

export interface Quiz {
  titulo: string;
  preguntas: QuizQuestion[];
}

export interface HistoryEntry {
  id: string;
  type: 'diagnostic' | 'simulation' | 'learning' | 'quiz';
  title: string;
  date: string;
  summary: string;
  data: any;
}
