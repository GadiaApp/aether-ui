import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  inject,
  input,
  model,
  output,
} from '@angular/core';

import { AeKbd } from '../core/kbd';
import { AeCheckbox } from '../forms/choices';

const WRITES =
  'textarea, select, [contenteditable]:not([contenteditable="false"]), ' +
  'input:not([type="checkbox"], [type="radio"], [type="button"], [type="submit"])';
const ACTS = 'a[href], button, summary';

/**
 * Part of a page where single keys do something, only while the focus is inside. It leaves out the
 * keys typed in a field, those of the browser, and those that press a button. The page calls
 * "preventDefault" on the keys that it uses.
 */
@Directive({
  selector: '[aeShortcutZone]',
  exportAs: 'aeShortcutZone',
  host: {
    class: 'ae-shortcutzone',
    tabindex: '-1',
    '(keydown)': 'read($event)',
  },
})
export class AeShortcutZone {
  readonly active = input(true, {
    alias: 'aeShortcutZone',
    transform: booleanAttribute,
  });
  readonly shortcut = output<KeyboardEvent>();

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  /** To call when what had the focus has gone */
  focus() {
    this.host.focus({ preventScroll: true });
  }

  protected read(event: KeyboardEvent) {
    const isForBrowser = event.ctrlKey || event.metaKey || event.altKey;
    if (!this.active() || isForBrowser || event.defaultPrevented) return;
    if (event.repeat || event.isComposing) return;
    const target = event.target as HTMLElement;
    const presses = event.key === 'Enter' || event.key === ' ';
    if (target.closest(WRITES) || (presses && target.closest(ACTS))) return;
    this.shortcut.emit(event);
  }
}

export interface Shortcut {
  /** As they are written on the keyboard, for example "Entrée" */
  keys: string[];
  /** The first key to the last one, for example 1 to 0 */
  range?: boolean;
  label: string;
}

/**
 * What the keys of a page do, and a box to stop them. It only says it: see aeShortcutZone.
 */
@Component({
  selector: 'ae-shortcut-bar',
  imports: [AeCheckbox, AeKbd],
  template: `
    @if (active()) {
      <ul class="ae-shortcuts__list" [attr.aria-label]="label()">
        @for (shortcut of shortcuts(); track shortcut.label) {
          <li class="ae-ui">
            @for (key of shortcut.keys; track key; let isFirst = $first) {
              @if (!isFirst) {
                <span>{{ shortcut.range ? 'à' : 'ou' }}</span>
              }
              &ngsp;<kbd aeKbd>{{ key }}</kbd>&ngsp;
            }
            <span>{{ shortcut.label }}</span>
          </li>
        }
      </ul>
    }
    <ae-checkbox
      class="ae-shortcuts__switch"
      label="Touches actives"
      [(value)]="active"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-card ae-shortcuts' },
})
export class AeShortcutBar {
  readonly shortcuts = input.required<Shortcut[]>();
  readonly label = input('Touches du clavier');
  readonly active = model(true);
}
