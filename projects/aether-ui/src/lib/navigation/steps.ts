import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

import { AeIcon } from '../core/icon';

export interface NamedStep {
  name: string;
  /** Why this step does not count, for example "Pour les fichiers CSV" */
  skipped?: string;
}

/**
 * Where the person is in something that takes several pages.
 */
@Component({
  selector: 'ae-steps',
  imports: [AeIcon],
  template: `
    <ol class="ae-steps">
      @for (step of shown(); track $index) {
        <li
          [class]="'is-' + step.state"
          [attr.aria-current]="step.state === 'current' ? 'step' : null"
        >
          <span class="ae-steps__mark" aria-hidden="true">
            @if (step.state === 'done') {
              <ae-icon size="sm" weight="bold" name="check" />
            } @else {
              {{ $index + 1 }}
            }
          </span>
          <span class="ae-steps__text">
            <span class="ae-ui">{{ step.name }}</span>
            &ngsp;<span class="ae-small ae-muted">{{ step.word }}</span>
          </span>
        </li>
      }
    </ol>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'navigation', '[attr.aria-label]': 'label()' },
})
export class AeSteps {
  readonly label = input('Étapes');
  readonly steps = input.required<NamedStep[]>();
  /** From 1 */
  readonly current = input.required<number>();

  protected readonly shown = computed(() =>
    this.steps().map(({ name, skipped }, index) => {
      const number = index + 1;
      if (skipped) return { name, state: 'skipped', word: skipped };
      if (number === this.current())
        return { name, state: 'current', word: 'Étape en cours' };
      return number < this.current()
        ? { name, state: 'done', word: 'Terminé' }
        : { name, state: 'coming', word: 'À venir' };
    }),
  );
}
