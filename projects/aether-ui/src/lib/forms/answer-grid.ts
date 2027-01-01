import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';

import { AeIcon } from '../core/icon';
import { AeKbd } from '../core/kbd';
import { digitOf } from '../shared/keyboard';
import { provideValueAccessor, ValueControl } from './value-control';

/** The keys 1 to 9, then 0 for the tenth answer */
const MOST_KEYS = 10;

export interface GridAnswer<T = string> {
  value: T;
  label: string;
}

/**
 * Boxes to tick in the order of a sheet of paper, one column after the other. A doubtful one says
 * so until somebody decides. With "keys", each of the first ten answers shows its digit: the page
 * gives the keys that it receives to "press".
 */
@Component({
  selector: 'ae-answer-grid',
  imports: [AeIcon, AeKbd],
  template: `
    @for (answer of shown(); track answer.value) {
      <label
        class="ae-check ae-answers__one"
        [class.is-checked]="answer.isChosen"
        [class.is-doubtful]="answer.isDoubtful"
        [class.is-disabled]="isDisabled()"
      >
        <input
          #control
          type="checkbox"
          class="ae-sr"
          [checked]="answer.isChosen"
          [disabled]="isDisabled()"
          [attr.aria-keyshortcuts]="answer.key"
          (change)="toggle(answer.value)"
        />
        @if (answer.key) {
          <kbd aeKbd aria-hidden="true">{{ answer.key }}</kbd>
        }
        <span class="ae-check__box"
          ><ae-icon name="check" size="sm" weight="bold"
        /></span>
        <span class="ae-check__text">
          <span class="ae-check__label">{{ answer.label }}</span>
          @if (answer.isDoubtful) {
            &ngsp;<span class="ae-small ae-strong ae-answers__doubt"
              ><ae-icon name="question" size="sm" weight="fill" />{{
                doubt()
              }}</span
            >
          }
        </span>
      </label>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(() => AeAnswerGrid)],
  host: {
    class: 'ae-answers',
    role: 'group',
    '[attr.aria-label]': 'label()',
    '[style.--ae-answers-columns]': 'columns()',
    '[style.--ae-answers-rows]': 'rows()',
  },
})
export class AeAnswerGrid<T = string> extends ValueControl<T[]> {
  /** Always in the order of the answers */
  readonly value = model<T[]>([]);
  readonly label = input.required<string>();
  readonly answers = input.required<GridAnswer<T>[]>();
  readonly doubtful = input<T[]>([]);
  /** What a doubtful answer says */
  readonly doubt = input('Douteuse, décidez');
  /** One column under the other on a phone */
  readonly columns = input(2);
  readonly keys = input(false, { transform: booleanAttribute });

  protected readonly rows = computed(() =>
    Math.ceil(this.answers().length / this.columns()),
  );
  protected readonly shown = computed(() =>
    this.answers().map((answer, index) => ({
      ...answer,
      isChosen: this.value().includes(answer.value),
      isDoubtful: this.doubtful().includes(answer.value),
      key:
        this.keys() && index < MOST_KEYS
          ? String((index + 1) % MOST_KEYS)
          : null,
    })),
  );

  constructor() {
    super();
    this.mirror((control, index) => {
      control.checked = this.shown()[index]?.isChosen ?? false;
    });
  }

  /** Ticks or clears the answer of a digit, and says whether the key was one of them */
  press(event: KeyboardEvent): boolean {
    const digit = digitOf(event);
    if (!this.keys() || this.isDisabled() || digit === undefined) return false;
    const answer = this.answers()[(digit + MOST_KEYS - 1) % MOST_KEYS];
    if (!answer) return false;
    this.toggle(answer.value);
    return true;
  }

  protected toggle(one: T) {
    const before = this.value();
    const isKept = (value: T) => before.includes(value) !== (value === one);
    this.change(
      this.answers()
        .map(({ value }) => value)
        .filter(isKept),
    );
  }
}
