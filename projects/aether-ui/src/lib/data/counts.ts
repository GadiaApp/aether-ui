import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';

export interface Count {
  /** What is counted, in the form that goes with the number */
  label: string;
  count: number;
  /** Where these things are. Zero opens nothing */
  href?: string;
}

/**
 * A few numbers side by side, each with its label.
 */
@Component({
  selector: 'ae-counts',
  template: `
    <ul class="ae-card ae-card--flush ae-counts__list">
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
  readonly counts = input.required<Count[]>();
  /** The application can stop the event, to go there itself */
  readonly chosen = output<{ count: Count; event: MouseEvent }>();
}
