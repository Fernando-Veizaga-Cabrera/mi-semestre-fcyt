import { subjects } from "@/shared/data";
import {
  getCareer,
  groupsFor,
  itemsForTeacher,
  teachersForDirectory,
} from "@/shared/services/academic";
import type {
  Career,
  CareerId,
  Level,
} from "@/shared/types/academic";
import type { Turn } from "@/shared/types/schedule";
import { getTurn } from "@/shared/utils/schedule";
import { normalizeText } from "@/shared/utils/text";

export type SearchOrder = "name" | "type";

export type SearchFiltersState = {
  type: {
    subject: boolean;
    teacher: boolean;
  };
  careerId: CareerId | "all";
  levels: Level[];
  turns: Turn[];
};

export type SubjectSearchEntry = {
  type: "subject";
  id: string;
  title: string;
  code: string;
  careerId: CareerId;
  careerName: string;
  level: Level;
  groupCount: number;
  turns: Turn[];
};

export type TeacherSearchEntry = {
  type: "teacher";
  id: string;
  title: string;
  careers: Career[];
  levels: Level[];
  subjectNames: string[];
  turns: Turn[];
};

export type SearchEntry = SubjectSearchEntry | TeacherSearchEntry;

const turnOrder: Turn[] = ["Mañana", "Tarde", "Noche"];

const sortTurns = (turns: Turn[]) =>
  [...turns].sort(
    (a, b) => turnOrder.indexOf(a) - turnOrder.indexOf(b),
  );

const subjectTurns = (subjectId: string) =>
  sortTurns([
    ...new Set(
      groupsFor(subjectId).flatMap((group) =>
        group.sessions.map((session) => getTurn(session.start)),
      ),
    ),
  ]);

const teacherEntry = (teacher: {
  id: string;
  name: string;
}): TeacherSearchEntry => {
  const items = itemsForTeacher(teacher.id);
  const careers = new Map<CareerId, Career>();
  const levels = new Set<Level>();
  const subjectNames = new Map<string, string>();
  const turns = new Set<Turn>();

  for (const item of items) {
    const career = getCareer(item.subject.careerId);

    if (career) {
      careers.set(career.id, career);
    }

    levels.add(item.subject.level);
    subjectNames.set(item.subject.code, item.subject.name);

    for (const session of item.group.sessions) {
      turns.add(getTurn(session.start));
    }
  }

  return {
    type: "teacher",
    id: teacher.id,
    title: teacher.name,
    careers: [...careers.values()],
    levels: [...levels].sort(),
    subjectNames: [...subjectNames.values()],
    turns: sortTurns([...turns]),
  };
};

export const searchIndex: SearchEntry[] = [
  ...subjects.map((subject) => {
    const career = getCareer(subject.careerId);

    return {
      type: "subject" as const,
      id: subject.id,
      title: subject.name,
      code: subject.code,
      careerId: subject.careerId,
      careerName: career?.name ?? "",
      level: subject.level,
      groupCount: groupsFor(subject.id).length,
      turns: subjectTurns(subject.id),
    };
  }),
  ...teachersForDirectory.map(teacherEntry),
].sort((a, b) => a.title.localeCompare(b.title, "es"));

export const isValidQuery = (query: string) =>
  /[a-z0-9]/i.test(normalizeText(query));

export const searchEntries = (query: string) => {
  const term = normalizeText(query.trim());

  if (!term) {
    return [];
  }

  return searchIndex.filter((entry) =>
    normalizeText(
      `${entry.title} ${
        entry.type === "subject" ? entry.code : ""
      }`,
    ).includes(term),
  );
};

export const filterSearchEntries = (
  entries: SearchEntry[],
  filters: SearchFiltersState,
) =>
  entries.filter((entry) => {
    if (!filters.type[entry.type]) {
      return false;
    }

    if (entry.type === "subject") {
      if (
        filters.careerId !== "all" &&
        entry.careerId !== filters.careerId
      ) {
        return false;
      }

      if (!filters.levels.includes(entry.level)) {
        return false;
      }
    } else {
      if (
        filters.careerId !== "all" &&
        !entry.careers.some((career) => career.id === filters.careerId)
      ) {
        return false;
      }

      if (!entry.levels.some((level) => filters.levels.includes(level))) {
        return false;
      }
    }

    return entry.turns.some((turn) => filters.turns.includes(turn));
  });

export const sortSearchEntries = (
  entries: SearchEntry[],
  order: SearchOrder,
) =>
  [...entries].sort((a, b) => {
    if (order === "type" && a.type !== b.type) {
      return a.type === "subject" ? -1 : 1;
    }

    return a.title.localeCompare(b.title, "es");
  });

const levenshtein = (a: string, b: string) => {
  const distances = [...Array(b.length + 1).keys()];

  for (let i = 1; i <= a.length; i += 1) {
    let previous = distances[0];
    distances[0] = i;

    for (let j = 1; j <= b.length; j += 1) {
      const current = distances[j];
      distances[j] = Math.min(
        distances[j] + 1,
        distances[j - 1] + 1,
        previous + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      previous = current;
    }
  }

  return distances[b.length];
};

export const suggestCorrection = (query: string) => {
  const term = normalizeText(query.trim());

  if (!term) {
    return null;
  }

  let best: SearchEntry | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const entry of searchIndex) {
    const title = normalizeText(entry.title);
    const distance = Math.min(
      levenshtein(term, title),
      ...title
        .split(/\s+/)
        .map((word) => levenshtein(term, word)),
    );

    if (distance < bestDistance) {
      best = entry;
      bestDistance = distance;
    }
  }

  return bestDistance <= 3 ? best : null;
};

export const formatTurns = (turns: Turn[]) => {
  const names = sortTurns(turns).map((turn) => turn.toLowerCase());

  if (!names.length) {
    return "";
  }

  const first = names[0].charAt(0).toUpperCase() + names[0].slice(1);

  if (names.length === 1) {
    return first;
  }

  return `${first}${
    names.length === 2
      ? " y "
      : `, ${names.slice(1, -1).join(", ")} y `
  }${names[names.length - 1]}`;
};

export const formatEntrySubtitle = (entry: SearchEntry) => {
  if (entry.type === "subject") {
    return [
      entry.careerName,
      `Nivel ${entry.level}`,
      `${entry.groupCount} ${
        entry.groupCount === 1 ? "grupo" : "grupos"
      }`,
      formatTurns(entry.turns),
    ]
      .filter(Boolean)
      .join(" · ");
  }

  const careers = entry.careers.map((career) => career.name).join(" · ");

  return `Dicta ${entry.subjectNames.join(", ")}${
    careers ? ` · ${careers}` : ""
  }`;
};

export const formatEntryMeta = (entry: SearchEntry) =>
  entry.type === "subject"
    ? `${
        entry.careerId === "sistemas" ? "Sistemas" : "Informática"
      } · ${entry.code} · Nivel ${entry.level}`
    : `Dicta ${entry.subjectNames.slice(0, 2).join(", ")}${
        entry.subjectNames.length > 2 ? "…" : ""
      }`;
