import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Params, RouterLink } from '@angular/router';

export interface PageLink {
  label: string;
  link: string;
  query?: Params;
  /** The page that is shown */
  current?: boolean;
}

/**
 * Pages of one task, open in any order. They look like tabs but each one is a page: a screen reader
 * hears links. For the steps of a task that has an order, use ae-steps.
 */
@Component({
  selector: 'ae-page-links',
  imports: [RouterLink],
  template: `
    <ul class="ae-tabs ae-pagelinks">
      @for (one of links(); track one.link) {
        <li>
          <a
            class="ae-tab"
            [class.is-active]="one.current"
            [routerLink]="one.link"
            [queryParams]="one.query"
            [attr.aria-current]="one.current ? 'page' : null"
            >{{ one.label }}</a
          >
        </li>
      }
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'navigation', '[attr.aria-label]': 'label()' },
})
export class AePageLinks {
  readonly links = input.required<PageLink[]>();
  readonly label = input.required<string>();
}
