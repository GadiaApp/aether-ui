import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

import { AeIcon } from '../core/icon';
import { IconName } from '../core/icon-name';
import { nextId } from '../shared/ids';

const CHECKS = {
  good: 'check-circle',
  review: 'warning',
  blocking: 'warning-circle',
} satisfies Record<string, IconName>;

export type CheckState = keyof typeof CHECKS;

/**
 * One check before something important, such as publishing. What is inside explains it, and leads to
 * the problem.
 */
@Component({
  selector: 'ae-check-step',
  imports: [AeIcon],
  template: `
    <div class="ae-row-between">
      <h2 class="ae-heading" [id]="id">{{ heading() }}</h2>
      @if (state(); as shown) {
        <span class="ae-checkstep__state" [class]="'is-' + shown">
          <ae-icon size="sm" weight="fill" [name]="icons[shown]" />{{
            status()
          }}
        </span>
      }
    </div>
    <ng-content />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-card ae-checkstep',
    role: 'region',
    '[attr.aria-labelledby]': 'id',
  },
})
export class AeCheckStep {
  readonly heading = input.required<string>();
  /** Without it, there is nothing to check: the step only informs */
  readonly state = input<CheckState>();
  /** The state in words, for example "3 à régler" */
  readonly status = input<string>();

  protected readonly icons = CHECKS;
  protected readonly id = nextId('ae-checkstep');
}

export interface RunStep {
  title: string;
  detail?: string;
}

/**
 * Steps of a long calculation. It says where it is, never how long is left: nobody knows.
 */
@Component({
  selector: 'ae-run-steps',
  imports: [AeIcon],
  template: `
    <ol class="ae-runsteps">
      @for (step of shown(); track $index) {
        <li
          [class]="'is-' + step.state"
          [attr.aria-current]="step.state === 'current' ? 'step' : null"
        >
          <ae-icon
            [name]="step.icon"
            [weight]="step.state === 'current' ? 'bold' : 'fill'"
          />
          <span class="ae-runsteps__text">
            <span class="ae-ui">{{ step.title }}</span>
            @if (step.detail) {
              &ngsp;<span class="ae-small ae-muted">{{ step.detail }}</span>
            }
          </span>
          &ngsp;<span class="ae-small ae-strong">{{ step.word }}</span>
        </li>
      }
    </ol>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AeRunSteps {
  readonly steps = input.required<RunStep[]>();
  /** Which step is going on, from 0. After the last one, everything is done */
  readonly current = input.required<number>();

  protected readonly shown = computed(() =>
    this.steps().map((step, index) => {
      const current = this.current();
      if (index < current)
        return {
          ...step,
          state: 'done',
          icon: 'check-circle' as const,
          word: 'Fait',
        };
      if (index === current)
        return {
          ...step,
          state: 'current',
          icon: 'arrow-right' as const,
          word: 'En ce moment',
        };
      return {
        ...step,
        state: 'coming',
        icon: 'circle-dashed' as const,
        word: 'À venir',
      };
    }),
  );
}

const OUTCOMES = {
  complete: 'check-circle',
  partial: 'hourglass-medium',
  impossible: 'prohibit',
  failed: 'plugs',
} satisfies Record<string, IconName>;

export type RunOutcome = keyof typeof OUTCOMES;

/**
 * End of a calculation. "Partial" ran out of time: a solution may exist. "Impossible" is proven.
 * "Failed" is not a result at all. The text has to say which one it is.
 */
@Component({
  selector: 'ae-outcome',
  imports: [AeIcon],
  template: `
    <div class="ae-outcome__head">
      <ae-icon weight="fill" [name]="icon()" />
      <div>
        <h2 class="ae-title">{{ heading() }}</h2>
        <p class="ae-body">{{ text() }}</p>
      </div>
    </div>
    <ng-content />
    <div class="ae-outcome__actions"><ng-content select="[aeActions]" /></div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': "'ae-card ae-outcome is-' + outcome()" },
})
export class AeOutcome {
  readonly outcome = input.required<RunOutcome>();
  readonly heading = input.required<string>();
  readonly text = input.required<string>();

  protected readonly icon = computed(() => OUTCOMES[this.outcome()]);
}
