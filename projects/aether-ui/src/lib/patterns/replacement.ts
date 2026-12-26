import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';

import { AeBadge } from '../core/badge';
import { AeIcon } from '../core/icon';
import { AeCheckbox } from '../forms/choices';
import { subjectClass } from './subject';

/**
 * Lesson without its teacher or its room. Once decided, it says what was chosen and by whom. The
 * possible answers go in aeActions.
 */
@Component({
  selector: 'ae-lesson-to-fix',
  imports: [AeBadge],
  template: `
    <span class="ae-tofix__time">
      <strong>{{ time() }}</strong>
      @if (end()) {
        &ngsp;<span class="ae-small ae-muted">{{ end() }}</span>
      }
    </span>
    @if (!decision()) {
      <span class="ae-tofix__bar"></span>
    }
    <span class="ae-tofix__main">
      <span class="ae-ui">
        <strong>{{ subject() }}, {{ classroom() }}</strong>
        @if (decision()) {
          <span>&nbsp;: {{ decision() }}</span>
        }
      </span>
      @if (detail()) {
        &ngsp;<span class="ae-small ae-muted">{{ detail() }}</span>
      }
    </span>
    @if (urgency() && !decision()) {
      <ae-badge tone="warning" icon="clock">{{ urgency() }}</ae-badge>
    }
    <ng-content select="[aeActions]" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'classes()' },
})
export class AeLessonToFix {
  /** For example "10 h 05" */
  readonly time = input.required<string>();
  readonly end = input<string>();
  readonly subject = input.required<string>();
  readonly code = input<string>();
  /** Number of the colour, from 1 to 14, when the school has chosen one */
  readonly color = input<number>();
  readonly classroom = input.required<string>();
  /** Room and number of pupils or, once decided, who did it and when */
  readonly detail = input<string>();
  /** For example "Dans 20 minutes" */
  readonly urgency = input<string>();
  /** For example "Remplacé par Hélène Faure" */
  readonly decision = input<string>();

  protected readonly classes = computed(
    () =>
      `ae-tofix ${subjectClass(this.code() ?? this.subject(), this.color())}`,
  );
}

/**
 * Who will be told about a change. During the quiet hours, families see it later, unless it is
 * urgent.
 */
@Component({
  selector: 'ae-notify-block',
  imports: [AeCheckbox, AeIcon],
  template: `
    <span class="ae-notify__line">
      <ae-icon size="sm" name="users-three" />
      <span>Seront prévenus&nbsp;: <strong>{{ people() }}</strong>.</span>
    </span>
    @if (seenAt()) {
      <span class="ae-notify__line" role="status">
        <ae-icon size="sm" name="moon" />
        <span>
          @if (urgent()) {
            <strong>Les familles verront ce changement tout de suite.</strong>
          } @else {
            <strong>Les familles verront ce changement {{ seenAt() }}.</strong>
            Le soir et le week-end, chacun a droit à la déconnexion.
          }
        </span>
      </span>
      <ae-checkbox
        label="Urgent, le montrer tout de suite"
        [(value)]="urgent"
      />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-notify' },
})
export class AeNotifyBlock {
  /** Written as it is read, for example "30 élèves et 51 responsables" */
  readonly people = input.required<string>();
  /** During the quiet hours only, for example "lundi à 7 h" */
  readonly seenAt = input<string>();
  readonly urgent = model(false);
}
