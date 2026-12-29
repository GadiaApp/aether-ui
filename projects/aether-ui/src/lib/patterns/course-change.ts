import { IconName } from '../core/icon-name';

/**
 * What can happen to a course, always with a word and an icon.
 */
export const COURSE_CHANGES = {
  added: { label: 'Ajouté', icon: 'plus' },
  cancelled: { label: 'Annulé', icon: 'prohibit' },
  moved: { label: 'Déplacé', icon: 'arrows-left-right' },
  room: { label: 'Salle changée', icon: 'swap' },
  substitute: { label: 'Remplacé', icon: 'user-switch' },
} satisfies Record<string, { label: string; icon: IconName }>;

export type CourseChange = keyof typeof COURSE_CHANGES;
