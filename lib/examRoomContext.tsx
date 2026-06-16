"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface ExamRoomContextValue {
  remainingSeconds: number | null;
  setRemainingSeconds: (seconds: number | null) => void;
}

const ExamRoomContext = createContext<ExamRoomContextValue | null>(null);

export function ExamRoomProvider({ children }: { children: ReactNode }) {
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const value = useMemo(
    () => ({ remainingSeconds, setRemainingSeconds }),
    [remainingSeconds],
  );
  return (
    <ExamRoomContext.Provider value={value}>{children}</ExamRoomContext.Provider>
  );
}

export function useExamRoom() {
  const context = useContext(ExamRoomContext);
  if (!context) {
    throw new Error("useExamRoom must be used within ExamRoomProvider");
  }
  return context;
}

export function useExamRoomOptional() {
  return useContext(ExamRoomContext);
}
