import { groups, subjects, teachers } from "@/shared/data";
import type { CareerId, Level } from "@/shared/types/academic";

export const levelsFor = (careerId: CareerId) => {
  const levels = subjects
    .filter((subject) => subject.careerId === careerId)
    .map((subject) => subject.level);

  return [...new Set(levels)].sort();
};

export const subjectsForLevel = (careerId: CareerId, level: Level) =>
  subjects
    .filter(
      (subject) =>
        subject.careerId === careerId && subject.level === level,
    )
    .sort((a, b) => a.name.localeCompare(b.name));

export const groupsFor = (subjectId: string) =>
  groups
    .filter((group) => group.subjectId === subjectId)
    .sort((a, b) =>
      a.code.localeCompare(b.code, undefined, { numeric: true }),
    );

export const groupsForLevel = (careerId: CareerId, level: Level) => {
  const subjectIds = new Set(
    subjects
      .filter(
        (subject) =>
          subject.careerId === careerId && subject.level === level,
      )
      .map((subject) => subject.id),
  );

  return groups.filter((group) => subjectIds.has(group.subjectId));
};

export const getSubject = (subjectId: string) =>
  subjects.find((subject) => subject.id === subjectId);

export const getTeacher = (teacherId: string) =>
  teachers.find((teacher) => teacher.id === teacherId);
