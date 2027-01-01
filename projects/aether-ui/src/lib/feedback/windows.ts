import {
  ChangeDetectionStrategy,
  Component,
  contentChild,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  model,
  untracked,
  viewChild,
} from '@angular/core';

import { AeIconButton } from '../core/button';
import { nextId } from '../shared/ids';
import { addWindow, removeWindow } from '../shared/open-windows';
import { AeFooter } from '../shared/slots';

/**
 * Window of the browser: it keeps the focus inside, stays above the page and gives the focus
 * back when it closes.
 */
@Directive()
export abstract class DialogWindow {
  readonly open = model(false);
  readonly heading = input.required<string>();
  readonly dismissible = input(true);

  protected readonly modal: boolean = true;
  protected readonly titleId = nextId('ae-window');
  protected readonly footer = contentChild(AeFooter, {
    descendants: false,
  });
  private readonly dialog =
    viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private opener: Element | null = null;
  private pressedOutside = false;

  constructor() {
    effect(() => {
      const element = this.dialog().nativeElement;
      const open = this.open();
      untracked(() => this.follow(element, open));
    });
    inject(DestroyRef).onDestroy(() => this.leave());
  }

  close() {
    this.open.set(false);
  }

  /**
   * The browser tells the end of a closing a little later: the window may be open again
   */
  protected ended() {
    if (!this.dialog().nativeElement.open) this.close();
  }

  protected cancel(event: Event) {
    if (event.target !== this.dialog().nativeElement) return;
    if (!this.dismissible()) event.preventDefault();
  }

  /**
   * A browser lets Escape close any window after a few tries, unless the key itself is stopped
   */
  protected escape(event: Event) {
    if (!this.dismissible() && !this.hasOpenPart()) event.preventDefault();
  }

  /** Whether Escape is for a menu or a window opened inside this one */
  protected hasOpenPart() {
    const { nativeElement } = this.dialog();
    const parts = 'dialog[open], :popover-open:not(.ae-toaster)';
    return nativeElement.querySelector(parts) !== null;
  }

  protected press(event: MouseEvent) {
    this.pressedOutside = this.isOutside(event);
  }

  /**
   * A text selected inside and released outside must not close the window
   */
  protected release(event: MouseEvent) {
    const outside = this.pressedOutside && this.isOutside(event);
    if (outside && this.dismissible()) this.close();
  }

  private follow(element: HTMLDialogElement, open: boolean) {
    if (!open) removeWindow(element);
    if (open === element.open) return;
    if (!open) {
      element.close();
      this.giveFocusBack();
      return;
    }
    this.opener = document.activeElement;
    if (this.modal) {
      element.showModal();
      addWindow(element);
    } else element.show();
  }

  /**
   * The browser gives the focus back when a window closes, not when it is removed while open
   */
  private leave() {
    const { nativeElement } = this.dialog();
    removeWindow(nativeElement);
    if (nativeElement.open) this.giveFocusBack();
  }

  /**
   * The browser forgets it when what had the focus goes away before the window, as in a panel that
   * shows one thing at a time
   */
  private giveFocusBack() {
    const lost = [null, document.body].includes(
      document.activeElement as HTMLElement | null,
    );
    if (lost) (this.opener as HTMLElement | null)?.focus();
  }

  private isOutside({ target, clientX, clientY }: MouseEvent) {
    const { nativeElement } = this.dialog();
    if (target !== nativeElement) return false;
    const { left, right, top, bottom } = nativeElement.getBoundingClientRect();
    const inside =
      clientX >= left &&
      clientX <= right &&
      clientY >= top &&
      clientY <= bottom;
    return !inside;
  }
}

/**
 * Window that waits for an answer. On a phone, it comes from the bottom. On the side, it takes the
 * whole height, for a long form next to its list, and the whole page of a phone.
 */
@Component({
  selector: 'ae-modal',
  imports: [AeIconButton],
  template: `
    <dialog
      #dialog
      class="ae-modal"
      [class.ae-modal--side]="placement() === 'side'"
      [style.--ae-modal-width]="width()"
      [attr.aria-labelledby]="titleId"
      [attr.aria-describedby]="description() ? titleId + '-text' : null"
      (close)="ended()"
      [attr.closedby]="dismissible() ? null : 'none'"
      (cancel)="cancel($event)"
      (keydown.escape)="escape($event)"
      (pointerdown)="press($event)"
      (click)="release($event)"
    >
      <div class="ae-modal__head">
        <div class="ae-modal__titles">
          <h2 class="ae-modal__title" [id]="titleId">{{ heading() }}</h2>
          @if (description()) {
            <p class="ae-small ae-subtle" [id]="titleId + '-text'">
              {{ description() }}
            </p>
          }
        </div>
        @if (dismissible()) {
          <button
            aeIconButton
            size="sm"
            icon="x"
            label="Fermer"
            (click)="close()"
          ></button>
        }
      </div>
      <div class="ae-modal__body"><ng-content /></div>
      @if (footer()) {
        <div class="ae-modal__foot"><ng-content select="[aeFooter]" /></div>
      }
    </dialog>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AeModal extends DialogWindow {
  readonly description = input<string>();
  readonly width = input<string>();
  readonly placement = input<'center' | 'side'>('center');
}

/**
 * Choices or filters that come from the bottom, on a phone.
 */
@Component({
  selector: 'ae-sheet',
  template: `
    <dialog
      #dialog
      class="ae-sheet"
      [attr.aria-labelledby]="titleId"
      (close)="ended()"
      [attr.closedby]="dismissible() ? null : 'none'"
      (cancel)="cancel($event)"
      (keydown.escape)="escape($event)"
      (pointerdown)="press($event)"
      (click)="release($event)"
    >
      <span class="ae-sheet__grab"></span>
      <h2 class="ae-card__title" [id]="titleId">{{ heading() }}</h2>
      <ng-content />
      @if (footer()) {
        <div class="ae-row"><ng-content select="[aeFooter]" /></div>
      }
    </dialog>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AeSheet extends DialogWindow {}

/**
 * Details of one line, next to a list that stays usable.
 */
@Component({
  selector: 'ae-side-panel',
  imports: [AeIconButton],
  template: `
    <dialog
      #dialog
      class="ae-panel"
      [attr.aria-labelledby]="titleId"
      (close)="ended()"
      (keydown.escape)="hasOpenPart() || close()"
    >
      <div class="ae-modal__head">
        <div class="ae-modal__titles">
          <h2 class="ae-modal__title" [id]="titleId">{{ heading() }}</h2>
          @if (subtitle()) {
            <p class="ae-small ae-subtle">{{ subtitle() }}</p>
          }
        </div>
        <button
          aeIconButton
          size="sm"
          icon="x"
          label="Fermer"
          (click)="close()"
        ></button>
      </div>
      <div class="ae-modal__body ae-panel__body"><ng-content /></div>
      @if (footer()) {
        <div class="ae-modal__foot"><ng-content select="[aeFooter]" /></div>
      }
    </dialog>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AeSidePanel extends DialogWindow {
  readonly subtitle = input<string>();
  protected override readonly modal = false;
}
