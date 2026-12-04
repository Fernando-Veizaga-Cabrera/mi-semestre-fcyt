import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { PlanSelection } from "@/shared/services/planning";
import type { CareerId, Level } from "@/shared/types/academic";

export type PlanView = "list" | "week";

export type PlanSnapshot = {
  careerId: CareerId | "";
  level: Level | "";
  selection: PlanSelection;
  started: boolean;
};

type PlanState = PlanSnapshot & {
  view: PlanView;
  query: string;
  validationAttempted: boolean;
  conflictGroupId: string | null;
  setCareerId: (careerId: CareerId | "") => void;
  setLevel: (level: Level | "") => void;
  setStarted: (started: boolean) => void;
  setSelection: (subjectId: string, groupId: string | undefined) => void;
  replaceSelection: (selection: PlanSelection) => void;
  clearSelection: () => void;
  restorePlan: (plan: PlanSnapshot) => void;
  setView: (view: PlanView) => void;
  setQuery: (query: string) => void;
  setValidationAttempted: (attempted: boolean) => void;
  setConflictGroupId: (groupId: string | null) => void;
};

export const useSemesterPlan = create<PlanState>()(
  persist(
    (set) => ({
      careerId: "",
      level: "",
      selection: {},
      started: false,
      view: "week",
      query: "",
      validationAttempted: false,
      conflictGroupId: null,
      setCareerId: (careerId) => set({ careerId }),
      setLevel: (level) => set({ level }),
      setStarted: (started) => set({ started }),
      setSelection: (subjectId, groupId) =>
        set((state) => {
          const selection = { ...state.selection };

          if (groupId) {
            selection[subjectId] = groupId;
          } else {
            delete selection[subjectId];
          }

          return { selection };
        }),
      replaceSelection: (selection) => set({ selection: { ...selection } }),
      clearSelection: () => set({ selection: {} }),
      restorePlan: ({ careerId, level, selection, started }) =>
        set({
          careerId,
          level,
          selection: { ...selection },
          started,
        }),
      setView: (view) => set({ view }),
      setQuery: (query) => set({ query }),
      setValidationAttempted: (validationAttempted) =>
        set({ validationAttempted }),
      setConflictGroupId: (conflictGroupId) =>
        set({ conflictGroupId }),
    }),
    {
      name: "mi-semestre-fcyt-plan",
      partialize: (state) => ({
        careerId: state.careerId,
        level: state.level,
        selection: state.selection,
        started: state.started,
        view: state.view,
      }),
    },
  ),
);
