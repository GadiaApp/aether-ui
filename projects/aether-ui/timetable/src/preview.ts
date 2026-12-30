import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';

import {
  AeBadge,
  AeIcon,
  BadgeTone,
  IconName,
  ɵnextId as nextId,
} from '@gadia/aether-ui';

/** A state in words and with an icon: its colour never says it alone */
export interface ItemStatus {
  label: string;
  icon: IconName;
  tone?: BadgeTone;
}

export interface ItemPreview {
  title: string;
  /** Four at most: a preview is not a page */
  lines?: { icon: IconName; text: string }[];
  /** Everything that differs from the usual, the most important first */
  statuses?: ItemStatus[];
}

/** Marks an element that has a preview, with the name given to the group */
export const PREVIEWED = 'data-preview';

const GAP = 8;
const EDGE = 8;
const MOST_LINES = 4;

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

const overlap = (one: Box, other: Box) =>
  Math.max(
    0,
    Math.min(one.left + one.width, other.left + other.width) -
      Math.max(one.left, other.left),
  ) *
  Math.max(
    0,
    Math.min(one.top + one.height, other.top + other.height) -
      Math.max(one.top, other.top),
  );

const within = (value: number, least: number, most: number) =>
  Math.max(least, Math.min(value, most));

/**
 * The side where the box fits and hides the least of the other elements. It stays on the screen,
 * and only covers the element itself when no side has enough room.
 */
export function placeBeside(
  size: { width: number; height: number },
  anchor: Box,
  others: Box[],
  screen: { width: number; height: number },
) {
  const { width, height } = size;
  const right = anchor.left + anchor.width;
  const bottom = anchor.top + anchor.height;
  const top = within(anchor.top, EDGE, screen.height - height - EDGE);
  const left = within(anchor.left, EDGE, screen.width - width - EDGE);
  const sides: Box[] = [
    { left: right + GAP, top, width, height },
    { left: anchor.left - GAP - width, top, width, height },
    { left, top: bottom + GAP, width, height },
    { left, top: anchor.top - GAP - height, width, height },
  ];
  const fits = (box: Box) =>
    box.left >= EDGE &&
    box.top >= EDGE &&
    box.left + width <= screen.width - EDGE &&
    box.top + height <= screen.height - EDGE;
  const hidden = (box: Box) =>
    others.reduce((total, other) => total + overlap(box, other), 0);
  const possible = sides.filter(fits);
  if (possible.length === 0) {
    const lowest = screen.height - height - EDGE;
    return { ...sides[2], top: within(bottom + GAP, EDGE, lowest) };
  }
  return possible.reduce((best, side) =>
    hidden(side) < hidden(best) ? side : best,
  );
}

/**
 * Shows one preview for all the elements that it surrounds: those with "data-preview". It waits
 * under the mouse, not from one element to the next one, and not for the keyboard. It has nothing
 * to press, and a finger never sees it: it only repeats what opens with the element.
 */
@Component({
  selector: 'ae-preview-group',
  imports: [AeBadge, AeIcon],
  template: `
    <ng-content />
    <div
      #bubble
      role="tooltip"
      popover="manual"
      class="ae-tooltip ae-tooltip--rich"
      [id]="id"
      (pointerenter)="stay()"
      (pointerleave)="leave()"
    >
      @if (shown(); as preview) {
        <span class="ae-tooltip__title">{{ preview.title }}</span>
        @for (line of preview.lines?.slice(0, most); track $index) {
          &ngsp;<span class="ae-tooltip__line"
            ><ae-icon size="sm" [name]="line.icon" /><span>{{
              line.text
            }}</span></span
          >
        }
        @for (status of preview.statuses; track status.label) {
          &ngsp;<ae-badge
            [tone]="status.tone ?? 'neutral'"
            [icon]="status.icon"
            >{{ status.label }}</ae-badge
          >
        }
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
    '(pointerover)': 'over($event)',
    '(pointerout)': 'out($event)',
    '(focusin)': 'focused($event)',
    '(focusout)': 'hide()',
    '(click)': 'hide()',
  },
})
export class AePreviewGroup {
  /** Null for an element that has none */
  readonly content = input.required<(id: string) => ItemPreview | null>();
  /** The element whose detail is open: its preview would repeat it */
  readonly hideFor = input<string | null>(null);
  /** Milliseconds under the mouse */
  readonly delay = input(200);

  protected readonly id = nextId('ae-preview');
  protected readonly most = MOST_LINES;
  protected readonly shown = signal<ItemPreview | null>(null);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly bubble =
    viewChild.required<ElementRef<HTMLElement>>('bubble');
  private anchor: HTMLElement | null = null;
  /** The element under the mouse, before its preview is shown */
  private awaited: HTMLElement | null = null;
  private waiting?: ReturnType<typeof setTimeout>;
  private readonly follow = () => this.hide();

  constructor() {
    inject(DestroyRef).onDestroy(() => this.hide());
  }

  protected over(event: PointerEvent) {
    if (event.pointerType === 'touch') return;
    const target = this.find(event.target);
    if (!target || target === this.awaited) return;
    this.stay();
    if (target === this.anchor) return;
    if (this.anchor) {
      this.show(target);
      return;
    }
    this.awaited = target;
    this.waiting = setTimeout(() => this.show(target), this.delay());
  }

  /** Going from one part of an element to another is not leaving it */
  protected out({ target, relatedTarget }: PointerEvent) {
    const from = this.find(target);
    if (from && from === this.find(relatedTarget)) return;
    const isInside = (part: Element | null) =>
      part?.contains(relatedTarget as Node | null) ?? false;
    if (!isInside(this.bubble().nativeElement)) this.leave();
  }

  protected focused({ target }: FocusEvent) {
    const found = this.find(target);
    if (found?.matches(':focus-visible')) this.show(found);
  }

  protected stay() {
    this.awaited = null;
    clearTimeout(this.waiting);
  }

  /** A short time to reach the preview, or the next element */
  protected leave() {
    this.stay();
    this.waiting = setTimeout(() => this.hide(), 120);
  }

  /** The first Escape is for the preview alone: it hears the key before the detail does */
  private readonly escape = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    this.hide();
  };

  protected hide() {
    this.stay();
    document.removeEventListener('scroll', this.follow, { capture: true });
    document.removeEventListener('keydown', this.escape, { capture: true });
    if (!this.anchor) return;
    this.describe(this.anchor, false);
    this.anchor = null;
    const { nativeElement } = this.bubble();
    if (nativeElement.matches(':popover-open')) nativeElement.hidePopover();
    this.shown.set(null);
  }

  private find(target: EventTarget | null) {
    if (!(target instanceof Element)) return null;
    return target.closest<HTMLElement>(`[${PREVIEWED}]`);
  }

  private show(anchor: HTMLElement) {
    const id = anchor.getAttribute(PREVIEWED)!;
    const preview = id === this.hideFor() ? null : this.content()(id);
    this.hide();
    if (!preview || !anchor.isConnected) return;
    this.anchor = anchor;
    this.shown.set(preview);
    this.describe(anchor, true);
    document.addEventListener('keydown', this.escape, { capture: true });
    document.addEventListener('scroll', this.follow, {
      capture: true,
      passive: true,
    });
    requestAnimationFrame(() => this.place());
  }

  private place() {
    if (!this.anchor) return;
    const { nativeElement: bubble } = this.bubble();
    if (!bubble.matches(':popover-open')) bubble.showPopover();
    const others = [...this.host.querySelectorAll(`[${PREVIEWED}]`)]
      .filter((other) => other !== this.anchor)
      .map((other) => other.getBoundingClientRect());
    const { left, top } = placeBeside(
      { width: bubble.offsetWidth, height: bubble.offsetHeight },
      this.anchor.getBoundingClientRect(),
      others,
      { width: innerWidth, height: innerHeight },
    );
    Object.assign(bubble.style, { left: `${left}px`, top: `${top}px` });
  }

  private describe(anchor: HTMLElement, isOn: boolean) {
    const ids = (anchor.getAttribute('aria-describedby') ?? '')
      .split(' ')
      .filter((one) => one && one !== this.id);
    if (isOn) ids.push(this.id);
    if (ids.length > 0) anchor.setAttribute('aria-describedby', ids.join(' '));
    else anchor.removeAttribute('aria-describedby');
  }
}
