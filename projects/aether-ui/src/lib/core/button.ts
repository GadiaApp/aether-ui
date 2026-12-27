import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  input,
} from '@angular/core';

import { AeIcon, IconWeight } from './icon';
import { IconName } from './icon-name';
import { buttonType, Pressable } from './pressable';

/**
 * Button whose label is a verb and its object: "Enregistrer la note".
 */
@Component({
  selector: 'button[aeButton], a[aeButton]',
  imports: [AeIcon],
  template: `
    @if (icon(); as name) {
      <ae-icon [name]="name" [weight]="iconWeight()" [size]="iconSize()" />
    }
    <ng-content />
    @if (trailingIcon(); as name) {
      <ae-icon [name]="name" [weight]="iconWeight()" [size]="iconSize()" />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
    '[class.ae-btn--block]': 'block()',
    '[class.ae-btn--line]': "layout() === 'line'",
    '[class.is-loading]': 'loading()',
    '[class.is-disabled]': 'disabled()',
  },
})
export class AeButton extends Pressable {
  readonly variant = input<
    'primary' | 'secondary' | 'quiet' | 'danger' | 'danger-quiet'
  >('secondary');
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly icon = input<IconName>();
  readonly iconWeight = input<IconWeight>('regular');
  readonly trailingIcon = input<IconName>();
  readonly block = input(false, { transform: booleanAttribute });
  /** A line is a name to choose in a list, with a few words that can go to the next line */
  readonly layout = input<'inline' | 'line'>('inline');

  protected readonly classes = computed(
    () => `ae-btn ae-btn--${this.variant()} ae-btn--${this.size()}`,
  );
  protected readonly iconSize = computed(() =>
    this.size() === 'sm' ? 'sm' : 'md',
  );
}

/**
 * Button that only shows an icon: its label is required, and is read aloud.
 */
@Component({
  selector: 'button[aeIconButton], a[aeIconButton]',
  imports: [AeIcon],
  template: `
    <ae-icon
      [name]="icon()"
      [weight]="weight()"
      [size]="size() === 'sm' ? 'sm' : 'md'"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-iconbtn',
    '[class.ae-iconbtn--outlined]': 'outlined()',
    '[class.is-loading]': 'loading()',
    '[class.ae-iconbtn--sm]': "size() === 'sm'",
    '[class.is-disabled]': 'disabled()',
    '[attr.aria-label]': 'label()',
    '[attr.title]': 'label()',
  },
})
export class AeIconButton extends Pressable {
  readonly icon = input.required<IconName>();
  readonly label = input.required<string>();
  readonly weight = input<IconWeight>('regular');
  readonly outlined = input(false, { transform: booleanAttribute });
  readonly size = input<'sm' | 'md'>('md');
}

/**
 * Buttons that belong together, side by side.
 */
@Directive({
  selector: '[aeButtonGroup]',
  host: { class: 'ae-btngroup', role: 'group' },
})
export class AeButtonGroup {}

/**
 * Link inside a text, or a button that looks like one because it stays on the page.
 */
@Directive({
  selector: 'a[aeLink], button[aeLink]',
  host: {
    class: 'ae-link',
    '[class.ae-link--quiet]': 'quiet()',
    '[class.ae-link--title]': 'asTitle()',
    '[attr.type]': 'type',
  },
})
export class AeLink {
  readonly quiet = input(false, { transform: booleanAttribute });
  /** Name that opens a file, first in its line: it looks like a title */
  readonly asTitle = input(false, { transform: booleanAttribute });

  protected readonly type = buttonType();
}
