import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';

import { nextId } from '../shared/ids';

const KEYS = [' ', 'Enter'];

/**
 * Button to keep pressed, for a serious action that must never start by mistake. A click does
 * nothing, and releasing too early cancels. For anything else, use aeButton and a window.
 */
@Component({
  selector: 'ae-hold-button',
  template: `
    <button
      type="button"
      class="ae-hold"
      [class.is-holding]="holding()"
      [style.--hold-time]="seconds() + 's'"
      [disabled]="disabled()"
      [attr.aria-describedby]="hintId"
      (pointerdown)="press($event)"
      (pointerup)="release()"
      (pointerleave)="release()"
      (pointercancel)="release()"
      (blur)="release()"
      (contextmenu)="$event.preventDefault()"
      (keydown)="pressKey($event)"
      (keyup)="releaseKey($event)"
    >
      <span class="ae-hold__label"
        >Garder appuyé {{ seconds() }} secondes pour {{ action() }}</span
      >
    </button>
    <p class="ae-small ae-muted" [id]="hintId">
      Si vous relâchez avant, rien ne part. Au clavier, gardez la touche Espace
      appuyée.
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-holdfield' },
})
export class AeHoldButton {
  /** Verb after "pour", for example "déclencher" */
  readonly action = input.required<string>();
  readonly seconds = input(2);
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Kept pressed until the end */
  readonly held = output<void>();

  protected readonly holding = signal(false);
  protected readonly hintId = nextId('ae-hold');
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
    effect(() => {
      if (this.disabled()) this.release();
    });
  }

  protected press({ button }: PointerEvent) {
    if (button === 0) this.start();
  }

  protected pressKey(event: KeyboardEvent) {
    if (!KEYS.includes(event.key)) return;
    event.preventDefault();
    if (!event.repeat) this.start();
  }

  protected releaseKey(event: KeyboardEvent) {
    if (!KEYS.includes(event.key)) return;
    event.preventDefault();
    this.release();
  }

  protected release() {
    clearTimeout(this.timer);
    this.holding.set(false);
  }

  private start() {
    this.release();
    this.holding.set(true);
    this.timer = setTimeout(() => {
      this.release();
      this.held.emit();
    }, this.seconds() * 1000);
  }
}
