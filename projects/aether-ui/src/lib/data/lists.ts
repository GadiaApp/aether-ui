import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  inject,
  input,
  model,
  output,
} from '@angular/core';

import { AeButton } from '../core/button';
import { AeIcon } from '../core/icon';
import { IconName } from '../core/icon-name';
import { nextId } from '../shared/ids';

/**
 * What can be done with the selected lines. Hidden while nothing is selected.
 */
@Component({
  selector: 'ae-bulk-action-bar',
  imports: [AeButton],
  template: `
    @if (count() > 0) {
      <div class="ae-actionbar" role="region" aria-label="Actions groupées">
        <span class="ae-actionbar__count" role="status">
          {{ count() }} {{ count() > 1 ? 'sélectionnés' : 'sélectionné' }}
        </span>
        <ng-content select="[aeHint]" />
        <span class="ae-spacer"></span>
        <button aeButton variant="quiet" size="sm" (click)="cleared.emit()">
          Tout désélectionner
        </button>
        <ng-content />
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AeBulkActionBar {
  readonly count = input.required<number>();
  readonly cleared = output<void>();
}

/**
 * Parts that fold. With "single", opening one closes the others.
 */
@Directive({
  selector: 'ae-accordion',
  host: {
    class: 'ae-accordion',
    '[class.ae-accordion--start]': "arrow() === 'start'",
  },
})
export class AeAccordion {
  readonly single = input(false, { transform: booleanAttribute });
  /** Before the headings, for a list of results that fold */
  readonly arrow = input<'start' | 'end'>('end');
  private readonly items = new Set<AeAccordionItem>();

  register(item: AeAccordionItem) {
    this.items.add(item);
  }

  forget(item: AeAccordionItem) {
    this.items.delete(item);
  }

  opened(opened: AeAccordionItem) {
    if (!this.single()) return;
    for (const item of this.items) {
      if (item !== opened) item.open.set(false);
    }
  }
}

/**
 * Part of an accordion.
 */
@Component({
  selector: 'ae-accordion-item',
  imports: [AeIcon],
  template: `
    <div role="heading" [attr.aria-level]="level()">
      <button
        type="button"
        class="ae-accordion__trigger"
        [id]="id"
        [attr.aria-expanded]="open()"
        [attr.aria-controls]="id + '-body'"
        (click)="toggle()"
      >
        @if (accordion?.arrow() === 'start') {
          <ae-icon class="ae-accordion__chevron" name="caret-right" size="sm" />
        }
        @if (icon(); as name) {
          <ae-icon size="sm" [name]="name" />
        }
        {{ heading() }}
        @if (meta()) {
          <span class="ae-small ae-subtle">{{ meta() }}</span>
        }
        @if (accordion?.arrow() !== 'start') {
          <span class="ae-accordion__chevron">
            <ae-icon name="caret-down" size="sm" />
          </span>
        }
      </button>
    </div>
    <div
      class="ae-accordion__body"
      role="region"
      [id]="id + '-body'"
      [attr.aria-labelledby]="id"
      [hidden]="!open()"
    >
      <ng-content />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-accordion__item', '[class.is-open]': 'open()' },
})
export class AeAccordionItem {
  readonly heading = input.required<string>();
  readonly level = input(3);
  readonly meta = input<string>();
  readonly icon = input<IconName>();
  readonly open = model(false);

  protected readonly id = nextId('ae-accordion');
  protected readonly accordion = inject(AeAccordion, { optional: true });

  constructor() {
    this.accordion?.register(this);
    inject(DestroyRef).onDestroy(() => this.accordion?.forget(this));
  }

  protected toggle() {
    this.open.set(!this.open());
    if (this.open()) this.accordion?.opened(this);
  }
}
