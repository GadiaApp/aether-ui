import {
  ChangeDetectionStrategy,
  Component,
  contentChild,
  Directive,
  effect,
  ElementRef,
  input,
  model,
  viewChild,
} from '@angular/core';

import { AeIconButton } from '../core/button';
import { nextId } from '../shared/ids';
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
  protected readonly footer = contentChild(AeFooter);
  private readonly dialog =
    viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private pressedOutside = false;

  constructor() {
    effect(() => {
      const element = this.dialog().nativeElement;
      if (this.open() === element.open) return;
      if (!this.open()) element.close();
      else if (this.modal) element.showModal();
      else element.show();
    });
  }

  close() {
    this.open.set(false);
  }

  protected cancel(event: Event) {
    if (event.target !== this.dialog().nativeElement) return;
    if (!this.dismissible()) event.preventDefault();
  }

  protected press(event: Event) {
    this.pressedOutside = event.target === this.dialog().nativeElement;
  }

  /**
   * A text selected inside and released outside must not close the window
   */
  protected release(event: Event) {
    const outside =
      this.pressedOutside && event.target === this.dialog().nativeElement;
    if (outside && this.dismissible()) this.close();
  }
}

/**
 * Window that waits for an answer. On a phone, it comes from the bottom.
 */
@Component({
  selector: 'ae-modal',
  imports: [AeIconButton],
  template: `
    <dialog
      #dialog
      class="ae-modal"
      [style.--ae-modal-width]="width()"
      [attr.aria-labelledby]="titleId"
      [attr.aria-describedby]="description() ? titleId + '-text' : null"
      (close)="close()"
      (cancel)="cancel($event)"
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
      (close)="close()"
      (cancel)="cancel($event)"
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
      (close)="close()"
      (keydown.escape)="close()"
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
