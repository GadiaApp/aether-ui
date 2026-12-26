import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  signal,
} from '@angular/core';

import { AeIconButton } from '../core/button';
import { AeIcon } from '../core/icon';
import { AeSheet } from '../feedback/windows';
import { plural } from '../shared/french';
import { AttendanceStatus } from './attendance-switch';

const WRITTEN: Partial<Record<AttendanceStatus, string>> = {
  absent: 'Absent',
  excluded: 'Exclu du cours',
  exempt: 'Dispensé',
};

/**
 * One pupil of the roll call, for a phone. Everybody is present to begin with: only absences and
 * late arrivals are pressed, and pressing again cancels. The rest is in a sheet.
 */
@Component({
  selector: 'ae-roll-call-touch-row',
  imports: [AeIcon, AeIconButton, AeSheet],
  template: `
    <div class="ae-touchrow__main">
      <div class="ae-touchrow__who">
        <span class="ae-touchrow__name">{{ student() }}</span>
        <span class="ae-small ae-muted" role="status">{{ written() }}</span>
      </div>
      <button
        type="button"
        class="ae-touchrow__status"
        data-status="absent"
        [attr.aria-pressed]="status() === 'absent'"
        [attr.aria-label]="student() + ', absent'"
        (click)="press('absent')"
      >
        Absent
      </button>
      <button
        type="button"
        class="ae-touchrow__status"
        data-status="late"
        [attr.aria-pressed]="status() === 'late'"
        [attr.aria-label]="student() + ', en retard'"
        (click)="press('late')"
      >
        Retard
      </button>
      <button
        aeIconButton
        icon="dots-three-vertical"
        [label]="'Autre statut pour ' + student()"
        (click)="asking.set(true)"
      ></button>
    </div>
    @if (status() === 'late') {
      <div class="ae-touchrow__late">
        <span class="ae-small ae-muted">Corriger la durée&nbsp;:</span>
        <button
          aeIconButton
          outlined
          icon="minus"
          [label]="'Une minute de moins pour ' + student()"
          (click)="correct(-1)"
        ></button>
        <button
          aeIconButton
          outlined
          icon="plus"
          [label]="'Une minute de plus pour ' + student()"
          (click)="correct(1)"
        ></button>
      </div>
    }
    <ae-sheet [heading]="student()" [(open)]="asking">
      <div class="ae-touchrow__others">
        <button type="button" class="ae-menu__item" (click)="set('excluded')">
          <ae-icon name="sign-out" />Exclure du cours
        </button>
        <button type="button" class="ae-menu__item" (click)="set('exempt')">
          <ae-icon name="file-text" />Noter une dispense
        </button>
        <button type="button" class="ae-menu__item" (click)="set('present')">
          <ae-icon name="check" />Remettre présent
        </button>
      </div>
    </ae-sheet>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-touchrow', '[attr.data-status]': 'status()' },
})
export class AeRollCallTouchRow {
  readonly student = input.required<string>();
  readonly detail = input<string>();
  /** Minutes since the lesson began: how late is somebody who arrives now */
  readonly elapsed = input(1);
  readonly status = model<AttendanceStatus>('present');
  readonly minutes = model<number | null>(null);

  protected readonly asking = signal(false);
  protected readonly written = computed(() => {
    const status = this.status();
    if (status === 'late')
      return `Retard de ${plural(this.lateBy(), 'minute')}`;
    return WRITTEN[status] ?? this.detail();
  });
  private readonly lateBy = computed(() =>
    Math.max(1, Math.round(this.minutes() ?? this.elapsed())),
  );

  protected press(status: AttendanceStatus) {
    this.set(this.status() === status ? 'present' : status);
  }

  protected set(status: AttendanceStatus) {
    this.minutes.set(
      status === 'late' ? Math.max(1, Math.round(this.elapsed())) : null,
    );
    this.status.set(status);
    this.asking.set(false);
  }

  protected correct(step: number) {
    this.minutes.set(Math.max(1, this.lateBy() + step));
  }
}
