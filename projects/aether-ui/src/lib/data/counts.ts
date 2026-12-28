import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';

import { nextId } from '../shared/ids';

export interface Count {
  /** What is counted, in the form that goes with the number */
  label: string;
  count: number;
  /** Where these things are. Zero opens nothing */
  href?: string;
}

/**
 * A few numbers with their labels: side by side, or under each other in a narrow column.
 */
@Component({
  selector: 'ae-counts',
  template: `
    @if (heading()) {
      <h2 class="ae-heading ae-counts__heading" [id]="id">{{ heading() }}</h2>
    }
    <ul
      class="ae-card ae-card--flush ae-counts__list"
      [class.ae-counts__list--column]="layout() === 'list'"
      [attr.aria-labelledby]="heading() ? id : null"
    >
      @for (one of counts(); track one.label) {
        <li>
          @if (one.href && one.count) {
            <a
              [href]="one.href"
              (click)="chosen.emit({ count: one, event: $event })"
              ><span class="ae-heading ae-num">{{ one.count }}</span>
              &ngsp;<span class="ae-ui ae-muted">{{ one.label }}</span></a
            >
          } @else {
            <span
              ><span class="ae-heading ae-num">{{ one.count }}</span>
              &ngsp;<span class="ae-ui ae-muted">{{ one.label }}</span></span
            >
          }
        </li>
      }
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-counts' },
})
export class AeCounts {
  protected readonly id = nextId('ae-counts');

  readonly counts = input.required<Count[]>();
  readonly heading = input<string>();
  readonly layout = input<'row' | 'list'>('row');
  /** The application can stop the event, to go there itself */
  readonly chosen = output<{ count: Count; event: MouseEvent }>();
}
