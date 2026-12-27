import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';

import { AeIcon } from '../core/icon';

/**
 * Answer among a few that needs more than a hint: a card, with anything under its heading. Cards with
 * the same name go together: put them in a fieldset with a legend.
 */
@Component({
  selector: 'ae-choice-card',
  imports: [AeIcon],
  template: `
    <label class="ae-check" [class.is-checked]="isChosen()">
      <input
        type="radio"
        class="ae-sr"
        [name]="name()"
        [value]="value()"
        [checked]="isChosen()"
        (change)="chosen.set(value())"
      />
      <span class="ae-check__box ae-check__box--round"
        ><ae-icon name="check" size="sm"
      /></span>
      <span class="ae-heading">{{ heading() }}</span>
      <ng-content select="ae-badge" />
    </label>
    <div class="ae-choicecard__body" [hidden]="folded() && !isChosen()">
      <ng-content />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-card ae-choicecard',
    '[class.is-chosen]': 'isChosen()',
  },
})
export class AeChoiceCard<T extends string = string> {
  readonly name = input.required<string>();
  readonly value = input.required<T>();
  readonly heading = input.required<string>();
  /** Only shows the content of the chosen card */
  readonly folded = input(false, { transform: booleanAttribute });
  /** Value of the chosen card, the same for all of them */
  readonly chosen = model<T | null>(null);

  protected readonly isChosen = computed(() => this.chosen() === this.value());
}
