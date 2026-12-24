import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

/**
 * Holds the place of something that is loading.
 */
@Component({
  selector: 'ae-skeleton',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-skeleton',
    'aria-hidden': 'true',
    '[style.width]': 'width()',
    '[style.height]': 'height()',
    '[style.border-radius]': "circle() ? 'var(--radius-pill)' : null",
  },
})
export class AeSkeleton {
  readonly width = input('100%');
  readonly height = input('1rem');
  readonly circle = input(false, { transform: booleanAttribute });
}

/**
 * Lines of a text or of a list that is loading. The last one is shorter.
 */
@Component({
  selector: 'ae-skeleton-rows',
  imports: [AeSkeleton],
  template: `
    @for (width of widths(); track $index) {
      <ae-skeleton height="0.875rem" [width]="width" />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-stack', 'aria-busy': 'true' },
})
export class AeSkeletonRows {
  readonly rows = input(3);

  protected readonly widths = computed(() =>
    Array.from({ length: this.rows() }, (_, row) =>
      row === this.rows() - 1 ? '58%' : '100%',
    ),
  );
}
