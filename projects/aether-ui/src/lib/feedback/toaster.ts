import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  inject,
  Injectable,
  signal,
} from '@angular/core';

import { AeButton, AeIconButton } from '../core/button';
import { AeIcon } from '../core/icon';
import { openWindows } from '../shared/open-windows';
import { MessageTone, TONE_ICONS } from './messages';

const VISIBLE_MS = 6000;

export interface ToastOptions {
  tone?: MessageTone;
  /** Usually a way to undo. The message then stays until it is closed. */
  action?: { label: string; run: () => void };
}

interface Toast extends ToastOptions {
  id: number;
  text: string;
  tone: MessageTone;
  timer?: ReturnType<typeof setTimeout>;
}

/**
 * Short messages about what has just been done. A danger or a message with an action does
 * not leave by itself.
 */
@Injectable({ providedIn: 'root' })
export class AeToaster {
  private readonly list = signal<Toast[]>([]);
  readonly toasts = this.list.asReadonly();
  private last = 0;
  private paused = false;

  show(text: string, { tone = 'success', action }: ToastOptions = {}) {
    const toast: Toast = { id: ++this.last, text, tone, action };
    this.list.update((toasts) => [...toasts, toast]);
    if (!this.paused) this.resume();
  }

  dismiss(id: number) {
    clearTimeout(this.list().find((toast) => toast.id === id)?.timer);
    this.list.update((toasts) => toasts.filter((toast) => toast.id !== id));
    if (this.list().length === 0) this.paused = false;
  }

  /** While the pointer or the focus is on a message, none leaves */
  pause() {
    this.paused = true;
    for (const toast of this.list()) {
      clearTimeout(toast.timer);
      toast.timer = undefined;
    }
  }

  resume() {
    this.paused = false;
    for (const toast of this.list()) {
      const stays = toast.action || toast.tone === 'danger' || toast.timer;
      if (stays) continue;
      toast.timer = setTimeout(() => this.dismiss(toast.id), VISIBLE_MS);
    }
  }
}

/**
 * Where the messages appear. Place it once, at the root of the application. It is always
 * there, even empty: screen readers only announce what changes in a region they know.
 * On a phone, they appear at the top: the buttons are at the bottom.
 */
@Component({
  selector: 'ae-toaster',
  imports: [AeButton, AeIcon, AeIconButton],
  template: `
    @for (toast of toaster.toasts(); track toast.id) {
      <div class="ae-toast ae-toast--{{ toast.tone }}">
        <ae-icon weight="fill" [name]="icons[toast.tone]" />
        <span class="ae-toast__text">{{ toast.text }}</span>
        @if (toast.action; as action) {
          <button
            aeButton
            variant="quiet"
            size="sm"
            (click)="action.run(); toaster.dismiss(toast.id)"
          >
            {{ action.label }}
          </button>
        }
        <button
          aeIconButton
          size="sm"
          icon="x"
          label="Fermer"
          (click)="toaster.dismiss(toast.id)"
        ></button>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-toaster',
    popover: 'manual',
    role: 'status',
    'aria-live': 'polite',
    'aria-atomic': 'false',
    '(pointerenter)': 'toaster.pause()',
    '(pointerleave)': 'toaster.resume()',
    '(focusin)': 'toaster.pause()',
    '(focusout)': 'toaster.resume()',
  },
})
export class AeToasterOutlet {
  protected readonly toaster = inject(AeToaster);
  protected readonly icons = TONE_ICONS;
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;

  private home?: ParentNode;

  constructor() {
    afterNextRender(() => {
      this.home = this.element.parentNode ?? undefined;
      this.rise(openWindows().at(-1));
    });
    effect(() => {
      this.toaster.toasts();
      this.rise(openWindows().at(-1));
    });
  }

  /**
   * Goes above everything. A window makes the rest of the page unusable: the messages must
   * then be inside it.
   */
  private rise(window: HTMLDialogElement | undefined) {
    if (!this.home) return;
    const parent = window ?? this.home;
    const stays = this.element.parentNode === parent;
    if (stays && this.element.contains(document.activeElement)) return;
    if (!stays) parent.append(this.element);
    if (this.element.matches(':popover-open')) this.element.hidePopover();
    if (this.element.isConnected) this.element.showPopover();
  }
}
