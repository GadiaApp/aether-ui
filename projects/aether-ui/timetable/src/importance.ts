import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';
import {
  ɵnextId as nextId,
  ɵprovideValueAccessor as provideValueAccessor,
  ɵValueControl as ValueControl,
} from '@gadia/aether-ui';

export type Importance = 'none' | 'little' | 'medium' | 'high' | 'highest';

interface Level {
  value: Importance;
  short: string;
  full: string;
}

const NONE: Level = { value: 'none', short: 'Aucune', full: 'sans importance' };
const LEVELS: Level[] = [
  { value: 'little', short: 'Peu', full: 'peu important' },
  { value: 'medium', short: 'Moyen', full: 'moyennement important' },
  { value: 'high', short: 'Important', full: 'important' },
  { value: 'highest', short: 'Très', full: 'très important' },
];

/**
 * How much a wish matters, in words: a number would mean nothing to the person who chooses.
 */
@Component({
  selector: 'ae-importance-scale',
  template: `
    <span class="ae-ui ae-importance__label" [id]="name">{{ label() }}</span>
    <div class="ae-segment" role="radiogroup" [attr.aria-labelledby]="name">
      @for (level of levels(); track level.value) {
        <label
          class="ae-segment__item"
          [class.is-selected]="level.value === value()"
          [class.is-disabled]="isDisabled()"
        >
          <input
            #control
            type="radio"
            class="ae-sr"
            [name]="name"
            [checked]="level.value === value()"
            [disabled]="isDisabled()"
            [attr.aria-label]="level.full"
            (change)="change(level.value)"
          />
          {{ level.short }}
        </label>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(() => AeImportanceScale)],
  host: { class: 'ae-importance' },
})
export class AeImportanceScale extends ValueControl<Importance> {
  readonly value = model<Importance>('medium');
  readonly label = input.required<string>();

  /** Lets the person say that it does not matter at all */
  readonly optional = input(false, { transform: booleanAttribute });

  protected readonly levels = computed(() =>
    this.optional() ? [NONE, ...LEVELS] : LEVELS,
  );
  protected readonly name = nextId('ae-importance');

  constructor() {
    super();
    this.mirror((control, index) => {
      control.checked = this.levels()[index]?.value === this.value();
    });
  }
}
