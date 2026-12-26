import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

import { AeIcon } from '../core/icon';

const DAY_MS = 86_400_000;
const MONTH = new Intl.DateTimeFormat('fr-FR', {
  month: 'short',
  timeZone: 'UTC',
});
/** Room that a letter takes, in percent of the width */
const LETTER = 0.75;

/**
 * Days between two dates, both included, written "2027-09-06".
 */
export interface TimelineBar {
  name: string;
  /** For a phone, for example "1er" */
  short?: string;
  from: string;
  to: string;
  /** "conflict" goes over the others, "closed" is a time without activity */
  tone?: 'plain' | 'conflict' | 'closed';
}

export interface TimelineRow {
  label: string;
  detail?: string;
  bars: TimelineBar[];
  /** What to write instead of the bars when something is missing */
  missing?: string;
  /** Writes the names under the bars, when they are too thin to hold them */
  namesBelow?: boolean;
}

const dayOf = (date: string) => Date.parse(date) / DAY_MS;

/**
 * A long period on one drawing. It only repeats dates that the page also writes: a screen reader
 * skips it. A single day stays visible.
 */
@Component({
  selector: 'ae-timeline',
  imports: [AeIcon],
  template: `
    <div class="ae-timeline__row">
      <span class="ae-timeline__label"></span>
      <span class="ae-timeline__months">
        @for (month of months(); track $index) {
          <span [style.left.%]="month.left"
            ><span class="ae-timeline__wide">{{ month.name }}</span
            ><span class="ae-timeline__narrow">{{ month.letter }}</span></span
          >
        }
      </span>
    </div>
    @for (row of shown(); track $index) {
      <div class="ae-timeline__row">
        <span class="ae-timeline__label">
          <span class="ae-small ae-strong">{{ row.label }}</span>
          @if (row.detail) {
            <span class="ae-caption ae-muted">{{ row.detail }}</span>
          }
        </span>
        <span class="ae-timeline__track" [class.is-thin]="row.namesBelow">
          @if (row.missing) {
            <span class="ae-timeline__missing"
              ><ae-icon name="warning" weight="fill" size="sm" />{{
                row.missing
              }}</span
            >
          }
          @for (bar of row.bars; track $index) {
            <span
              class="ae-timeline__bar"
              [class]="'is-' + (bar.tone ?? 'plain')"
              [style.left.%]="bar.left"
              [style.width.%]="bar.width"
            >
              @if (!row.namesBelow && bar.tone !== 'conflict') {
                <span class="ae-timeline__wide">{{ bar.name }}</span>
                <span class="ae-timeline__narrow">{{
                  bar.short ?? bar.name
                }}</span>
              }
            </span>
          }
        </span>
      </div>
      @if (row.namesBelow) {
        <div class="ae-timeline__row ae-timeline__names">
          <span class="ae-timeline__label"></span>
          <span class="ae-timeline__months">
            @for (bar of row.named; track $index) {
              <span [style.left.%]="bar.left">{{ bar.name }}</span>
            }
          </span>
        </div>
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-timeline', 'aria-hidden': 'true' },
})
export class AeTimeline {
  /** First day of the drawing, for example "2027-09-01" */
  readonly from = input.required<string>();
  readonly to = input.required<string>();
  readonly rows = input.required<TimelineRow[]>();

  protected readonly shown = computed(() =>
    this.rows().map((row) => {
      const bars = row.bars.map((bar) => ({
        ...bar,
        ...this.place(bar.from, bar.to),
      }));
      return { ...row, bars, named: withoutOverlap(bars) };
    }),
  );
  protected readonly months = computed(() => {
    const [year, month] = this.from().split('-').map(Number);
    const first = new Date(Date.UTC(year, month - 1, 1));
    const months: { name: string; letter: string; left: number }[] = [];
    while (first.toISOString().slice(0, 10) <= this.to()) {
      const day = first.toISOString().slice(0, 10);
      const name = MONTH.format(first);
      const { left } = this.place(day, day);
      months.push({ name, letter: name[0].toUpperCase(), left });
      first.setUTCMonth(first.getUTCMonth() + 1);
    }
    return months;
  });

  private place(from: string, to: string) {
    const start = dayOf(this.from());
    const length = dayOf(this.to()) - start + 1;
    const at = (day: number) =>
      Math.min(100, Math.max(0, ((day - start) / length) * 100));
    const left = at(dayOf(from));
    return { left, width: Math.max(0.7, at(dayOf(to) + 1) - left) };
  }
}

/**
 * Leaves out the names that would be written over the one before
 */
function withoutOverlap<T extends { name: string; left: number }>(bars: T[]) {
  let end = -1;
  return bars.filter(({ name, left }) => {
    const isFree = left > end;
    if (isFree) end = left + name.length * LETTER;
    return isFree;
  });
}
