import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';

import { AeAppearance } from '../core/appearance';
import { AeIconButton } from '../core/button';

/**
 * Main menu of a narrow screen: a button, and a window that comes from the left. Following a link
 * closes it. The browser keeps the focus inside, then gives it back to the button.
 */
@Component({
  selector: 'ae-menu-drawer',
  imports: [AeIconButton],
  template: `
    <button
      aeIconButton
      icon="list"
      aria-haspopup="dialog"
      [label]="openLabel()"
      (click)="open()"
    ></button>
    <dialog
      #drawer
      class="ae-drawer"
      [attr.aria-label]="label()"
      (click)="closeFrom($event)"
    >
      <div class="ae-drawer__content">
        <button
          aeIconButton
          icon="x"
          label="Fermer le menu"
          (click)="close()"
        ></button>
        <ng-content />
      </div>
    </dialog>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:resize)': 'closeWhenHidden()' },
})
export class AeMenuDrawer {
  readonly label = input('Menu');
  readonly openLabel = input('Ouvrir le menu');

  private readonly drawer =
    viewChild.required<ElementRef<HTMLDialogElement>>('drawer');

  open() {
    this.drawer().nativeElement.showModal();
  }

  close() {
    this.drawer().nativeElement.close();
  }

  /** A click on the dark part belongs to the window itself */
  protected closeFrom({ target }: Event) {
    const isOutside = target === this.drawer().nativeElement;
    if (isOutside || (target as Element).closest('a')) this.close();
  }

  /** A wider screen can hide the drawer, which would keep the page blocked */
  protected closeWhenHidden() {
    const { nativeElement } = this.drawer();
    if (nativeElement.open && !nativeElement.checkVisibility()) this.close();
  }
}

/**
 * Goes from light to dark and back.
 */
@Component({
  selector: 'ae-theme-button',
  imports: [AeIconButton],
  template: `
    <button
      aeIconButton
      [icon]="isDark() ? 'sun' : 'moon'"
      [label]="isDark() ? 'Passer au thème clair' : 'Passer au thème sombre'"
      (click)="appearance.theme.set(isDark() ? 'light' : 'dark')"
    ></button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AeThemeButton {
  protected readonly appearance = inject(AeAppearance);
  private readonly device = matchMedia('(prefers-color-scheme: dark)');
  private readonly isDeviceDark = signal(this.device.matches);
  protected readonly isDark = computed(() => {
    const theme = this.appearance.theme();
    return theme === 'system' ? this.isDeviceDark() : theme === 'dark';
  });

  constructor() {
    const follow = () => this.isDeviceDark.set(this.device.matches);
    this.device.addEventListener('change', follow);
    inject(DestroyRef).onDestroy(() =>
      this.device.removeEventListener('change', follow),
    );
  }
}
