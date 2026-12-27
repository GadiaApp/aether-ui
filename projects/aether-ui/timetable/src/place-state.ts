import { IconName } from '@gadia/aether-ui';

/**
 * What placing a lesson somewhere is worth, always with a word, an icon and a pattern.
 */
export const PLACE_STATES = {
  free: { label: 'Libre', icon: 'check-circle' },
  discouraged: { label: 'Déconseillé', icon: 'warning' },
  impossible: { label: 'Impossible', icon: 'prohibit' },
} satisfies Record<string, { label: string; icon: IconName }>;

export type PlaceState = keyof typeof PLACE_STATES;
