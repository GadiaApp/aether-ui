import {
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  ElementRef,
  inject,
  input,
  model,
} from '@angular/core';

import { AeAvatar } from '../core/avatar';
import { AeIcon } from '../core/icon';
import { IconName } from '../core/icon-name';
import { AeInput, AeInputGroup } from '../forms/input';
import { nextId } from '../shared/ids';
import { digitOf } from '../shared/keyboard';

const KINDS = {
  absence: { label: 'Absence', icon: 'x-circle' },
  justified: { label: 'Absence justifiée', icon: 'check-circle' },
  late: { label: 'Retard', icon: 'clock-user' },
  excluded: { label: 'Exclusion', icon: 'sign-out' },
  present: { label: 'Présence', icon: 'check' },
} satisfies Record<string, { label: string; icon: IconName }>;

export type AttendanceKind = keyof typeof KINDS;

/**
 * Absence, late arrival or exclusion, with its length and its reason.
 */
@Component({
  selector: 'ae-attendance-chip',
  imports: [AeIcon],
  template: `
    <ae-icon size="sm" [name]="shown().icon" />
    {{ shown().label }}
    @if (duration()) {
      &ngsp;<span class="ae-attend__dur">{{ duration() }}</span>
    }
    @if (reason()) {
      &ngsp;<span class="ae-attend__reason">{{ reason() }}</span>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': "'ae-attend ae-attend--' + kind()" },
})
export class AeAttendanceChip {
  readonly kind = input.required<AttendanceKind>();
  readonly duration = input<string>();
  readonly reason = input<string>();

  protected readonly shown = computed(() => KINDS[this.kind()]);
}

export type AttendanceStatus =
  | 'present'
  | 'absent'
  | 'late'
  | 'excluded'
  | 'exempt';

const STATUSES: {
  value: AttendanceStatus;
  label: string;
  icon: IconName;
  key: string;
}[] = [
  { value: 'present', label: 'Présent', icon: 'check', key: 'p' },
  { value: 'absent', label: 'Absent', icon: 'x', key: 'a' },
  { value: 'late', label: 'Retard', icon: 'clock', key: 'r' },
  { value: 'excluded', label: 'Exclu', icon: 'sign-out', key: 'e' },
  { value: 'exempt', label: 'Dispensé', icon: 'file-text', key: 'd' },
];

const REASONS = [
  'Non justifié',
  'Rendez-vous médical',
  'Transport',
  'Raison familiale',
];

/**
 * One pupil of the roll call. Keys P, A, R, E and D choose the status, and a digit goes to
 * the minutes of a late arrival. "Dispensé" only appears for a pupil who is exempt.
 */
@Component({
  selector: 'ae-roll-call-row',
  imports: [AeAvatar, AeIcon, AeInput, AeInputGroup],
  template: `
    <ae-avatar decorative square size="sm" [name]="student()" [src]="photo()" />
    <div class="ae-rollcall__who">
      <div class="ae-rollcall__name">{{ student() }}</div>
      @if (detail()) {
        <div class="ae-rollcall__sub">{{ detail() }}</div>
      }
    </div>
    <div
      class="ae-rollcall__status"
      role="radiogroup"
      [attr.aria-label]="'Présence de ' + student()"
    >
      @for (option of statuses(); track option.value) {
        <label
          class="ae-rollcall__opt"
          [class.is-selected]="option.value === status()"
          [attr.data-status]="option.value"
        >
          <input
            type="radio"
            class="ae-sr"
            [name]="name"
            [checked]="option.value === status()"
            [attr.aria-keyshortcuts]="option.key"
            (change)="status.set(option.value)"
          />
          <ae-icon size="sm" [name]="option.icon" />
          <span>{{ option.label }}</span>
        </label>
      }
    </div>
    <div class="ae-rollcall__more">
      @if (status() === 'late') {
        <ae-input-group class="ae-rollcall__minutes">
          <input
            #late
            aeInput
            type="number"
            min="1"
            max="600"
            inputmode="numeric"
            [value]="minutes() ?? ''"
            [attr.aria-label]="'Retard de ' + student() + ', en minutes'"
            (input)="minutes.set(late.value ? late.valueAsNumber : null)"
          />
          <span class="ae-rollcall__unit" aria-hidden="true">min</span>
        </ae-input-group>
      } @else if (status() !== 'present') {
        <select
          #motive
          aeInput
          [attr.aria-label]="'Motif pour ' + student()"
          (change)="reason.set(motive.value || undefined)"
        >
          <option value="" [selected]="!reason()">Choisir un motif</option>
          @for (choice of reasons(); track choice) {
            <option [value]="choice" [selected]="choice === reason()">
              {{ choice }}
            </option>
          }
        </select>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-rollcall', '(keydown)': 'type($event)' },
})
export class AeRollCallRow {
  readonly student = input.required<string>();
  readonly photo = input<string>();
  readonly detail = input<string>();
  readonly reasons = input(REASONS);
  readonly status = model<AttendanceStatus>('present');
  readonly minutes = model<number | null>(null);
  readonly reason = model<string>();

  private readonly element: HTMLElement = inject(ElementRef).nativeElement;
  protected readonly name = nextId('ae-rollcall');
  protected readonly statuses = computed(() =>
    STATUSES.filter(
      ({ value }) => value !== 'exempt' || this.status() === 'exempt',
    ),
  );

  protected type(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const { type } = event.target as HTMLInputElement;
    if (type !== 'radio') return;
    const key = event.key.toLowerCase();
    const chosen = STATUSES.find((status) => status.key === key);
    if (chosen) {
      event.preventDefault();
      this.status.set(chosen.value);
      return;
    }
    const digit = digitOf(event);
    if (digit === undefined || this.status() !== 'late') return;
    event.preventDefault();
    this.minutes.set(digit || null);
    this.element
      .querySelector<HTMLInputElement>('input[type="number"]')
      ?.focus();
  }
}

/**
 * Roll call of a class. On a computer, the up and down arrows go from one pupil to the other.
 */
@Directive({
  selector: 'ae-roll-call',
  host: {
    class: 'ae-rollcalls',
    role: 'group',
    '[attr.aria-label]': 'label()',
    '(keydown)': 'move($event)',
  },
})
export class AeRollCall {
  readonly label = input.required<string>();
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;

  protected move(event: KeyboardEvent) {
    const steps: Record<string, number> = { ArrowDown: 1, ArrowUp: -1 };
    const step = steps[event.key];
    const target = event.target as HTMLElement;
    if (!step || target.tagName === 'SELECT') return;
    const rows = [...this.element.querySelectorAll('ae-roll-call-row')];
    const current = rows.findIndex((row) => row.contains(target));
    if (current === -1) return;
    event.preventDefault();
    rows[current + step]
      ?.querySelector<HTMLElement>('input[type="radio"]:checked')
      ?.focus();
  }
}

/**
 * Who a pupil is, and what to know at a glance. What is placed inside are the badges.
 */
@Component({
  selector: 'ae-student-card',
  imports: [AeAvatar],
  template: `
    <ae-avatar decorative square size="xl" [name]="name()" [src]="photo()" />
    <div class="ae-student__body">
      <span class="ae-student__name">{{ name() }}</span>
      <span class="ae-student__meta ae-small ae-subtle">
        <span>{{ classroom() }}</span>
        @if (age()) {
          <span>{{ age() }}&nbsp;ans</span>
        }
      </span>
      <span class="ae-student__flags"><ng-content /></span>
    </div>
    <ng-content select="[aeActions]" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-student' },
})
export class AeStudentCard {
  readonly name = input.required<string>();
  readonly photo = input<string>();
  readonly classroom = input<string>();
  readonly age = input<number>();
}
