import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';

import { AeBadge, BadgeTone } from '../core/badge';
import { IconName } from '../core/icon-name';
import { AeCheckbox } from '../forms/choices';
import { plural } from '../shared/french';
import { COURSE_CHANGES } from './course-change';

const { cancelled, moved, substitute } = COURSE_CHANGES;

const OUTCOMES = {
  todo: { label: 'À régler', icon: 'warning', tone: 'warning' },
  substitute: { ...substitute, tone: 'success' },
  cancelled: { ...cancelled, tone: 'neutral' },
  moved: { ...moved, tone: 'success' },
} satisfies Record<string, { label: string; icon: IconName; tone: BadgeTone }>;

export type LessonOutcome = keyof typeof OUTCOMES;

/**
 * Lesson without its teacher, and what was decided. The possible answers go in aeActions.
 */
@Component({
  selector: 'ae-lesson-to-fix',
  imports: [AeBadge],
  template: `
    <span class="ae-tofix__time">{{ time() }}</span>
    <div class="ae-tofix__main">
      <span class="ae-ui ae-strong">{{ classroom() }} · {{ subject() }}</span>
      <span class="ae-small ae-muted">
        {{ teacher() }}
        @if (room()) {
          · {{ room() }}
        }
      </span>
      @if (decision()) {
        <span class="ae-small">{{ decision() }}</span>
      }
    </div>
    <ae-badge [tone]="shown().tone" [icon]="shown().icon">{{
      shown().label
    }}</ae-badge>
    <ng-content select="[aeActions]" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-tofix' },
})
export class AeLessonToFix {
  /** For example "10 h 05" */
  readonly time = input.required<string>();
  readonly classroom = input.required<string>();
  readonly subject = input.required<string>();
  readonly room = input<string>();
  /** The one who is not there */
  readonly teacher = input.required<string>();
  readonly outcome = input<LessonOutcome>('todo');
  /** What was decided, for example "Hélène Faure" or "Jeudi 11 mars, 14 h" */
  readonly decision = input<string>();

  protected readonly shown = computed(() => OUTCOMES[this.outcome()]);
}

export interface NotifiedGroup {
  /** For example "Élèves de 2de B" */
  label: string;
  count: number;
}

/**
 * Who will be told about a change. During the quiet hours, the messages wait, unless it is urgent.
 */
@Component({
  selector: 'ae-notify-block',
  imports: [AeCheckbox],
  template: `
    <span class="ae-ui ae-strong">Seront prévenus</span>
    <ul class="ae-notify__groups">
      @for (group of groups(); track group.label) {
        <li>
          {{ group.label }}
          <span class="ae-small ae-subtle">{{ people(group.count) }}</span>
        </li>
      } @empty {
        <li>Personne</li>
      }
    </ul>
    @if (sentAt() && groups().length > 0) {
      <p class="ae-small ae-muted" role="status">
        @if (urgent()) {
          Les messages partent tout de suite.
        } @else {
          Les messages partiront {{ sentAt() }}.
        }
      </p>
      <ae-checkbox
        label="C’est urgent, prévenir maintenant"
        [(value)]="urgent"
      />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-notify' },
})
export class AeNotifyBlock {
  readonly groups = input.required<NotifiedGroup[]>();
  /** During the quiet hours only: when the messages leave, for example "demain à 7 h" */
  readonly sentAt = input<string>();
  readonly urgent = model(false);

  protected people(count: number) {
    return plural(count, 'personne');
  }
}
