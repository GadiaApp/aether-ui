import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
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
  AeIconButton,
  AeSkeletonRows,
  ɵnextId as nextId,
} from '@gadia/aether-ui';

import { ItemStatus } from './preview';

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

/** Below this width, in pixels, there is no room for a panel and three days */
const LEAST_WIDTH = 760;

/**
 * Something to read, and the detail of what is chosen in it. Beside, the detail has a column of its
 * own: it never covers what was chosen. When there is no room, it comes from the bottom.
 */
@Component({
  selector: 'ae-detail-layout',
  imports: [
    AeActions,
    AeBadge,
    AeButton,
    AeEmptyState,
    AeIconButton,
    AeSkeletonRows,
    NgTemplateOutlet,
  ],
  template: `
    <div class="ae-split__main"><ng-content /></div>
    @if (open()) {
      @if (isDocked()) {
        <section
          class="ae-panel ae-panel--docked ae-split__side"
          [attr.aria-labelledby]="titleId"
        >
          <ng-container [ngTemplateOutlet]="detail" />
        </section>
      } @else {
        <dialog
          #sheet
          class="ae-sheet ae-sheet--detail"
          [attr.aria-labelledby]="titleId"
          (cancel)="$event.preventDefault(); closed.emit()"
          (click)="closeOutside($event)"
        >
          <div
            class="ae-sheet__handle"
            (pointerdown)="grab($event)"
            (pointerup)="release($event)"
          >
            <span class="ae-sheet__grab"></span>
          </div>
          <ng-container [ngTemplateOutlet]="detail" />
        </dialog>
      }
    }
    <ng-template #detail>
      <div [class]="'ae-detail ' + colorClass()">
        <div class="ae-detail__head">
          <span class="ae-detail__mark"></span>
          <div class="ae-detail__heading">
            <h2 class="ae-detail__title" tabindex="-1" [id]="titleId">
              {{ heading() }}
            </h2>
            @if (subtitle()) {
              <p class="ae-small ae-muted">{{ subtitle() }}</p>
            }
            @if (status(); as shown) {
              <span
                ><ae-badge
                  [tone]="shown.tone ?? 'neutral'"
                  [icon]="shown.icon"
                  >{{ shown.label }}</ae-badge
                ></span
              >
            }
          </div>
          <button
            aeIconButton
            icon="x"
            label="Fermer"
            (click)="closed.emit()"
          ></button>
        </div>
        <div #body class="ae-detail__body">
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
              <ae-empty-state
                icon="question"
                heading="Ce contenu n’existe plus"
              >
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
        @if (state() === 'ready' && actions(); as foot) {
          <div class="ae-detail__foot">
            <ng-container [ngTemplateOutlet]="foot.template" />
          </div>
        }
      </div>
    </ng-template>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-split',
    '[class.is-dock]': 'isDocked()',
    '[class.is-open]': 'open()',
    '(document:keydown.escape)': 'escape($event)',
  },
})
export class AeDetailLayout {
  readonly open = input(false);
  readonly heading = input('');
  readonly subtitle = input<string>();
  readonly status = input<ItemStatus>();
  /** Class of the colour mark, from "subjectClass" */
  readonly colorClass = input('');
  readonly state = input<DetailState>('ready');
  /** What follows an action, in the same place. It brings a button to go back */
  readonly step = input<string>();
  /** What is shown: when it changes, the detail starts again from its top */
  readonly key = input<string | null>(null);
  readonly closed = output<void>();
  readonly back = output<void>();
  readonly retried = output<void>();

  protected readonly content = contentChild.required(AeDetailBody);
  protected readonly actions = contentChild(AeDetailActions);
  protected readonly titleId = nextId('ae-detail');
  protected readonly stepId = nextId('ae-step');
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly sheet = viewChild<ElementRef<HTMLDialogElement>>('sheet');
  private readonly body = viewChild<ElementRef<HTMLElement>>('body');
  private readonly width = signal(LEAST_WIDTH);
  protected readonly isDocked = computed(() => this.width() >= LEAST_WIDTH);
  private opener: HTMLElement | null = null;
  private grabbedAt: number | null = null;

  constructor() {
    const observer = new ResizeObserver(([entry]) =>
      this.width.set(entry.contentRect.width),
    );
    observer.observe(this.host);
    inject(DestroyRef).onDestroy(() => observer.disconnect());
    effect(() => {
      const sheet = this.sheet()?.nativeElement;
      if (sheet && !sheet.open) sheet.showModal();
    });
    effect(() => {
      const isOpen = this.open();
      untracked(() => (isOpen ? this.enter() : this.leave()));
    });
    effect(() => {
      this.key();
      const body = this.body()?.nativeElement;
      if (body) body.scrollTop = 0;
    });
    let former: string | undefined;
    effect(() => {
      const step = this.step();
      if (step && step !== former) this.focus(this.stepId);
      else if (former && !step && untracked(this.open))
        this.focus(this.titleId);
      former = step;
    });
  }

  /** What was pressed with the keyboard leads to the detail. The mouse stays where it is */
  private enter() {
    this.opener = document.activeElement as HTMLElement | null;
    if (this.opener?.matches(':focus-visible')) this.focus(this.titleId);
  }

  private leave() {
    const { opener } = this;
    this.opener = null;
    const active = document.activeElement;
    const isLost = active === null || active === document.body;
    if (!opener || !(isLost || this.host.contains(active))) return;
    afterNextRender(() => opener.isConnected && opener.focus(), {
      injector: this.injector,
    });
  }

  private focus(id: string) {
    afterNextRender(() => document.getElementById(id)?.focus(), {
      injector: this.injector,
    });
  }

  /** A preview, a menu or a window opened above takes the key first */
  protected escape(event: Event) {
    if (!this.open() || !this.isDocked() || event.defaultPrevented) return;
    if (document.querySelector('dialog[open]:modal')) return;
    this.closed.emit();
  }

  /**
   * A press beside the sheet reaches the dialog itself. This returns nothing: Angular cancels what
   * a press does, such as ticking a box, when its handler returns false.
   */
  protected closeOutside({ target, currentTarget }: Event) {
    if (target === currentTarget) this.closed.emit();
  }

  protected grab(event: PointerEvent) {
    this.grabbedAt = event.clientY;
    (event.target as Element).setPointerCapture(event.pointerId);
  }

  protected release({ clientY }: PointerEvent) {
    const from = this.grabbedAt;
    this.grabbedAt = null;
    if (from !== null && clientY - from > 60) this.closed.emit();
  }
}
