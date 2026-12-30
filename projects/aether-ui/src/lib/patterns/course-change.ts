import { BadgeTone } from '../core/badge';
import { IconName } from '../core/icon-name';

/**
 * What can happen to a course, always with a word and an icon.
 */
export const COURSE_CHANGES = {
  added: { label: 'Ajouté', icon: 'plus', tone: 'success' },
  cancelled: { label: 'Annulé', icon: 'prohibit', tone: 'danger' },
  moved: { label: 'Déplacé', icon: 'arrows-left-right', tone: 'accent' },
  room: { label: 'Salle changée', icon: 'swap', tone: 'warning' },
  substitute: { label: 'Remplacé', icon: 'user-switch', tone: 'info' },
} satisfies Record<string, { label: string; icon: IconName; tone: BadgeTone }>;

export type CourseChange = keyof typeof COURSE_CHANGES;
