import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
  TemplateRef,
} from '@angular/core';
import {
  AeBadge,
  AeButton,
  AeIcon,
  ɵnextId as nextId,
  ɵprovideValueAccessor as provideValueAccessor,
  ɵValueControl as ValueControl,
} from '@gadia/aether-ui';

import { DisplayLayout } from './frame';

/**
 * Screen of the school, in the list of those who manage them.
 */
@Component({
  selector: 'ae-device-row',
  imports: [AeBadge, AeIcon],
  template: `
    <ae-icon size="lg" name="monitor" />
    <span class="ae-device__who">
      <strong class="ae-ui">{{ name() }}</strong>
      &ngsp;<span class="ae-small ae-muted">{{ detail() }}</span>
    </span>
    <ae-badge
      [tone]="online() ? 'success' : 'warning'"
      [icon]="online() ? 'check-circle' : 'cloud-slash'"
      >{{ online() ? 'En ligne' : 'Hors ligne' }}</ae-badge
    >
    <span class="ae-device__seen">{{ lastSeen() }}</span>
    <ng-content select="[aeActions]" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-device' },
})
export class AeDeviceRow {
  readonly name = input.required<string>();
  /** Where it is and what it shows, for example "Bâtiment B, 2e étage. 2 panneaux : cours, messages" */
  readonly detail = input.required<string>();
  readonly online = input(false, { transform: booleanAttribute });
  /** For example "à 9 h 57" or "hier à 18 h" */
  readonly lastSeen = input.required<string>();
}

const LAYOUTS: { value: DisplayLayout; label: string; panels: number[] }[] = [
  { value: 'one', label: 'Un panneau', panels: [1] },
  { value: 'two', label: 'Deux panneaux', panels: [1, 2] },
  { value: 'three', label: 'Trois panneaux', panels: [1, 2, 3] },
];

/**
 * Chooses how the panels share a screen, from small drawings.
 */
@Component({
  selector: 'ae-layout-picker',
  template: `
    @for (option of layouts; track option.value) {
      <label
        class="ae-layouts__item"
        [class.is-selected]="option.value === value()"
        [class.is-disabled]="isDisabled()"
      >
        <input
          #control
          type="radio"
          class="ae-sr"
          [name]="name"
          [checked]="option.value === value()"
          [disabled]="isDisabled()"
          (change)="change(option.value)"
        />
        <span
          class="ae-layouts__drawing"
          aria-hidden="true"
          [attr.data-layout]="option.value"
        >
          @for (panel of option.panels; track panel) {
            <span></span>
          }
        </span>
        <span class="ae-small ae-strong">{{ option.label }}</span>
      </label>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(() => AeLayoutPicker)],
  host: {
    class: 'ae-layouts',
    role: 'radiogroup',
    '[attr.aria-label]': 'label()',
  },
})
export class AeLayoutPicker extends ValueControl<DisplayLayout> {
  readonly value = model<DisplayLayout>('one');
  readonly label = input('Modèle de page');

  protected readonly layouts = LAYOUTS;
  protected readonly name = nextId('ae-layouts');

  constructor() {
    super();
    this.mirror((control, index) => {
      control.checked = LAYOUTS[index].value === this.value();
    });
  }
}

/**
 * Real screen, only smaller, to check it before saving. What is inside cannot be used.
 */
@Component({
  selector: 'ae-display-preview',
  template: `<div inert><ng-content /></div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-screenpreview',
    '[class.ae-screenpreview--thin]': 'thin()',
    role: 'img',
    '[attr.aria-label]': "'Aperçu : ' + label()",
  },
})
export class AeDisplayPreview {
  readonly label = input.required<string>();
  /** Small picture in a card, without the frame of a real screen */
  readonly thin = input(false, { transform: booleanAttribute });
}

/**
 * Panel chosen for one part of a screen, with a button to change it.
 */
@Component({
  selector: 'ae-panel-slot',
  template: `
    <span class="ae-panelslot__text">
      <span class="ae-small ae-muted">{{ label() }}</span>&ngsp;<strong
        class="ae-ui"
        >{{ value() }}</strong
      >
    </span>
    <ng-content />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-panelslot' },
})
export class AePanelSlot {
  /** For example "Panneau 1" */
  readonly label = input.required<string>();
  readonly value = input.required<string>();
}

export interface PanelOption<T = string> {
  value: T;
  label: string;
  /** Real screen with this panel, drawn in small */
  preview?: TemplateRef<unknown>;
}

export interface PanelGroup<T = string> {
  /** For example "Vie du lycée" */
  label: string;
  options: PanelOption<T>[];
}

/**
 * Chooses what a panel shows, from small previews. Only give the panels that the school can use.
 */
@Component({
  selector: 'ae-panel-picker',
  imports: [NgTemplateOutlet],
  template: `
    @for (group of groups(); track $index) {
      <div role="group" [attr.aria-label]="group.label">
        <h3 class="ae-ui ae-strong">{{ group.label }}</h3>
        <div class="ae-panels__list">
          @for (option of group.options; track option.value) {
            <label
              class="ae-panels__item"
              [class.is-selected]="option.value === value()"
              [class.is-disabled]="isDisabled()"
            >
              <input
                #control
                type="radio"
                class="ae-sr"
                [name]="name"
                [checked]="option.value === value()"
                [disabled]="isDisabled()"
                (change)="change(option.value)"
              />
              <span class="ae-panels__preview" aria-hidden="true" inert>
                @if (option.preview; as preview) {
                  <ng-container [ngTemplateOutlet]="preview" />
                }
              </span>
              <span class="ae-small ae-strong">{{ option.label }}</span>
            </label>
          }
        </div>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(() => AePanelPicker)],
  host: {
    class: 'ae-panels',
    role: 'radiogroup',
    '[attr.aria-label]': 'label()',
  },
})
export class AePanelPicker<T = string> extends ValueControl<T | null> {
  readonly value = model<T | null>(null);
  readonly groups = input.required<PanelGroup<T>[]>();
  readonly label = input('Panneaux');

  protected readonly name = nextId('ae-panels');
  private readonly options = computed(() =>
    this.groups().flatMap(({ options }) => options),
  );

  constructor() {
    super();
    this.mirror((control, index) => {
      control.checked = this.options()[index]?.value === this.value();
    });
  }
}

export interface StripPage {
  id: string;
  label: string;
  /** How long and when, for example "10 s, le matin" */
  detail: string;
  /** Real screen with this page, drawn in small */
  preview?: TemplateRef<unknown>;
}

/**
 * Pages of a screen in their order: choose one, move it, remove it or ask for another. The last page
 * cannot be removed.
 */
@Component({
  selector: 'ae-page-strip',
  imports: [AeButton, AeIcon, NgTemplateOutlet],
  template: `
    <ol class="ae-pagestrip__pages" [attr.aria-label]="label()">
      @for (page of pages(); track page.id) {
        <li>
          <button
            type="button"
            class="ae-pagestrip__page"
            [class.is-selected]="page.id === selected()"
            [attr.aria-pressed]="page.id === selected()"
            (click)="selected.set(page.id)"
          >
            <span class="ae-panels__preview" aria-hidden="true" inert>
              @if (page.preview; as preview) {
                <ng-container [ngTemplateOutlet]="preview" />
              }
            </span>
            <span class="ae-pagestrip__name">
              <strong class="ae-ui ae-num">{{ $index + 1 }}</strong>
              &ngsp;<span class="ae-pagestrip__text">
                <strong class="ae-small">{{ page.label }}</strong>
                &ngsp;<span class="ae-small ae-muted">{{ page.detail }}</span>
              </span>
            </span>
          </button>
        </li>
      }
      @if (pages().length < most()) {
        <li>
          <button
            type="button"
            class="ae-pagestrip__add"
            (click)="added.emit()"
          >
            <ae-icon name="plus" />Ajouter une page
          </button>
        </li>
      }
    </ol>
    @if (pages().length > 1 && at() >= 0) {
      <div class="ae-pagestrip__actions">
        <button
          aeButton
          size="sm"
          icon="caret-left"
          [disabled]="at() === 0"
          (click)="move(-1)"
        >
          Avancer
        </button>
        <button
          aeButton
          size="sm"
          trailingIcon="caret-right"
          [disabled]="at() === pages().length - 1"
          (click)="move(1)"
        >
          Reculer
        </button>
        <span class="ae-sr" role="status"
          >Page {{ at() + 1 }} sur {{ pages().length }}</span
        >
        <span class="ae-spacer"></span>
        <button
          aeButton
          size="sm"
          variant="quiet"
          icon="trash"
          (click)="remove()"
        >
          Supprimer
        </button>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-pagestrip' },
})
export class AePageStrip {
  readonly label = input('Pages de cet écran');
  readonly pages = model.required<StripPage[]>();
  readonly selected = model<string>();
  readonly most = input(8);
  /** Another page is asked for */
  readonly added = output<void>();

  protected readonly at = computed(() =>
    this.pages().findIndex(({ id }) => id === this.selected()),
  );

  protected move(by: 1 | -1) {
    const pages = [...this.pages()];
    const [page] = pages.splice(this.at(), 1);
    pages.splice(pages.length ? this.at() + by : 0, 0, page);
    this.pages.set(pages);
  }

  /** The page that takes its place is chosen, or the last one */
  protected remove() {
    const at = this.at();
    const pages = this.pages().filter((_, index) => index !== at);
    this.pages.set(pages);
    this.selected.set(pages[Math.min(at, pages.length - 1)].id);
  }
}
