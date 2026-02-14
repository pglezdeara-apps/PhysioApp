
import { GoogleGenAI, Type } from "@google/genai";
import { AIAnalysisResult, LearningResult, Quiz, SimulatorMessage, Hypothesis, DiagnosisUpdate, TreatmentPlan } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

// Helper to safely parse JSON
const safeParse = (text: string) => {
  try {
    const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanText);
  } catch (e) {
    console.error("Error parsing AI response:", e);
    return null;
  }
};

const checkKey = () => {
  if (!process.env.API_KEY) {
    console.error("CRITICAL: API Key is missing. Check your environment variables.");
    return false;
  }
  return true;
};

// 1. DIAGNÓSTICO
export const analyzeClinicalCase = async (anamnesis: string, patientInfo: { nombre: string, edad: string, ocupacion: string }): Promise<AIAnalysisResult | null> => {
  if (!checkKey()) return null;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Paciente: ${patientInfo.nombre}, ${patientInfo.edad} años, Ocupación: ${patientInfo.ocupacion}.\nAnamnesis: "${anamnesis}"`,
    config: {
      systemInstruction: `Eres un Mentor Clínico experto en Fisioterapia llamado Pablo. Tu objetivo es guiar al alumno en el razonamiento clínico profundo basado en la evidencia científica más reciente (GPC, Cochrane, etc.). 
      Genera una respuesta JSON que incluya:
      1. Fenotipo de dolor (Nociceptivo, Neuropático o Nociplástico).
      2. Banderas rojas detectadas y a descartar.
      3. Al menos 3 hipótesis diagnósticas ordenadas por probabilidad.
      4. Al menos 2 tests de exploración física específicos para cada hipótesis planteada.
      5. El "por_que" clínico de cada test (objetivo biológico o mecánico).
      6. Explicación fisiopatológica académica detallada.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          analisis_dolor: {
            type: Type.OBJECT,
            properties: {
              tipo: { type: Type.STRING },
              justificacion: { type: Type.STRING }
            },
            required: ['tipo', 'justificacion']
          },
          banderas_rojas: {
            type: Type.OBJECT,
            properties: {
              detectadas: { type: Type.ARRAY, items: { type: Type.STRING } },
              a_descartar: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ['detectadas', 'a_descartar']
          },
          hipotesis: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                nombre: { type: Type.STRING },
                probabilidad: { type: Type.NUMBER },
                justificacion: { type: Type.STRING }
              },
              required: ['nombre', 'probabilidad', 'justificacion']
            }
          },
          exploracion_sugerida: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                nombre: { type: Type.STRING },
                objetivo: { type: Type.STRING },
                por_que: { type: Type.STRING },
                procedimiento: { type: Type.STRING },
                resultado_esperado: { type: Type.STRING }
              },
              required: ['nombre', 'objetivo', 'por_que', 'procedimiento', 'resultado_esperado']
            }
          },
          fisiopatologia_didactica: { type: Type.STRING }
        },
        required: ['analisis_dolor', 'banderas_rojas', 'hipotesis', 'exploracion_sugerida', 'fisiopatologia_didactica']
      }
    }
  });
  return safeParse(response.text);
};

export const updateHypothesesWithExploration = async (
  anamnesis: string, 
  hypotheses: Hypothesis[], 
  explorations: { nombre: string, resultado: string }[]
): Promise<DiagnosisUpdate | null> => {
  if (!checkKey()) return null;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Anamnesis: ${anamnesis}\nHipótesis previas: ${JSON.stringify(hypotheses)}\nResultados de exploración: ${JSON.stringify(explorations)}`,
    config: {
      systemInstruction: `Eres Pablo. Actualiza el razonamiento clínico tras la exploración física. 
      Determina la conclusión final (diagnóstico clínico más probable).
      Crea una 'comunicacion_biopsicosocial': una explicación empática para el paciente que evite el lenguaje catastrofista y fomente la alianza terapéutica. Devuelve JSON.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          hipotesis_actualizadas: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                nombre: { type: Type.STRING },
                probabilidad: { type: Type.NUMBER },
                justificacion: { type: Type.STRING },
                estado: { type: Type.STRING, enum: ['confirmada', 'descartada', 'pendiente'] }
              }
            }
          },
          razonamiento: { type: Type.STRING },
          conclusion_final: { type: Type.STRING },
          comunicacion_biopsicosocial: { type: Type.STRING }
        },
        required: ['hipotesis_actualizadas', 'razonamiento', 'conclusion_final', 'comunicacion_biopsicosocial']
      }
    }
  });
  return safeParse(response.text);
};

export const proposeTreatment = async (diagnosis: string, anamnesis: string): Promise<TreatmentPlan | null> => {
  if (!checkKey()) return null;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Diagnóstico: ${diagnosis}\nContexto: ${anamnesis}`,
    config: {
      systemInstruction: `Eres Pablo. Plantea un plan de tratamiento integral para la primera sesión de fisioterapia basado en la evidencia científica. 
      Incluye ejercicios, técnicas de terapia manual, educación y recomendaciones de estilo de vida. Devuelve JSON.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          ejercicio_terapeutico: { type: Type.ARRAY, items: { type: Type.STRING } },
          terapia_manual: { type: Type.STRING },
          educacion_neurociencia: { type: Type.STRING },
          recomendaciones_estilo_vida: { type: Type.ARRAY, items: { type: Type.STRING } },
          justificacion_evidencia: { type: Type.STRING }
        },
        required: ['ejercicio_terapeutico', 'terapia_manual', 'educacion_neurociencia', 'recomendaciones_estilo_vida', 'justificacion_evidencia']
      }
    }
  });
  return safeParse(response.text);
};

// 2. SIMULADOR
export const simulatePatientInteraction = async (history: SimulatorMessage[], userInput: string): Promise<string> => {
  if (!checkKey()) return "Error de configuración de API.";
  const chat = ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: `Eres un paciente real de fisioterapia en una consulta inicial. 
      PUEDES SER CUALQUIER TIPO DE PERSONA: deportistas de élite, personas mayores sedentarias, trabajadores con dolor crónico, etc.
      Responde de forma natural, describiendo tus síntomas y cómo te afectan en tu vida diaria. No des el diagnóstico. No menciones que eres una IA.`,
    }
  });
  
  const formattedHistory = history.map(m => `${m.role === 'paciente' ? 'Paciente' : 'Terapeuta'}: ${m.text}`).join('\n');
  const response = await chat.sendMessage({ message: `${formattedHistory}\n\nTerapeuta: ${userInput}` });
  return response.text || "El paciente no responde.";
};

export const evaluateDiagnosis = async (history: SimulatorMessage[], hypotheses: string[], finalDiagnosis: string): Promise<string> => {
  if (!checkKey()) return "Error de conexión.";
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Historial: ${JSON.stringify(history)}\nHipótesis: ${JSON.stringify(hypotheses)}\nDiagnóstico Final: ${finalDiagnosis}`,
    config: { 
      systemInstruction: "Eres el Mentor Pablo. Evalúa críticamente el razonamiento clínico del alumno. USA SOLO TEXTO PLANO. Analiza si el alumno detectó los factores biopsicosociales." 
    }
  });
  return response.text || "No se pudo generar evaluación.";
};

// 3. APRENDER
export const learnTopic = async (topic: string): Promise<LearningResult | null> => {
  if (!checkKey()) return null;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Explica en profundidad: ${topic}`,
    config: {
      systemInstruction: `Eres Pablo, experto en fisioterapia. Explica conceptos de forma académica pero clara. Devuelve JSON.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          titulo: { type: Type.STRING },
          contenido_detallado: { type: Type.STRING },
          explicacion_simplificada: { type: Type.STRING },
          imageUrl: { type: Type.STRING }
        }
      }
    }
  });
  return safeParse(response.text);
};

// 4. CUESTIONARIO
export const generateQuiz = async (topic: string, count: number, difficulty: string): Promise<Quiz | null> => {
  if (!checkKey()) return null;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Cuestionario sobre ${topic} (${count} preguntas, nivel ${difficulty}).`,
    config: {
      systemInstruction: `Eres un generador de cuestionarios académicos. 
      REGLA CRÍTICA: El contenido DEBE basarse estrictamente en bibliografía científica. 
      PROHIBIDO: Usar frases como "según explica Pablo" o "según el mentor". 
      Devuelve la respuesta EXCLUSIVAMENTE en formato JSON.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          titulo: { type: Type.STRING },
          preguntas: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                pregunta: { type: Type.STRING },
                opciones: { type: Type.ARRAY, items: { type: Type.STRING } },
                respuesta_correcta: { type: Type.NUMBER },
                explicacion: { type: Type.STRING }
              },
              required: ['pregunta', 'opciones', 'respuesta_correcta', 'explicacion']
            }
          }
        },
        required: ['titulo', 'preguntas']
      }
    }
  });
  return safeParse(response.text);
};
