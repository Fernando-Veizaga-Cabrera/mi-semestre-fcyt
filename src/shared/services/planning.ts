import {
  getGroup,
  getSubject,
  groupsFor,
} from "@/shared/services/academic";
import type {
  ClassSession,
  CourseGroup,
  Subject,
} from "@/shared/types/academic";
import type { ScheduleItem } from "@/shared/types/schedule";
import { toMinutes } from "@/shared/utils/schedule";

export type PlanSelection = Record<string, string>;

export type ScheduleConflict = {
  subject: Subject;
  group: CourseGroup;
  session: ClassSession;
  candidateSession: ClassSession;
};

const sessionsOverlap = (a: ClassSession, b: ClassSession) =>
  a.day === b.day &&
  toMinutes(a.start) < toMinutes(b.end) &&
  toMinutes(b.start) < toMinutes(a.end);

export const getSelectedItems = (
  selection: PlanSelection,
): ScheduleItem[] =>
  Object.entries(selection)
    .flatMap(([subjectId, groupId]) => {
      const subject = getSubject(subjectId);
      const group = getGroup(groupId);

      return subject && group ? [{ subject, group }] : [];
    })
    .sort((a, b) => a.subject.name.localeCompare(b.subject.name, "es"));

export const findConflict = (
  item: ScheduleItem,
  selection: PlanSelection,
  ignoreSubjectId?: string,
): ScheduleConflict | null => {
  for (const other of getSelectedItems(selection)) {
    if (other.subject.id === item.subject.id) {
      continue;
    }

    if (ignoreSubjectId && other.subject.id === ignoreSubjectId) {
      continue;
    }

    for (const session of item.group.sessions) {
      for (const otherSession of other.group.sessions) {
        if (sessionsOverlap(session, otherSession)) {
          return {
            subject: other.subject,
            group: other.group,
            session: otherSession,
            candidateSession: session,
          };
        }
      }
    }
  }

  return null;
};

export const groupsWithoutConflict = (
  subjectId: string,
  selection: PlanSelection,
) => {
  const subject = getSubject(subjectId);

  if (!subject) {
    return [];
  }

  return groupsFor(subjectId).filter(
    (group) =>
      !findConflict({ subject, group }, selection, subjectId),
  );
};
