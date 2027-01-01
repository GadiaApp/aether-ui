import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';

import { AeIcon } from '../core/icon';
import { provideValueAccessor, ValueControl } from './value-control';

export interface Tile<T = string> {
  value: T;
  label: string;
  /** How many things have this value */
  count?: number;
}

/**
 * Several short answers, each on a tile to press. With "most", the others wait once enough are
 * chosen. For answers that need a hint, use ae-checkbox-group.
 */
@Component({
  selector: 'ae-toggle-tiles',
  imports: [AeIcon],
  template: `
    <div class="ae-row-between">
      <span class="ae-label" aria-hidden="true">{{ label() }}</span>
      @if (most(); as most) {
        <span class="ae-ui ae-num" role="status"
          >{{ value().length }} sur {{ most }}</span
        >
      }
    </div>
    <div class="ae-tiles__list">
      @for (tile of shown(); track tile.value) {
        <button
          type="button"
          class="ae-btn ae-btn--secondary ae-btn--sm"
          [class.is-disabled]="tile.isWaiting"
          [disabled]="tile.isWaiting"
          [attr.aria-pressed]="tile.state"
          (click)="toggle(tile.value)"
        >
          @if (tile.state !== 'false') {
            <ae-icon
              size="sm"
              weight="bold"
              [name]="tile.state === 'mixed' ? 'minus' : 'check'"
            />
          }
          {{ tile.label }}
          @if (tile.count !== undefined) {
            &ngsp;<span class="ae-num ae-muted">{{ tile.count }}</span>
          }
        </button>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(() => AeToggleTiles)],
  host: {
    class: 'ae-tiles',
    role: 'group',
    '[attr.aria-label]': 'label()',
  },
})
export class AeToggleTiles<T = string> extends ValueControl<T[]> {
  readonly value = model<T[]>([]);
  readonly label = input.required<string>();
  readonly tiles = input.required<Tile<T>[]>();
  /** Values that only some of the edited things have. Pressing one gives it to all of them */
  readonly mixed = input<T[]>([]);
  readonly most = input<number>();

  protected readonly shown = computed(() => {
    const [value, most] = [this.value(), this.most()];
    const isFull = most !== undefined && value.length >= most;
    return this.tiles().map((tile) => {
      const isChosen = value.includes(tile.value);
      const isMixed = !isChosen && this.mixed().includes(tile.value);
      return {
        ...tile,
        state: isMixed ? 'mixed' : String(isChosen),
        isWaiting: this.isDisabled() || (isFull && !isChosen),
      };
    });
  });

  protected toggle(one: T) {
    const value = this.value();
    this.change(
      value.includes(one)
        ? value.filter((other) => other !== one)
        : [...value, one],
    );
  }
}
