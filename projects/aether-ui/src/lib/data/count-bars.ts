import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

import { plural } from '../shared/french';

export interface CountBar {
  label: string;
  count: number;
}

/**
 * How many times each answer was given, in the order received. The numbers are written: the bars
 * only repeat them. The longest one is the highest count, or "most".
 */
@Component({
  selector: 'ae-count-bars',
  template: `
    <ul class="ae-countbars__list" [attr.aria-label]="label()">
      @for (bar of shown(); track $index) {
        <li>
          <span class="ae-ui">{{ bar.label }}</span>
          &ngsp;<strong class="ae-ui ae-num">{{ bar.text }}</strong>
          <span class="ae-countbars__track" aria-hidden="true"
            ><span [style.width.%]="bar.percent"></span
          ></span>
        </li>
      }
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-countbars' },
})
export class AeCountBars {
  readonly label = input.required<string>();
  readonly bars = input.required<CountBar[]>();
  /** One of the things that are counted, for example "élève" */
  readonly unit = input<string>();
  /** Count of a full bar, for example everybody who answered */
  readonly most = input<number>();

  protected readonly shown = computed(() => {
    const unit = this.unit();
    const counts = this.bars().map(({ count }) => count);
    const most = this.most() || Math.max(1, ...counts);
    return this.bars().map(({ label, count }) => ({
      label,
      text: unit ? plural(count, unit) : String(count),
      percent: Math.min(100, (100 * count) / most),
    }));
  });
}
