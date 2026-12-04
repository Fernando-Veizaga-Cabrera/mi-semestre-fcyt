import { create } from "zustand";
import { persist } from "zustand/middleware";
import { subjects } from "@/shared/data";
import { levelsFor } from "@/shared/services/academic";
import type {
  SearchFiltersState,
  SearchOrder,
} from "@/shared/services/search";
import type { CareerId, Level } from "@/shared/types/academic";
import type { Turn } from "@/shared/types/schedule";
import { normalizeText } from "@/shared/utils/text";

export const allSearchLevels: Level[] = [
  ...new Set(subjects.map((subject) => subject.level)),
].sort();

export const allSearchTurns: Turn[] = ["Mañana", "Tarde", "Noche"];

type SearchState = SearchFiltersState & {
  order: SearchOrder;
  recent: string[];
  setType: (type: "subject" | "teacher", value: boolean) => void;
  setCareer: (careerId: CareerId | "all") => void;
  toggleLevel: (level: Level) => void;
  toggleTurn: (turn: Turn) => void;
  setLevels: (levels: Level[]) => void;
  setTurns: (turns: Turn[]) => void;
  setOrder: (order: SearchOrder) => void;
  resetFilters: () => void;
  addRecent: (query: string) => void;
};

export const useSearchStore = create<SearchState>()(
  persist(
    (set) => ({
      type: {
        subject: true,
        teacher: true,
      },
      careerId: "all",
      levels: allSearchLevels,
      turns: allSearchTurns,
      order: "name",
      recent: [],
      setType: (type, value) =>
        set((state) => ({
          type: {
            ...state.type,
            [type]: value,
          },
        })),
      setCareer: (careerId) =>
        set({
          careerId,
          levels:
            careerId === "all" ? allSearchLevels : levelsFor(careerId),
        }),
      toggleLevel: (level) =>
        set((state) => ({
          levels: state.levels.includes(level)
            ? state.levels.filter((item) => item !== level)
            : [...state.levels, level].sort(),
        })),
      toggleTurn: (turn) =>
        set((state) => ({
          turns: state.turns.includes(turn)
            ? state.turns.filter((item) => item !== turn)
            : allSearchTurns.filter(
                (item) => item === turn || state.turns.includes(item),
              ),
        })),
      setLevels: (levels) => set({ levels }),
      setTurns: (turns) => set({ turns }),
      setOrder: (order) => set({ order }),
      resetFilters: () =>
        set({
          type: {
            subject: true,
            teacher: true,
          },
          careerId: "all",
          levels: allSearchLevels,
          turns: allSearchTurns,
        }),
      addRecent: (query) =>
        set((state) => {
          const term = query.trim();

          if (!term) {
            return state;
          }

          const recent = [
            term,
            ...state.recent.filter(
              (item) => normalizeText(item) !== normalizeText(term),
            ),
          ].slice(0, 4);

          return { recent };
        }),
    }),
    {
      name: "mi-semestre-fcyt-search",
      partialize: (state) => ({
        recent: state.recent,
      }),
    },
  ),
);
