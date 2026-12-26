import {
  booleanAttribute,
  Directive,
  ElementRef,
  HostAttributeToken,
  inject,
  input,
} from '@angular/core';

/**
 * A button without a type does not submit the form around it. A link has none.
 */
export function buttonType() {
  const { tagName }: HTMLElement = inject(ElementRef).nativeElement;
  const written = inject(new HostAttributeToken('type'), { optional: true });
  return tagName === 'A' ? null : (written ?? 'button');
}

/**
 * What every button shares, on a <button> or on a link that looks like one. While it
 * loads, it keeps the focus but no longer answers, to the mouse or to the keyboard.
 */
@Directive({
  host: {
    '[attr.type]': 'type',
    '[attr.disabled]': 'isLink || !disabled() ? null : ""',
    '[attr.aria-disabled]': '(isLink && disabled()) || loading() || null',
    '[attr.tabindex]': 'isLink && disabled() ? -1 : null',
    '[attr.aria-busy]': 'loading() || null',
  },
})
export abstract class Pressable {
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });

  private readonly element: HTMLElement = inject(ElementRef).nativeElement;
  protected readonly isLink = this.element.tagName === 'A';
  protected readonly type = buttonType();

  constructor() {
    this.element.addEventListener('click', (event) => this.guard(event), {
      capture: true,
    });
  }

  private guard(event: Event) {
    if (!this.disabled() && !this.loading()) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}
