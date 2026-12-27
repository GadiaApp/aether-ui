import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  input,
} from '@angular/core';
import { AeIcon } from '@gadia/aether-ui';

/**
 * Marks the grid of today, in a comparison.
 */
@Directive({ selector: '[aeBefore]' })
export class AeBefore {}

/**
 * Marks the grid that is proposed, in a comparison.
 */
@Directive({ selector: '[aeAfter]' })
export class AeAfter {}

/**
 * Two grids side by side. A lesson that moves or that is new has a mark, "moving" or "added", in
 * both grids. On a small screen, each one scrolls by itself.
 */
@Component({
  selector: 'ae-grid-compare',
  imports: [AeIcon],
  template: `
    <div class="ae-compare__grids">
      <section>
        <h3 class="ae-compare__title">{{ before() }}</h3>
        <div
          class="ae-compare__scroll"
          role="region"
          tabindex="0"
          [attr.aria-label]="before()"
        >
          <ng-content select="[aeBefore]" />
        </div>
      </section>
      <section>
        <h3 class="ae-compare__title">{{ after() }}</h3>
        <div
          class="ae-compare__scroll"
          role="region"
          tabindex="0"
          [attr.aria-label]="after()"
        >
          <ng-content select="[aeAfter]" />
        </div>
      </section>
    </div>
    <p class="ae-compare__legend">
      <span
        ><ae-icon size="sm" weight="bold" name="swap" />Séance qui change de
        place</span
      >
      <span
        ><ae-icon size="sm" weight="bold" name="plus" />Séance nouvelle</span
      >
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-compare' },
})
export class AeGridCompare {
  readonly before = input('Grille actuelle');
  readonly after = input('Proposition');
}
