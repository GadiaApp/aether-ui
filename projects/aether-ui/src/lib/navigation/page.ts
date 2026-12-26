import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { AeIcon } from '../core/icon';
import { plural } from '../shared/french';

export interface Breadcrumb {
  label: string;
  link?: string;
}

/**
 * Path to the page. The last one is the page itself.
 */
@Component({
  selector: 'ae-breadcrumbs',
  imports: [AeIcon, RouterLink],
  template: `
    <ol class="ae-crumbs">
      @for (item of items(); track $index) {
        <li>
          @if ($index > 0) {
            <span class="ae-crumbs__sep">
              <ae-icon name="caret-right" size="sm" />
            </span>
          }
          @if (item.link && !$last) {
            <a class="ae-crumbs__item" [routerLink]="item.link">
              {{ item.label }}
            </a>
          } @else {
            <span
              class="ae-crumbs__item"
              [attr.aria-current]="$last ? 'page' : null"
            >
              {{ item.label }}
            </span>
          }
        </li>
      }
    </ol>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'navigation', 'aria-label': 'Fil d’Ariane' },
})
export class AeBreadcrumbs {
  readonly items = input.required<Breadcrumb[]>();
}

/**
 * Title of a page, with its path, its actions and its tabs.
 */
@Component({
  selector: 'ae-page-header',
  template: `
    <ng-content select="ae-breadcrumbs" />
    <div class="ae-pagehead__row">
      <div>
        <h1 class="ae-pagehead__title">{{ heading() }}</h1>
        @if (subtitle()) {
          <p class="ae-small ae-subtle">{{ subtitle() }}</p>
        }
      </div>
      <div class="ae-pagehead__actions">
        <ng-content select="[aeActions]" />
      </div>
    </div>
    <ng-content />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-pagehead' },
})
export class AePageHeader {
  readonly heading = input.required<string>();
  readonly subtitle = input<string>();
}

/**
 * Title of a part of a page.
 */
@Component({
  selector: 'ae-section-header',
  template: `
    <h2 class="ae-sectionhead__title">{{ heading() }}</h2>
    <ng-content select="[aeActions]" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-sectionhead' },
})
export class AeSectionHeader {
  readonly heading = input.required<string>();
}

/**
 * First page, last page and those around the current one. A null is a gap.
 */
function shownPages(page: number, pages: number) {
  const shown: (number | null)[] = [];
  for (let number = 1; number <= pages; number++) {
    const near = Math.abs(number - page) <= 1;
    if (near || number === 1 || number === pages) shown.push(number);
    else if (shown.at(-1) !== null) shown.push(null);
  }
  return shown;
}

/**
 * Goes from one page of a list to another.
 */
@Component({
  selector: 'ae-pagination',
  imports: [AeIcon],
  template: `
    @if (total() !== undefined) {
      <span class="ae-small ae-subtle ae-num">
        {{ results() }}
      </span>
    }
    <nav aria-label="Pagination">
      <ul class="ae-pagination">
        <li>
          <button
            type="button"
            class="ae-pagination__item"
            aria-label="Page précédente"
            [disabled]="page() <= 1"
            (click)="page.set(page() - 1)"
          >
            <ae-icon name="caret-left" size="sm" />
          </button>
        </li>
        @for (number of shown(); track $index) {
          <li>
            @if (number === null) {
              <span class="ae-pagination__gap">…</span>
            } @else {
              <button
                type="button"
                class="ae-pagination__item"
                [class.is-current]="number === page()"
                [attr.aria-label]="'Page ' + number"
                [attr.aria-current]="number === page() ? 'page' : null"
                (click)="page.set(number)"
              >
                {{ number }}
              </button>
            }
          </li>
        }
        <li>
          <button
            type="button"
            class="ae-pagination__item"
            aria-label="Page suivante"
            [disabled]="page() >= pages()"
            (click)="page.set(page() + 1)"
          >
            <ae-icon name="caret-right" size="sm" />
          </button>
        </li>
      </ul>
    </nav>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-row-between' },
})
export class AePagination {
  readonly page = model(1);
  readonly pages = input.required<number>();
  readonly total = input<number>();

  protected readonly results = computed(() =>
    plural(this.total() ?? 0, 'résultat'),
  );
  protected readonly shown = computed(() =>
    shownPages(this.page(), this.pages()),
  );
}

/**
 * Part of a page of settings: its title and what it is for on the left, its card on the right.
 */
@Component({
  selector: 'ae-page-section',
  template: `
    <div>
      <h2 class="ae-subheading">{{ heading() }}</h2>
      @if (detail()) {
        <p class="ae-muted">{{ detail() }}</p>
      }
    </div>
    <div class="ae-card"><ng-content /></div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-pagesection' },
})
export class AePageSection {
  readonly heading = input.required<string>();
  readonly detail = input<string>();
}
