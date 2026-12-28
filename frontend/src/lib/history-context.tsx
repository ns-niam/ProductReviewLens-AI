"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { parsePrediction } from "@/lib/api";
import {
  MAX_HISTORY_RECORDS,
  type PredictionRecord,
  type PredictionResponse,
} from "@/lib/types";

interface HistoryContextValue {
  records: PredictionRecord[];
  ready: boolean;
  storageError: string | null;
  addPredictions: (
    reviews: string[],
    predictions: PredictionResponse[],
  ) => void;
  clearHistory: () => void;
}

const STORAGE_KEY = "productreviewlens.history.v1";
const HistoryContext = createContext<HistoryContextValue | null>(null);

function restoreHistory(): PredictionRecord[] {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return [];
  }

  const value: unknown = JSON.parse(stored);
  if (!Array.isArray(value)) {
    throw new Error("Saved analysis history has an invalid format.");
  }

  const records: PredictionRecord[] = [];

  for (const item of value) {
    if (
      typeof item !== "object" ||
      item === null ||
      !("id" in item) ||
      !("review" in item) ||
      !("createdAt" in item) ||
      !("prediction" in item) ||
      typeof item.id !== "string" ||
      typeof item.review !== "string" ||
      typeof item.createdAt !== "string"
    ) {
      continue;
    }

    try {
      records.push({
        id: item.id,
        review: item.review,
        createdAt: item.createdAt,
        prediction: parsePrediction(item.prediction),
      });
    } catch {
      continue;
    }
  }

  return records.slice(0, MAX_HISTORY_RECORDS);
}

export function HistoryProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<PredictionRecord[]>([]);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    try {
      setRecords(restoreHistory());
    } catch {
      setStorageError("Saved local history could not be read.");
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready) {
      return;
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
      setStorageError(null);
    } catch {
      setStorageError("Analysis history could not be saved in this browser.");
    }
  }, [records, ready]);

  const addPredictions = useCallback(
    (reviews: string[], predictions: PredictionResponse[]) => {
      if (reviews.length !== predictions.length) {
        throw new Error("Review and prediction counts do not match.");
      }

      const now = Date.now();
      const additions = reviews.map((review, index) => ({
        id: crypto.randomUUID(),
        review,
        createdAt: new Date(now + index).toISOString(),
        prediction: predictions[index],
      }));

      setRecords((current) =>
        [...additions, ...current].slice(0, MAX_HISTORY_RECORDS),
      );
    },
    [],
  );

  const clearHistory = useCallback(() => {
    setRecords([]);
  }, []);

  const value = useMemo(
    () => ({
      records,
      ready,
      storageError,
      addPredictions,
      clearHistory,
    }),
    [records, ready, storageError, addPredictions, clearHistory],
  );

  return (
    <HistoryContext.Provider value={value}>
      {children}
    </HistoryContext.Provider>
  );
}

export function useHistory(): HistoryContextValue {
  const value = useContext(HistoryContext);
  if (!value) {
    throw new Error("useHistory must be used within HistoryProvider.");
  }
  return value;
}
