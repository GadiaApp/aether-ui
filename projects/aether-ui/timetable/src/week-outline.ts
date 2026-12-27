import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';
import { AeIcon } from '@gadia/aether-ui';

export interface OutlineBlock {
  /** Hours of the day, for example 8.5 */
  from: number;
  to: number;
  /** For example "8 h à 8 h 55" */
  text: string;
  /** A break or a meal, instead of a lesson */
  rest?: boolean;
}

export interface OutlineDay {
  label: string;
  /** Said instead of the blocks, for example "8 cours, de 8 h à 17 h" */
  summary: string;
  blocks: OutlineBlock[];
  /** Under the blocks, for example "Après-midi fermé" */
  note?: string;
  /** Something has to be corrected on this day */
  problem?: boolean;
}

/** Height of an hour, in pixels: a break of a quarter of an hour can still be read */
const HOUR = 64;

/**
 * The hours of each day of a usual week, side by side. Pressing a day chooses it.
 */
@Component({
  selector: 'ae-week-outline',
  imports: [AeIcon],
  template: `
    @for (day of days(); track $index) {
      <button
        type="button"
        class="ae-outline__day"
        [attr.aria-pressed]="$index === chosen()"
        (click)="chosen.set($index)"
      >
        <span class="ae-outline__name">
          <strong class="ae-ui">{{ day.label }}</strong>
          @if (day.problem) {
            <ae-icon size="sm" weight="fill" name="warning-circle" />
          }
        </span>
        <span class="ae-sr"
          >{{ day.summary }}{{ day.problem ? ', à corriger' : '' }}</span
        >
        <span
          class="ae-outline__blocks"
          aria-hidden="true"
          [style.height.px]="height()"
        >
          @for (block of day.blocks; track $index) {
            <span
              class="ae-outline__block ae-num"
              [class.is-rest]="block.rest"
              [style.top.px]="(block.from - start()) * hour"
              [style.height.px]="
                (block.to - block.from) * hour - (block.rest ? 0 : 3)
              "
              >{{ block.text }}</span
            >
          }
        </span>
        @if (day.note) {
          <span class="ae-small ae-muted">{{ day.note }}</span>
        }
      </button>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-outline',
    role: 'group',
    '[attr.aria-label]': 'label()',
  },
})
export class AeWeekOutline {
  readonly label = input('Choisir un jour');
  readonly days = input.required<OutlineDay[]>();
  /** Which day is chosen, from 0 */
  readonly chosen = model(0);

  protected readonly hour = HOUR;
  private readonly blocks = computed(() =>
    this.days().flatMap((day) => day.blocks),
  );
  protected readonly start = computed(() =>
    Math.min(...this.blocks().map(({ from }) => from)),
  );
  protected readonly height = computed(() => {
    const end = Math.max(...this.blocks().map(({ to }) => to));
    return this.blocks().length ? (end - this.start()) * HOUR : 0;
  });
}
