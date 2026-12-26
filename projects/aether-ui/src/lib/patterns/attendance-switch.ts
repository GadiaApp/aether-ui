import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';

import { AeIconButton } from '../core/button';
import { AeIcon } from '../core/icon';
import { IconName } from '../core/icon-name';
import { AeInput, AeInputGroup } from '../forms/input';
import { provideValueAccessor, ValueControl } from '../forms/value-control';
import { nextId } from '../shared/ids';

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

/**
 * Present, absent or late, for one pupil. Keys P, A and R choose, and E when "Exclu" is offered.
 * "Présent" stays discreet: only the others stand out. A status that is not offered is still shown
 * when the pupil already has it.
 */
@Component({
  selector: 'ae-attendance-switch',
  imports: [AeIcon],
  template: `
    @for (option of options(); track option.value) {
      <label
        class="ae-rollcall__opt"
        [class.is-selected]="option.value === value()"
        [class.is-disabled]="isDisabled()"
        [attr.data-status]="option.value"
      >
        <input
          #control
          type="radio"
          class="ae-sr"
          [name]="name"
          [checked]="option.value === value()"
          [disabled]="isDisabled()"
          [attr.aria-keyshortcuts]="option.key"
          (change)="change(option.value)"
        />
        <ae-icon
          [weight]="option.value === value() ? 'bold' : 'regular'"
          [name]="option.icon"
          [size]="size() === 'touch' ? 'md' : 'sm'"
        />
        <span>{{ option.label }}</span>
      </label>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(() => AeAttendanceSwitch)],
  host: {
    class: 'ae-rollcall__status',
    role: 'radiogroup',
    '[class.ae-rollcall__status--touch]': "size() === 'touch'",
    '[attr.aria-label]': "'Présence de ' + student()",
    '(keydown)': 'type($event)',
  },
})
export class AeAttendanceSwitch extends ValueControl<AttendanceStatus> {
  readonly value = model<AttendanceStatus>('present');
  readonly student = input.required<string>();
  /** "touch" writes the icon above the word, for a finger */
  readonly size = input<'compact' | 'touch'>('compact');
  readonly excludable = input(false, { transform: booleanAttribute });

  protected readonly name = nextId('ae-attendance');
  protected readonly options = computed(() =>
    STATUSES.filter(({ value }) => {
      if (value === this.value()) return true;
      if (value === 'excluded') return this.excludable();
      return value !== 'exempt';
    }),
  );

  constructor() {
    super();
    this.mirror((control, index) => {
      control.checked = this.options()[index]?.value === this.value();
    });
  }

  protected type(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (this.isDisabled()) return;
    const key = event.key.toLowerCase();
    const chosen = this.options().find((option) => option.key === key);
    if (!chosen) return;
    event.preventDefault();
    this.change(chosen.value);
  }
}

/**
 * Length of a late arrival, typed or corrected minute by minute. Never under one minute.
 */
@Component({
  selector: 'ae-minute-stepper',
  imports: [AeIconButton, AeInput, AeInputGroup],
  template: `
    <button
      aeIconButton
      outlined
      icon="minus"
      [label]="'Une minute de moins pour ' + student()"
      (click)="correct(-1)"
    ></button>
    <ae-input-group class="ae-minutes__field">
      <input
        #field
        aeInput
        type="number"
        min="1"
        max="600"
        inputmode="numeric"
        [value]="minutes() ?? ''"
        [attr.aria-label]="'Retard de ' + student() + ', en minutes'"
        (input)="minutes.set(field.value ? field.valueAsNumber : null)"
      />
      <span class="ae-minutes__unit" aria-hidden="true">min</span>
    </ae-input-group>
    <button
      aeIconButton
      outlined
      icon="plus"
      [label]="'Une minute de plus pour ' + student()"
      (click)="correct(1)"
    ></button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-minutes' },
})
export class AeMinuteStepper {
  readonly student = input.required<string>();
  readonly minutes = model<number | null>(null);

  protected correct(step: number) {
    this.minutes.set(Math.max(1, (this.minutes() ?? 0) + step));
  }
}
