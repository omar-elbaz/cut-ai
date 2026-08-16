import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { Agent, AgentRun, Executive, ExecutiveAssistant } from "../types";
import { executives as seedExecutives } from "../data/executives";
import { executiveAssistants as seedEAs } from "../data/eas";
import { agents as seedAgents } from "../data/agents";
import { loadFromStorage, saveToStorage } from "../lib/storage";
import { generateId } from "../lib/id";

const EXECUTIVES_KEY = "cutai.executives";
const RUNS_KEY = "cutai.agentRuns";

interface AppDataContextValue {
  executives: Executive[];
  executiveAssistants: ExecutiveAssistant[];
  agents: Agent[];
  agentRuns: AgentRun[];
  getExecutive: (id: string) => Executive | undefined;
  getAgent: (id: string) => Agent | undefined;
  getEA: (id: string | null) => ExecutiveAssistant | undefined;
  addExecutive: (exec: Omit<Executive, "id">) => Executive;
  updateExecutive: (id: string, updates: Partial<Executive>) => void;
  deleteExecutive: (id: string) => void;
  runAgent: (agentId: string, executiveId: string | null, input: string) => string;
  runsForExecutive: (executiveId: string) => AgentRun[];
  runsForAgent: (agentId: string) => AgentRun[];
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [executives, setExecutives] = useState<Executive[]>(() =>
    loadFromStorage(EXECUTIVES_KEY, seedExecutives),
  );
  const [agentRuns, setAgentRuns] = useState<AgentRun[]>(() => loadFromStorage(RUNS_KEY, [] as AgentRun[]));

  const persistExecutives = useCallback((next: Executive[]) => {
    setExecutives(next);
    saveToStorage(EXECUTIVES_KEY, next);
  }, []);

  const getExecutive = useCallback((id: string) => executives.find((e) => e.id === id), [executives]);
  const getAgent = useCallback((id: string) => seedAgents.find((a) => a.id === id), []);
  const getEA = useCallback(
    (id: string | null) => (id ? seedEAs.find((e) => e.id === id) : undefined),
    [],
  );

  const addExecutive = useCallback(
    (exec: Omit<Executive, "id">) => {
      const newExec: Executive = { ...exec, id: generateId("exec") };
      persistExecutives([...executives, newExec]);
      return newExec;
    },
    [executives, persistExecutives],
  );

  const updateExecutive = useCallback(
    (id: string, updates: Partial<Executive>) => {
      persistExecutives(executives.map((e) => (e.id === id ? { ...e, ...updates } : e)));
    },
    [executives, persistExecutives],
  );

  const deleteExecutive = useCallback(
    (id: string) => {
      persistExecutives(executives.filter((e) => e.id !== id));
    },
    [executives, persistExecutives],
  );

  const runAgent = useCallback(
    (agentId: string, executiveId: string | null, input: string) => {
      const agent = seedAgents.find((a) => a.id === agentId);
      const runId = generateId("run");
      const startedRun: AgentRun = {
        id: runId,
        agentId,
        executiveId,
        input,
        output: [],
        status: "running",
        createdAt: new Date().toISOString(),
        timeSavedMinutes: agent?.avgTimeSavedMinutes ?? 0,
      };
      setAgentRuns((prev) => {
        const next = [startedRun, ...prev];
        saveToStorage(RUNS_KEY, next);
        return next;
      });

      window.setTimeout(() => {
        setAgentRuns((prev) => {
          const next = prev.map((run) =>
            run.id === runId
              ? { ...run, status: "complete" as const, output: agent?.sampleOutput ?? [] }
              : run,
          );
          saveToStorage(RUNS_KEY, next);
          return next;
        });
      }, 1400);

      return runId;
    },
    [],
  );

  const runsForExecutive = useCallback(
    (executiveId: string) => agentRuns.filter((r) => r.executiveId === executiveId),
    [agentRuns],
  );

  const runsForAgent = useCallback(
    (agentId: string) => agentRuns.filter((r) => r.agentId === agentId),
    [agentRuns],
  );

  const value = useMemo<AppDataContextValue>(
    () => ({
      executives,
      executiveAssistants: seedEAs,
      agents: seedAgents,
      agentRuns,
      getExecutive,
      getAgent,
      getEA,
      addExecutive,
      updateExecutive,
      deleteExecutive,
      runAgent,
      runsForExecutive,
      runsForAgent,
    }),
    [
      executives,
      agentRuns,
      getExecutive,
      getAgent,
      getEA,
      addExecutive,
      updateExecutive,
      deleteExecutive,
      runAgent,
      runsForExecutive,
      runsForAgent,
    ],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error("useAppData must be used within AppDataProvider");
  return ctx;
}
