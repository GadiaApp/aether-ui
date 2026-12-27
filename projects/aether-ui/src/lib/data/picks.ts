import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  Directive,
  input,
  output,
} from '@angular/core';

import { AeAvatar } from '../core/avatar';
import { AeIconButton } from '../core/button';

/**
 * What has been chosen in a form, one per line.
 */
@Directive({
  selector: 'ul[aePicks], ol[aePicks]',
  host: { class: 'ae-picks' },
})
export class AePicks {}

/**
 * Somebody chosen, with a button to take them away.
 */
@Component({
  selector: 'li[aePick]',
  imports: [AeAvatar, AeIconButton],
  template: `
    <ae-avatar decorative [name]="name()" />
    <strong class="ae-ui ae-picks__name">{{ name() }}</strong>
    &ngsp;<ng-content />
    @if (!fixed()) {
      <button
        aeIconButton
        icon="x"
        [label]="'Retirer ' + name()"
        (click)="removed.emit()"
      ></button>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AePick {
  readonly name = input.required<string>();
  /** Cannot be taken away */
  readonly fixed = input(false, { transform: booleanAttribute });
  readonly removed = output<void>();
}

/**
 * Box of something chosen that has its own fields. "active" is the one being filled in.
 */
@Directive({
  selector: '[aePickBox]',
  host: { class: 'ae-pickbox', '[class.is-active]': 'active()' },
})
export class AePickBox {
  readonly active = input(false, { transform: booleanAttribute });
}
