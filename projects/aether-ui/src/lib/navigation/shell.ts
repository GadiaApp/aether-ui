import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  model,
} from '@angular/core';

import { AeIcon } from '../core/icon';
import { IconName } from '../core/icon-name';

/**
 * Identity of the school: its logo, or its initials.
 */
@Component({
  selector: 'ae-school',
  template: `
    <span
      class="ae-school__mark"
      aria-hidden="true"
      [class.ae-school__mark--wide]="wide()"
    >
      @if (logo(); as address) {
        <img alt="" [src]="address" />
      } @else {
        {{ short() }}
      }
    </span>
    <span class="ae-school__text">
      <span class="ae-school__name">{{ name() }}</span>
      @if (detail()) {
        <span class="ae-school__sub">{{ detail() }}</span>
      }
    </span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-school' },
})
export class AeSchool {
  readonly name = input.required<string>();
  readonly short = input('');
  readonly detail = input<string>();
  readonly logo = input<string>();
  readonly wide = input(false, { transform: booleanAttribute });
}

/**
 * Main menu, on a computer. Folded, it only shows the icons.
 */
@Component({
  selector: 'ae-sidebar',
  imports: [AeIcon],
  template: `
    <ng-content />
    <span class="ae-spacer"></span>
    <ng-content select="[aeFooter]" />
    @if (collapsible()) {
      <button
        type="button"
        class="ae-navitem"
        [attr.aria-expanded]="!collapsed()"
        [attr.title]="collapsed() ? 'Déplier le menu' : null"
        (click)="collapsed.set(!collapsed())"
      >
        <ae-icon [name]="collapsed() ? 'sidebar-simple' : 'sidebar'" />
        <span class="ae-navitem__label">
          {{ collapsed() ? 'Déplier le menu' : 'Replier le menu' }}
        </span>
      </button>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-sidebar',
    role: 'navigation',
    '[class.is-collapsed]': 'collapsed()',
    '[attr.aria-label]': 'label()',
  },
})
export class AeSidebar {
  readonly label = input('Navigation principale');
  readonly collapsible = input(false, { transform: booleanAttribute });
  readonly collapsed = model(false);
}

/**
 * Lines of the main menu that belong together.
 */
@Component({
  selector: 'ae-nav-group',
  template: `
    @if (label()) {
      <div class="ae-navgroup__label" aria-hidden="true">{{ label() }}</div>
    }
    <ng-content />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-navgroup',
    role: 'group',
    '[attr.aria-label]': 'label()',
  },
})
export class AeNavGroup {
  readonly label = input<string>();
}

/**
 * Line of the main menu.
 */
@Component({
  selector: 'a[aeNavItem]',
  imports: [AeIcon],
  template: `
    <ae-icon [name]="icon()" [weight]="active() ? 'fill' : 'regular'" />
    <span class="ae-navitem__label">{{ label() }}</span>
    @if (badge()) {
      &ngsp;<span class="ae-badge ae-badge--count">{{ badge() }}</span>
      @if (badgeLabel()) {
        &ngsp;<span class="ae-sr">{{ badgeLabel() }}</span>
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-navitem',
    '[class.is-active]': 'active()',
    '[attr.aria-current]': "active() ? 'page' : null",
    '[attr.title]': 'sidebar?.collapsed() ? label() : null',
  },
})
export class AeNavItem {
  readonly icon = input.required<IconName>();
  readonly label = input.required<string>();
  readonly active = input(false, { transform: booleanAttribute });
  readonly badge = input<number>();
  readonly badgeLabel = input<string>();

  protected readonly sidebar = inject(AeSidebar, { optional: true });
}

/**
 * Top of the screen: the school, the search, then the actions and the person.
 */
@Component({
  selector: 'ae-topbar',
  template: `
    <ng-content select="ae-school" />
    <span class="ae-topbar__search"
      ><ng-content select="ae-search-field"
    /></span>
    <span class="ae-row"><ng-content select="[aeActions]" /></span>
    <ng-content />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-topbar', role: 'banner' },
})
export class AeTopbar {}

/**
 * Main menu, on a phone: five entries at most.
 */
@Component({
  selector: 'ae-bottom-nav',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-bottomnav',
    role: 'navigation',
    '[attr.aria-label]': 'label()',
  },
})
export class AeBottomNav {
  readonly label = input('Navigation principale');
}

/**
 * Entry of the menu of a phone.
 */
@Component({
  selector: 'a[aeBottomNavItem]',
  imports: [AeIcon],
  template: `
    <ae-icon
      size="lg"
      [name]="icon()"
      [weight]="active() ? 'fill' : 'regular'"
    />
    <span><ng-content /></span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-bottomnav__item',
    '[class.is-active]': 'active()',
    '[attr.aria-current]': "active() ? 'page' : null",
  },
})
export class AeBottomNavItem {
  readonly icon = input.required<IconName>();
  readonly active = input(false, { transform: booleanAttribute });
}
