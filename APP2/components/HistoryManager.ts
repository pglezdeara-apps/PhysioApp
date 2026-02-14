
import { HistoryEntry } from "../types";

const HISTORY_KEY = 'physiomaster_history_v1';

export const saveToHistory = (entry: Omit<HistoryEntry, 'id' | 'date'>) => {
  const history = getHistory();
  const newEntry: HistoryEntry = {
    ...entry,
    id: crypto.randomUUID(),
    date: new Date().toISOString()
  };
  const updatedHistory = [newEntry, ...history].slice(0, 50); // Keep last 50
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
};

export const getHistory = (): HistoryEntry[] => {
  const data = localStorage.getItem(HISTORY_KEY);
  return data ? JSON.parse(data) : [];
};

export const clearHistory = () => {
  localStorage.removeItem(HISTORY_KEY);
};
