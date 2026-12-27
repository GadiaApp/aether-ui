import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { AeIcon } from '@gadia/aether-ui';

const SECONDS_PER_LETTER = 0.26;
const LEAST_SECONDS = 12;

/**
 * Message in the header of a screen. It stays still when it fits. Otherwise it goes by slowly, with
 * a stop at its start. An invisible copy on one line is measured: the text itself can be on two.
 */
@Component({
  selector: 'ae-display-ticker',
  imports: [AeIcon],
  template: `
    <ae-icon weight="fill" name="megaphone" />
    <span #box class="ae-ticker__box" [class.is-long]="long()">
      <span #ruler class="ae-ticker__ruler" aria-hidden="true">{{
        text()
      }}</span>
      <span class="ae-ticker__run" [style.animation-duration]="seconds() + 's'">
        <span>{{ text() }}</span>
        @if (long()) {
          <span aria-hidden="true">{{ text() }}</span>
        }
      </span>
    </span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-ticker' },
})
export class AeDisplayTicker {
  readonly text = input.required<string>();
  /** Seconds needed to see it whole. 0 when it does not move */
  readonly reading = output<number>();

  protected readonly long = signal(false);
  protected readonly seconds = computed(() =>
    Math.max(
      LEAST_SECONDS,
      Math.round(this.text().length * SECONDS_PER_LETTER),
    ),
  );
  private readonly box = viewChild.required<ElementRef<HTMLElement>>('box');
  private readonly ruler = viewChild.required<ElementRef<HTMLElement>>('ruler');

  constructor() {
    const destroyed = inject(DestroyRef);
    afterNextRender(() => {
      const box = this.box().nativeElement;
      const ruler = this.ruler().nativeElement;
      const observer = new ResizeObserver(() =>
        this.long.set(ruler.offsetWidth > box.clientWidth + 1),
      );
      observer.observe(box);
      observer.observe(ruler);
      destroyed.onDestroy(() => observer.disconnect());
    });
    effect(() => this.reading.emit(this.long() ? this.seconds() : 0));
  }
}
