import { effect, Injectable, signal, WritableSignal } from '@angular/core';

const THEMES = ['system', 'light', 'dark'] as const;
const DENSITIES = ['comfortable', 'compact'] as const;

export type Theme = (typeof THEMES)[number];
export type Density = (typeof DENSITIES)[number];

/**
 * A browser can refuse to remember anything: the choice then lasts as long as the page
 */
function recall<T extends string>(key: string, known: readonly T[]) {
  try {
    const remembered = localStorage.getItem(key);
    return known.find((value) => value === remembered) ?? known[0];
  } catch {
    return known[0];
  }
}

function remember(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    return;
  }
}

/**
 * Theme and density chosen by the person, remembered on this device.
 */
@Injectable({ providedIn: 'root' })
export class AeAppearance {
  readonly theme: WritableSignal<Theme> = signal(recall('ae-theme', THEMES));
  readonly density: WritableSignal<Density> = signal(
    recall('ae-density', DENSITIES),
  );

  constructor() {
    const { dataset } = document.documentElement;
    effect(() => {
      const theme = this.theme();
      if (theme === 'system') delete dataset['theme'];
      else dataset['theme'] = theme;
      remember('ae-theme', theme);
    });
    effect(() => {
      dataset['density'] = this.density();
      remember('ae-density', this.density());
    });
  }
}
