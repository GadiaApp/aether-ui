import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  contentChild,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  output,
  signal,
  TemplateRef,
  untracked,
  viewChild,
} from '@angular/core';

import {
  AeActions,
  AeBadge,
  AeButton,
  AeEmptyState,
  AeFooter,
  AeIconButton,
  AeModal,
  AeSkeletonRows,
  ɵnextId as nextId,
} from '@gadia/aether-ui';

import { ItemStatus, placeBeside } from './preview';

/** The inside of the detail */
@Directive({ selector: 'ng-template[aeDetail]' })
export class AeDetailBody {
  readonly template = inject<TemplateRef<void>>(TemplateRef);
}

/** Buttons at the bottom of the detail. Without any, leave it out: the zone disappears */
@Directive({ selector: 'ng-template[aeDetailActions]' })
export class AeDetailActions {
  readonly template = inject<TemplateRef<void>>(TemplateRef);
}

/**
 * - loading: the heading is already known
 * - missing: what was open no longer exists
 */
export type DetailState = 'ready' | 'loading' | 'error' | 'missing';

/**
 * - drawer: the window on the side of the page, to change what is open
 * - popover: a small box next to what was pressed, for those who only read
 */
export type DetailKind = 'drawer' | 'popover';

/**
 * Something to read, and the detail of what is pressed in it. The detail opens above the page,
 * which keeps its size.
 */
@Component({
  selector: 'ae-detail-layout',
  imports: [
    AeActions,
    AeBadge,
    AeButton,
    AeEmptyState,
    AeFooter,
    AeIconButton,
    AeModal,
    AeSkeletonRows,
    NgTemplateOutlet,
  ],
  template: `
    <ng-content />
    @if (open()) {
      @if (kind() === 'drawer') {
        <ae-modal
          placement="side"
          [width]="width()"
          [heading]="heading()"
          [description]="subtitle()"
          [open]="true"
          (openChange)="$event || closed.emit()"
        >
          <ng-container [ngTemplateOutlet]="detail" />
          @if (state() === 'ready' && actions(); as foot) {
            <div aeFooter class="ae-detail__foot">
              <ng-container [ngTemplateOutlet]="foot.template" />
            </div>
          }
        </ae-modal>
      } @else {
        <div
          #lookup
          popover="manual"
          role="dialog"
          [class]="'ae-popover ae-lookup ' + colorClass()"
          [attr.aria-labelledby]="titleId"
        >
          <div class="ae-lookup__head">
            <div class="ae-lookup__heading">
              <h2 class="ae-subheading" [id]="titleId">{{ heading() }}</h2>
              @if (subtitle()) {
                <p class="ae-small ae-muted">{{ subtitle() }}</p>
              }
            </div>
            <button
              aeIconButton
              size="sm"
              icon="x"
              label="Fermer"
              (click)="closed.emit()"
            ></button>
          </div>
          <ng-container [ngTemplateOutlet]="detail" />
          @if (state() === 'ready' && actions(); as foot) {
            <div class="ae-popover__foot">
              <ng-container [ngTemplateOutlet]="foot.template" />
            </div>
          }
        </div>
      }
    }
    <ng-template #detail>
      <div
        class="ae-detail"
        role="group"
        tabindex="-1"
        [id]="bodyId"
        [attr.aria-label]="heading()"
      >
        @if (statuses().length) {
          <ul class="ae-detail__statuses">
            @for (shown of statuses(); track shown.label) {
              <li>
                <ae-badge
                  [tone]="shown.tone ?? 'neutral'"
                  [icon]="shown.icon"
                  >{{ shown.label }}</ae-badge
                >
              </li>
            }
          </ul>
        }
        @switch (state()) {
          @case ('loading') {
            <ae-skeleton-rows [rows]="4" />
          }
          @case ('error') {
            <ae-empty-state
              icon="warning-circle"
              heading="Chargement impossible"
            >
              Vérifiez votre connexion, puis réessayez.
              <button aeActions aeButton (click)="retried.emit()">
                Réessayer
              </button>
            </ae-empty-state>
          }
          @case ('missing') {
            <ae-empty-state icon="question" heading="Ce contenu n’existe plus">
              Il a été retiré entre-temps.
            </ae-empty-state>
          }
          @default {
            @if (step(); as name) {
              <div class="ae-detail__step">
                <button
                  aeButton
                  variant="quiet"
                  size="sm"
                  icon="arrow-left"
                  (click)="back.emit()"
                >
                  Retour
                </button>
                <h3 class="ae-subheading" tabindex="-1" [id]="stepId">
                  {{ name }}
                </h3>
              </div>
            }
            <ng-container [ngTemplateOutlet]="content().template" />
          }
        }
      </div>
    </ng-template>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-detail-layout',
    '(document:pointerdown)': 'pressOutside($event)',
    '(document:keydown.escape)': 'escape($event)',
    '(window:resize)': 'place()',
  },
})
export class AeDetailLayout {
  readonly kind = input<DetailKind>('drawer');
  readonly open = input(false);
  readonly heading = input('');
  readonly subtitle = input<string>();
  /** Everything that differs from the usual, the most important first */
  readonly statuses = input<ItemStatus[]>([]);
  /** Of the drawer, for a step that needs more room, for example "60rem" */
  readonly width = input<string>();
  /** Class of the colour mark of a popover, from "subjectClass" */
  readonly colorClass = input('');
  readonly state = input<DetailState>('ready');
  /** What follows an action, in the same place. It brings a button to go back */
  readonly step = input<string>();
  readonly closed = output<void>();
  readonly back = output<void>();
  readonly retried = output<void>();

  protected readonly content = contentChild.required(AeDetailBody);
  protected readonly actions = contentChild(AeDetailActions);
  protected readonly titleId = nextId('ae-detail');
  protected readonly bodyId = nextId('ae-detail-body');
  protected readonly stepId = nextId('ae-step');
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly lookup = viewChild<ElementRef<HTMLElement>>('lookup');
  /** What was pressed: the popover stays next to it */
  private readonly opener = signal<HTMLElement | null>(null);
  private readonly follow = () => this.place();

  constructor() {
    effect((onCleanup) => {
      const lookup = this.lookup()?.nativeElement;
      if (!lookup) return;
      untracked(() => this.show(lookup));
      onCleanup(() => this.leave(lookup));
    });
    effect(() => {
      this.opener();
      this.heading();
      if (this.lookup())
        afterNextRender(() => this.place(), { injector: this.injector });
    });
    let former: string | undefined;
    effect(() => {
      const step = this.step();
      if (step && step !== former) this.focus(this.stepId);
      else if (former && !step && untracked(this.open)) this.focus(this.bodyId);
      former = step;
    });
    this.host.addEventListener('click', (event) => this.remember(event), {
      capture: true,
    });
    inject(DestroyRef).onDestroy(() => this.watchScroll(false));
  }

  /**
   * Safari does not give the focus to a button that is pressed: only the press tells which one. It
   * is heard before the button itself, which opens the detail.
   */
  private remember({ target }: Event) {
    const pressed = (target as Element).closest<HTMLElement>('button');
    if (pressed && !this.isInside(pressed)) this.opener.set(pressed);
  }

  protected pressOutside({ target }: Event) {
    if (!this.lookup() || this.isInside(target)) return;
    if (!this.opener()?.contains(target as Node)) this.closed.emit();
  }

  /** A preview, a menu or a window opened above takes the key first */
  protected escape(event: Event) {
    if (!this.lookup() || event.defaultPrevented) return;
    if (document.querySelector('dialog[open]:modal')) return;
    this.closed.emit();
  }

  /** It follows what was pressed, and closes once that has left the screen */
  protected place() {
    const lookup = this.lookup()?.nativeElement;
    const opener = this.opener() ?? this.findOpen();
    if (!lookup || !opener) return;
    const around = opener.getBoundingClientRect();
    if (around.bottom < 0 || around.top > innerHeight) {
      this.closed.emit();
      return;
    }
    const { left, top } = placeBeside(
      { width: lookup.offsetWidth, height: lookup.offsetHeight },
      around,
      [],
      { width: innerWidth, height: innerHeight },
    );
    Object.assign(lookup.style, { left: `${left}px`, top: `${top}px` });
  }

  /** Something else than what is read can open the detail, such as a list of changes */
  private findOpen() {
    const found = this.host.querySelector<HTMLElement>(
      '[aria-expanded="true"]',
    );
    found?.scrollIntoView({ block: 'nearest' });
    this.opener.set(found);
    return found;
  }

  private isInside(target: EventTarget | null) {
    return !!this.lookup()?.nativeElement.contains(target as Node | null);
  }

  /** What was pressed with the keyboard leads to the detail. The mouse stays where it is */
  private show(lookup: HTMLElement) {
    lookup.showPopover();
    this.watchScroll(true);
    if (this.opener()?.matches(':focus-visible')) this.focus(this.bodyId);
  }

  private leave(lookup: HTMLElement) {
    this.watchScroll(false);
    const opener = untracked(this.opener);
    this.opener.set(null);
    const active = document.activeElement;
    const isLost = active === null || active === document.body;
    if (!opener?.isConnected || !(isLost || lookup.contains(active))) return;
    opener.focus();
  }

  /** Any part of the page can scroll, and only the capture phase hears them all */
  private watchScroll(isOn: boolean) {
    document.removeEventListener('scroll', this.follow, { capture: true });
    if (!isOn) return;
    document.addEventListener('scroll', this.follow, {
      capture: true,
      passive: true,
    });
  }

  private focus(id: string) {
    afterNextRender(() => document.getElementById(id)?.focus(), {
      injector: this.injector,
    });
  }
}
