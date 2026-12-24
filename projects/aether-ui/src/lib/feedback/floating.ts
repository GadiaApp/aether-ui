import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  contentChild,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  HostAttributeToken,
  inject,
  input,
  signal,
} from '@angular/core';

import { AeIcon } from '../core/icon';
import { IconName } from '../core/icon-name';
import { nextId } from '../shared/ids';
import { AeInput } from '../forms/input';
import { AeFooter } from '../shared/slots';

const GAP = 6;
const EDGE = 8;

/**
 * Places a box under its anchor, or above when there is no room, without leaving the screen
 */
export function placeNear(
  box: HTMLElement,
  anchor: HTMLElement,
  prefer: 'top' | 'bottom' = 'bottom',
  align: 'start' | 'center' = 'start',
) {
  const around = anchor.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = box;
  const above = around.top - GAP - height;
  const below = around.bottom + GAP;
  const fitsBelow = below + height <= innerHeight - EDGE;
  const fitsAbove = above >= EDGE;
  const useTop =
    prefer === 'top' ? fitsAbove || !fitsBelow : !fitsBelow && fitsAbove;
  const start =
    align === 'center' ? around.left + (around.width - width) / 2 : around.left;
  const left = Math.max(EDGE, Math.min(start, innerWidth - width - EDGE));
  Object.assign(box.style, {
    top: `${useTop ? above : below}px`,
    left: `${left}px`,
  });
}

/**
 * Box that opens next to a button. The browser closes it with Escape or a click elsewhere.
 */
@Directive({
  host: {
    popover: 'auto',
    '(toggle)': 'toggled($event)',
    '(window:resize)': 'place()',
  },
})
export abstract class FloatingPanel {
  readonly element: HTMLElement = inject(ElementRef).nativeElement;
  readonly isOpen = signal(false);
  abstract readonly kind: 'menu' | 'dialog';
  private anchor?: HTMLElement;
  private readonly follow = () => this.place();

  constructor() {
    inject(DestroyRef).onDestroy(() => this.watchScroll(false));
  }

  attach(anchor: HTMLElement) {
    this.anchor = anchor;
  }

  close() {
    this.element.hidePopover();
    this.anchor?.focus();
  }

  protected place() {
    if (this.anchor && this.element.matches(':popover-open')) {
      placeNear(this.element, this.anchor);
    }
  }

  protected toggled(event: Event) {
    if (event.target !== this.element) return;
    const open = (event as ToggleEvent).newState === 'open';
    this.isOpen.set(open);
    this.watchScroll(open);
    if (!open) return;
    this.place();
    this.element
      .querySelector<HTMLElement>('button, input, select, textarea, a[href]')
      ?.focus();
  }

  /** Any part of the page can scroll, and only the capture phase hears them all */
  private watchScroll(on: boolean) {
    document.removeEventListener('scroll', this.follow, { capture: true });
    if (!on) return;
    document.addEventListener('scroll', this.follow, {
      capture: true,
      passive: true,
    });
  }
}

/**
 * Button that opens a menu or a panel: <button [aePanelTrigger]="menu">.
 */
@Directive({
  selector: 'button[aePanelTrigger]',
  host: {
    '[attr.aria-haspopup]': 'aePanelTrigger().kind',
    '[attr.aria-expanded]': 'aePanelTrigger().isOpen()',
    '(click)': 'aePanelTrigger().attach(element)',
  },
})
export class AePanelTrigger {
  readonly aePanelTrigger = input.required<FloatingPanel>();
  protected readonly element: HTMLButtonElement =
    inject(ElementRef).nativeElement;

  constructor() {
    effect(() => {
      this.element.popoverTargetElement = this.aePanelTrigger().element;
    });
  }
}

/**
 * Line of a menu. A disabled line can still be reached and read.
 */
@Component({
  selector: 'button[aeMenuItem], a[aeMenuItem]',
  imports: [AeIcon],
  template: `
    @if (icon(); as name) {
      <ae-icon size="sm" [name]="name" />
    }
    <span><ng-content /></span>
    @if (shortcut()) {
      <span class="ae-menu__shortcut">{{ shortcut() }}</span>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-menu__item',
    role: 'menuitem',
    tabindex: '-1',
    '[class.ae-menu__item--danger]': 'danger()',
    '[attr.disabled]': 'null',
    '[attr.aria-disabled]': 'disabled() || null',
  },
})
export class AeMenuItem {
  readonly icon = input<IconName>();
  readonly shortcut = input<string>();
  readonly danger = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  constructor() {
    const element: HTMLElement = inject(ElementRef).nativeElement;
    const guard = (event: Event) => {
      if (!this.disabled()) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    element.addEventListener('click', guard, { capture: true });
  }
}

/**
 * Title of a part of a menu.
 */
@Directive({ selector: '[aeMenuLabel]', host: { class: 'ae-menu__label' } })
export class AeMenuLabel {}

/**
 * List of actions. Arrows, Home, End and the first letter move inside it.
 */
@Component({
  selector: 'ae-menu',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-menu',
    role: 'menu',
    '[attr.aria-label]': 'label()',
    '(keydown)': 'move($event)',
    '(click)': 'choose($event)',
  },
})
export class AeMenu extends FloatingPanel {
  readonly label = input.required<string>();
  readonly kind = 'menu';

  protected move(event: KeyboardEvent) {
    const items = [
      ...this.element.querySelectorAll<HTMLElement>('[role="menuitem"]'),
    ];
    const current = items.indexOf(document.activeElement as HTMLElement);
    const next = this.target(event, items, current);
    if (event.key === 'Tab') this.close();
    if (!next) return;
    event.preventDefault();
    next.focus();
  }

  protected choose(event: Event) {
    if ((event.target as Element).closest('[role="menuitem"]')) this.close();
  }

  private target(event: KeyboardEvent, items: HTMLElement[], current: number) {
    if (event.key === 'ArrowDown') return items[(current + 1) % items.length];
    if (event.key === 'ArrowUp') return items.at(current - 1);
    if (event.key === 'Home') return items[0];
    if (event.key === 'End') return items.at(-1);
    if (event.key.length !== 1 || event.ctrlKey || event.metaKey) return;
    const letter = event.key.toLocaleLowerCase('fr');
    return [...items.slice(current + 1), ...items.slice(0, current + 1)].find(
      ({ textContent }) =>
        textContent?.trim().toLocaleLowerCase('fr').startsWith(letter),
    );
  }
}

/**
 * Small form or explanation next to a button.
 */
@Component({
  selector: 'ae-popover',
  template: `
    <div class="ae-strong ae-ui" [id]="titleId">{{ heading() }}</div>
    <ng-content />
    @if (footer()) {
      <div class="ae-popover__foot"><ng-content select="[aeFooter]" /></div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-popover',
    role: 'dialog',
    '[attr.aria-labelledby]': 'titleId',
  },
})
export class AePopover extends FloatingPanel {
  readonly heading = input.required<string>();
  readonly kind = 'dialog';
  protected readonly titleId = nextId('ae-popover');
  protected readonly footer = contentChild(AeFooter, {
    descendants: false,
  });
}

/**
 * Short explanation of a control, on hover or on focus. Never the only place for something
 * that must be known: a phone does not show it.
 */
@Directive({
  selector: '[aeTooltip]',
  host: {
    '(pointerenter)': 'show()',
    '(pointerleave)': 'hide()',
    '(focusin)': 'focused()',
    '(focusout)': 'hide()',
    '(document:keydown.escape)': 'hide()',
  },
})
export class AeTooltip {
  readonly aeTooltip = input.required<string>();
  readonly placement = input<'top' | 'bottom'>('top');

  private readonly anchor: HTMLElement = inject(ElementRef).nativeElement;
  protected readonly bubble = document.createElement('span');

  constructor() {
    Object.assign(this.bubble, {
      id: nextId('ae-tooltip'),
      className: 'ae-tooltip',
      role: 'tooltip',
      popover: 'manual',
    });
    this.describe();
    afterNextRender(() => this.anchor.after(this.bubble));
    effect(() => {
      this.bubble.textContent = this.aeTooltip();
    });
    inject(DestroyRef).onDestroy(() => this.bubble.remove());
  }

  /** Adds the bubble to what already describes the element, such as the error of a field */
  private describe() {
    const { id } = this.bubble;
    const field = inject(AeInput, { self: true, optional: true });
    const written = inject(new HostAttributeToken('aria-describedby'), {
      optional: true,
    });
    if (field) field.tooltipId = id;
    else {
      const ids = written ? `${written} ${id}` : id;
      this.anchor.setAttribute('aria-describedby', ids);
    }
  }

  protected show() {
    if (this.bubble.matches(':popover-open')) return;
    if (!this.bubble.isConnected) this.anchor.after(this.bubble);
    this.bubble.showPopover();
    placeNear(this.bubble, this.anchor, this.placement(), 'center');
  }

  protected focused() {
    if (this.anchor.matches(':focus-visible, :has(:focus-visible)'))
      this.show();
  }

  protected hide() {
    if (this.bubble.matches(':popover-open')) this.bubble.hidePopover();
  }
}
