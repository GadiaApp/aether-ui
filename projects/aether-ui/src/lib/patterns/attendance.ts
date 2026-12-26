import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  ElementRef,
  inject,
  input,
  model,
  output,
} from '@angular/core';

import { AeAvatar } from '../core/avatar';
import { AeIconButton } from '../core/button';
import { AeIcon } from '../core/icon';
import { IconName } from '../core/icon-name';
import { AeInput } from '../forms/input';
import { digitOf } from '../shared/keyboard';
import {
  AeAttendanceSwitch,
  AeMinuteStepper,
  AttendanceStatus,
} from './attendance-switch';

const KINDS = {
  absence: { label: 'Absence', icon: 'x-circle' },
  justified: { label: 'Absence justifiée', icon: 'check-circle' },
  late: { label: 'Retard', icon: 'clock-user' },
  excluded: { label: 'Exclusion', icon: 'sign-out' },
  present: { label: 'Présence', icon: 'check' },
  left: { label: 'Sorti du cours', icon: 'sign-out' },
  exempt: { label: 'Dispensé', icon: 'file-text' },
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

const FILE_STATES = {
  'to-justify': { label: 'À justifier', icon: 'clock', look: 'absence' },
  sent: { label: 'Envoyée', icon: 'paper-plane-tilt', look: 'neutral' },
  justified: { label: 'Justifiée', icon: 'check', look: 'neutral' },
  accepted: { label: 'Acceptée', icon: 'check', look: 'present' },
  refused: { label: 'Refusée', icon: 'x', look: 'absence' },
  incomplete: { label: 'Complément demandé', icon: 'clock', look: 'late' },
  announced: { label: 'Absence annoncée', icon: 'check', look: 'neutral' },
} satisfies Record<string, { label: string; icon: IconName; look: string }>;

export type AbsenceFileState = keyof typeof FILE_STATES;

/**
 * Where the explanation of an absence stands, between the family and the school. What happened
 * during the roll call is an ae-attendance-chip.
 */
@Component({
  selector: 'ae-absence-file-chip',
  imports: [AeIcon],
  template: `
    <ae-icon size="sm" [name]="shown().icon" />
    {{ shown().label }}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': "'ae-attend ae-attend--' + shown().look" },
})
export class AeAbsenceFileChip {
  readonly state = input.required<AbsenceFileState>();

  protected readonly shown = computed(() => FILE_STATES[this.state()]);
}

const REASONS = [
  'Non justifié',
  'Rendez-vous médical',
  'Transport',
  'Raison familiale',
];

/**
 * One pupil of the roll call. Keys P, A and R choose the status, and a digit goes to the minutes of
 * a late arrival. A teacher never sees why a pupil is absent: the reason needs "showReason".
 */
@Component({
  selector: 'ae-roll-call-row',
  imports: [
    AeAttendanceChip,
    AeAttendanceSwitch,
    AeAvatar,
    AeIcon,
    AeIconButton,
    AeInput,
    AeMinuteStepper,
    NgTemplateOutlet,
  ],
  template: `
    @if (!compact()) {
      <ae-avatar
        decorative
        square
        size="sm"
        [name]="student()"
        [src]="photo()"
      />
    }
    <ng-template #who>
      <span class="ae-rollcall__name">{{ student() }}</span>
      @if (detail()) {
        &ngsp;<span class="ae-rollcall__sub">{{ detail() }}</span>
      }
    </ng-template>
    @if (compact() && withMenu()) {
      <button
        type="button"
        class="ae-rollcall__who"
        [attr.aria-description]="menuLabel"
        (click)="menuAsked.emit()"
      >
        <ng-container [ngTemplateOutlet]="who" />
      </button>
    } @else {
      <div class="ae-rollcall__who">
        <ng-container [ngTemplateOutlet]="who" />
      </div>
    }
    <div class="ae-rollcall__more">
      @if (left(); as place) {
        <span class="ae-rollcall__left">
          <ae-icon size="sm" weight="bold" name="sign-out" />{{ place }}
        </span>
        <ng-content select="[aeActions]" />
      } @else if (status() === 'late') {
        @if (compact() && arrival()) {
          <span class="ae-rollcall__arrival">Arrivée à {{ arrival() }}</span>
        }
        <ae-minute-stepper [student]="student()" [(minutes)]="minutes" />
      } @else if (showReason() && status() !== 'present') {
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
    @if (compact() && status() === 'exempt') {
      <ae-attendance-chip kind="exempt" />
    } @else {
      <ae-attendance-switch
        [student]="student()"
        [size]="compact() ? 'touch' : 'compact'"
        [excludable]="excludable() && !compact()"
        [(value)]="status"
      />
    }
    @if (!compact() && withMenu()) {
      <button
        aeIconButton
        size="sm"
        icon="dots-three-vertical"
        [label]="student() + ', ' + menuLabel"
        (click)="menuAsked.emit()"
      ></button>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-rollcall',
    '[class.ae-rollcall--compact]': 'compact()',
    '[attr.data-status]': "left() ? 'left' : status()",
    '(keydown)': 'type($event)',
  },
})
export class AeRollCallRow {
  readonly student = input.required<string>();
  readonly photo = input<string>();
  readonly detail = input<string>();
  /** For a phone: no picture, and the icon of each status above its word */
  readonly compact = input(false, { transform: booleanAttribute });
  /** Offers "Exclu", except on a phone */
  readonly excludable = input(true, { transform: booleanAttribute });
  /** Only for the school life office */
  readonly showReason = input(false, { transform: booleanAttribute });
  /** Hour of the arrival of somebody late, for example "10 h 13", on a phone */
  readonly arrival = input<string>();
  /** Where a pupil went during the lesson, for example "Infirmerie depuis 10 h 20" */
  readonly left = input<string>();
  /** Gives access to the rest: exempt a pupil, let them out */
  readonly withMenu = input(false, { transform: booleanAttribute });
  readonly menuAsked = output<void>();
  readonly reasons = input(REASONS);
  readonly status = model<AttendanceStatus>('present');
  readonly minutes = model<number | null>(null);
  readonly reason = model<string>();

  protected readonly menuLabel = 'dispense ou sortie';
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;

  protected type(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if ((event.target as HTMLInputElement).type !== 'radio') return;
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
 * Roll call of a class. On a computer, the up and down arrows go from one pupil to the other. With
 * "twoColumns", a whole class is seen without scrolling when the screen is wide enough.
 */
@Directive({
  selector: 'ae-roll-call',
  host: {
    class: 'ae-rollcalls',
    role: 'group',
    '[class.ae-rollcalls--two]': 'twoColumns()',
    '[attr.aria-label]': 'label()',
    '(keydown)': 'move($event)',
  },
})
export class AeRollCall {
  readonly label = input.required<string>();
  readonly twoColumns = input(false, { transform: booleanAttribute });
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
 * Pupils of a roll call that go together, such as those to check first.
 */
@Component({
  selector: 'ae-roll-call-group',
  template: `
    <div class="ae-rollgroup__title" aria-hidden="true">{{ heading() }}</div>
    <div class="ae-rollgroup__rows"><ng-content /></div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-rollgroup',
    role: 'group',
    '[attr.aria-label]': 'heading()',
  },
})
export class AeRollCallGroup {
  readonly heading = input.required<string>();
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
