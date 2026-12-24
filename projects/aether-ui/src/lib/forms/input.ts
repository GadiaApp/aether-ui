import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  inject,
  input,
} from '@angular/core';

import { AeIcon } from '../core/icon';
import { IconName } from '../core/icon-name';
import { AeField } from './field';

/**
 * Class of each kind of field
 */
const LOOKS: Record<string, string> = {
  INPUT: 'ae-input',
  SELECT: 'ae-select',
  TEXTAREA: 'ae-textarea',
};

/**
 * Text field, list or long text of the browser, dressed by the design system.
 */
@Directive({
  selector: 'input[aeInput], select[aeInput], textarea[aeInput]',
  host: {
    '[class]': 'look',
    '[attr.id]': 'field?.controlId ?? id()',
    '[attr.aria-describedby]': 'field?.describedBy() ?? null',
    '[attr.aria-invalid]': 'field?.invalid() || null',
    '[attr.aria-required]': 'field?.required() || null',
  },
})
export class AeInput {
  readonly id = input<string>();

  protected readonly field = inject(AeField, { optional: true });
  protected readonly look = LOOKS[inject(ElementRef).nativeElement.tagName];
}

/**
 * Icon at the start of a text field, and room for a button at its end.
 */
@Component({
  selector: 'ae-input-group',
  imports: [AeIcon],
  template: `
    @if (icon(); as name) {
      <span class="ae-inputgroup__icon">
        <ae-icon [name]="name" size="sm" />
      </span>
    }
    <ng-content />
    <span class="ae-inputgroup__trail"><ng-content select="button" /></span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-inputgroup' },
})
export class AeInputGroup {
  readonly icon = input<IconName>();
}
