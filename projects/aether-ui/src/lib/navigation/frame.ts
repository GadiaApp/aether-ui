import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  input,
} from '@angular/core';

import { AeAvatar } from '../core/avatar';
import { AeIcon } from '../core/icon';

/**
 * First link of a page, only visible with the keyboard: it jumps over the menu.
 */
@Directive({
  selector: 'a[aeSkipLink]',
  host: {
    class: 'ae-skip',
    '[attr.href]': "'#' + aeSkipLink().id",
    '(click)': '$event.preventDefault(); aeSkipLink().focus()',
  },
})
export class AeSkipLink {
  /** What holds the content, with an id and tabindex="-1" */
  readonly aeSkipLink = input.required<HTMLElement>();
}

/**
 * Main menu that stays on the left of a computer while the page scrolls. A phone hides it: put the
 * same menu in ae-menu-drawer.
 */
@Directive({ selector: '[aeMenuColumn]', host: { class: 'ae-menucolumn' } })
export class AeMenuColumn {}

/**
 * Bar that stays above the content while the page scrolls. What takes the focus stops below it.
 */
@Directive({
  selector: 'header[aeStickyBar]',
  host: { class: 'ae-topbar ae-topbar--sticky' },
})
export class AeStickyBar {}

/**
 * Opens the menu of the person who is signed in. A phone only shows the initials.
 */
@Component({
  selector: 'button[aePersonButton]',
  imports: [AeAvatar, AeIcon],
  template: `
    <ae-avatar decorative [name]="name()" />
    <span class="ae-sr">Menu de&ngsp;</span>
    <span class="ae-personbutton__name">{{ name() }}</span>
    <ae-icon name="caret-down" size="sm" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-personbutton', type: 'button' },
})
export class AePersonButton {
  readonly name = input.required<string>();
}
