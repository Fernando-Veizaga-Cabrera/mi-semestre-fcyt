import { careers, groups, subjects, teachers } from "@/shared/data";
import type {
  CareerId,
  Level,
  Subject,
} from "@/shared/types/academic";
import type { ScheduleItem } from "@/shared/types/schedule";

const placeholderTeacherIds = new Set([
  "por-designar",
  "auxiliar-por-designar",
]);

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

export const getCareer = (careerId: CareerId) =>
  careers.find((career) => career.id === careerId);

export const getTeacher = (teacherId: string) =>
  teachers.find((teacher) => teacher.id === teacherId);

export const getGroup = (groupId: string) =>
  groups.find((group) => group.id === groupId);

export const isPlaceholderTeacher = (teacherId: string) =>
  placeholderTeacherIds.has(teacherId);

export const teachersForDirectory = teachers
  .filter((teacher) => !isPlaceholderTeacher(teacher.id))
  .sort((a, b) => a.name.localeCompare(b.name, "es"));

export const itemsForTeacher = (teacherId: string): ScheduleItem[] =>
  groups
    .filter((group) => group.teacherId === teacherId)
    .flatMap((group) => {
      const subject = getSubject(group.subjectId);
      return subject ? [{ subject, group }] : [];
    });

export const subjectsForTeacher = (teacherId: string) => {
  const seen = new Set<string>();
  const list: Subject[] = [];

  for (const item of itemsForTeacher(teacherId)) {
    if (!seen.has(item.subject.code)) {
      seen.add(item.subject.code);
      list.push(item.subject);
    }
  }

  return list.sort((a, b) => a.name.localeCompare(b.name, "es"));
};
