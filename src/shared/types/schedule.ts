import type { CourseGroup, Subject } from './academic';

export interface ScheduleItem {
  subject: Subject;
  group: CourseGroup;
}

export type Turn = 'Mañana' | 'Tarde' | 'Noche';
