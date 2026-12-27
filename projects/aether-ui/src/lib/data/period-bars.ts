import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

import { placeInPeriod } from '../shared/period';

/** Least width of a bar, in percent */
const SHORTEST = 1.5;

/**
 * Days are written "2027-09-06". Without a first or a last one, it goes to the end of the drawing.
 */
export interface NamedPeriod {
  name: string;
  /** The dates, as they are read */
  detail: string;
  from?: string | null;
  to?: string | null;
}

/**
 * Who does something, and when, one under the other. The dates are written: the bars only repeat
 * them. To compare many things month by month, use ae-timeline.
 */
@Component({
  selector: 'ae-period-bars',
  template: `
    <strong class="ae-small">{{ heading() }}</strong>&ngsp;
    @for (period of shown(); track $index) {
      <div class="ae-periodbars__one">
        <span class="ae-small ae-periodbars__text">
          <span>{{ period.name }}</span>
          &ngsp;<span class="ae-muted">{{ period.detail }}</span>
        </span>
        <span class="ae-periodbars__track" aria-hidden="true">
          <span
            [class.is-whole]="period.isWhole"
            [style.left.%]="period.left"
            [style.width.%]="period.width"
          ></span>
        </span>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-periodbars' },
})
export class AePeriodBars {
  readonly heading = input.required<string>();
  /** First day of the drawing */
  readonly from = input.required<string>();
  readonly to = input.required<string>();
  readonly periods = input.required<NamedPeriod[]>();

  protected readonly shown = computed(() => {
    const whole = { from: this.from(), to: this.to() };
    return this.periods().map(({ name, detail, from, to }) => ({
      name,
      detail,
      isWhole: !from && !to,
      ...placeInPeriod(
        { from: from || whole.from, to: to || whole.to },
        whole,
        SHORTEST,
      ),
    }));
  });
}
