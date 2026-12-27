import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { AeIcon, IconName, ɵnextId as nextId } from '@gadia/aether-ui';

import { WeekKind } from './weeks';

export type Degree = 'required' | 'wished';

/**
 * Hour when somebody, a class or a room is not available.
 */
export interface Unavailability {
  /** From 0 */
  day: number;
  /** From 0 */
  slot: number;
  degree: Degree;
  /** When it only counts one week out of two */
  week?: WeekKind;
}

export interface AvailabilityDay {
  label: string;
  /** Number of hours that are open. The others are closed, such as a Wednesday afternoon */
  slots: number;
  /** Lines among them without any lesson, from 0, when the days do not start at the same hours */
  closed?: number[];
}

const BRUSHES: {
  value: Degree | null;
  label: string;
  hint: string;
  icon: IconName;
}[] = [
  {
    value: 'required',
    label: 'Obligatoire',
    hint: 'Aucun cours possible',
    icon: 'lock-simple',
  },
  {
    value: 'wished',
    label: 'Souhaité',
    hint: 'À éviter si possible',
    icon: 'hand-palm',
  },
  { value: null, label: 'Effacer', hint: 'Redevient libre', icon: 'eraser' },
];
const STEPS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/**
 * Paints when somebody is not available: choose a degree, then press the hours. The name of a day
 * fills it. With the keyboard, the arrows move and Space paints. Each degree has its pattern and
 * its word. A page also offers the same as a list.
 */
@Component({
  selector: 'ae-availability-grid',
  imports: [AeIcon],
  template: `
    <div class="ae-brushes" role="radiogroup" aria-label="Ce que vous peignez">
      @for (brush of brushes; track brush.label) {
        <label
          class="ae-brushes__one"
          [class.is-selected]="brush.value === degree()"
        >
          <input
            type="radio"
            class="ae-sr"
            [name]="name"
            [checked]="brush.value === degree()"
            (change)="degree.set(brush.value)"
          />
          <ae-icon weight="fill" [name]="brush.icon" />
          <span class="ae-brushes__text">
            <strong class="ae-ui">{{ brush.label }}</strong>
            &ngsp;<span class="ae-small ae-muted">{{ brush.hint }}</span>
          </span>
        </label>
      }
    </div>
    <div
      class="ae-availability"
      role="group"
      [attr.aria-label]="label()"
      [style.--days]="days().length"
      (keydown)="move($event)"
    >
      <span></span>
      @for (day of days(); track $index) {
        <button
          type="button"
          class="ae-availability__day"
          [attr.aria-label]="'Tout le ' + day.label.toLowerCase()"
          (click)="paintDay($index)"
        >
          {{ day.label }}
        </button>
      }
      @for (row of rows(); track $index) {
        <span class="ae-availability__hour" aria-hidden="true">{{
          row.hour
        }}</span>
        @for (cell of row.cells; track $index) {
          @if (cell.open) {
            <button
              type="button"
              class="ae-availability__cell"
              [class]="cell.found ? 'is-' + cell.found.degree : ''"
              [attr.data-cell]="cell.day + '-' + cell.slot"
              [attr.aria-pressed]="!!cell.found"
              [attr.tabindex]="
                cell.day === stop().day && cell.slot === stop().slot ? 0 : -1
              "
              (focus)="at.set({ day: cell.day, slot: cell.slot })"
              (click)="paint([cell])"
            >
              <span class="ae-sr">{{ cell.when }}&nbsp;: </span>
              @if (cell.found; as found) {
                <span class="ae-availability__word">
                  @if (found.degree === 'required') {
                    <ae-icon size="sm" weight="fill" name="lock-simple" />Non
                  } @else {
                    <ae-icon size="sm" weight="fill" name="hand-palm" />À éviter
                  }
                </span>
                @if (found.week) {
                  &ngsp;<strong class="ae-availability__word"
                    ><span class="ae-sr">semaine </span>{{ found.week }}</strong
                  >
                }
              } @else {
                <span class="ae-sr">libre</span>
              }
            </button>
          } @else {
            <span class="ae-availability__closed"></span>
          }
        }
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-stack' },
})
export class AeAvailabilityGrid {
  readonly label = input.required<string>();
  readonly days = input.required<AvailabilityDay[]>();
  /** Written as they are read, for example "8 h 05" */
  readonly hours = input.required<string[]>();
  readonly value = model<Unavailability[]>([]);
  /** What the next press paints. Null erases */
  readonly degree = model<Degree | null>('required');
  /** Paints one week out of two only */
  readonly week = input<WeekKind>();

  protected readonly brushes = BRUSHES;
  protected readonly name = nextId('ae-availability');
  protected readonly at = signal({ day: 0, slot: 0 });
  /** The hour that the Tab key reaches: the first open one when the last one is closed */
  protected readonly stop = computed(() => {
    const { day, slot } = this.at();
    if (this.isOpen(day, slot)) return { day, slot };
    const first = this.days().findIndex(
      (_, index) => this.openSlots(index)[0] >= 0,
    );
    return { day: first, slot: this.openSlots(first).at(0) };
  });
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;

  protected readonly rows = computed(() =>
    this.hours().map((hour, slot) => ({
      hour,
      cells: this.days().map(({ label }, day) => {
        const found = this.value().find(
          (one) => one.day === day && one.slot === slot,
        );
        return {
          day,
          slot,
          open: this.isOpen(day, slot),
          found,
          when: `${label} ${hour}`,
        };
      }),
    })),
  );

  protected paintDay(day: number) {
    this.paint(this.openSlots(day).map((slot) => ({ day, slot })));
  }

  protected paint(cells: { day: number; slot: number }[]) {
    const degree = this.degree();
    const week = this.week();
    const others = this.value().filter(
      (one) =>
        !cells.some(({ day, slot }) => day === one.day && slot === one.slot),
    );
    const painted = degree
      ? cells.map(({ day, slot }) => ({
          day,
          slot,
          degree,
          ...(week && { week }),
        }))
      : [];
    this.value.set([...others, ...painted]);
  }

  protected move(event: KeyboardEvent) {
    const step = STEPS[event.key];
    const cell = (event.target as HTMLElement).dataset['cell'];
    if (!step || !cell) return;
    event.preventDefault();
    let [day, slot] = cell.split('-').map(Number);
    do {
      day += step[0];
      slot += step[1];
    } while (this.days()[day]?.closed?.includes(slot));
    this.element
      .querySelector<HTMLElement>(`[data-cell="${day}-${slot}"]`)
      ?.focus();
  }

  private isOpen(day: number, slot: number) {
    const { slots, closed } = this.days()[day] ?? { slots: 0 };
    return slot < slots && !closed?.includes(slot);
  }

  private openSlots(day: number) {
    return this.hours()
      .map((_, slot) => slot)
      .filter((slot) => this.isOpen(day, slot));
  }
}
