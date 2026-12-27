import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  HostAttributeToken,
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
    '[class.ae-input--filter]': 'filter() !== false',
    '[class.ae-input--filter-whole]': "filter() === 'whole'",
    '[attr.id]': 'fieldId ?? id()',
    '[attr.aria-describedby]': 'descriptions()',
    '[attr.aria-invalid]': 'field?.invalid() || null',
    '[attr.aria-required]': 'field?.required() || null',
  },
})
export class AeInput {
  readonly id = input<string>();
  /** Above a list: only as wide as it needs. "whole" never cuts its longest choice */
  readonly filter = input(false, {
    transform: (filter: boolean | '' | 'whole') =>
      filter === '' ? true : filter,
  });

  protected readonly field = inject(AeField, { optional: true });
  protected readonly fieldId = this.field?.claim(inject(DestroyRef));
  private readonly written = inject(
    new HostAttributeToken('aria-describedby'),
    { optional: true },
  );
  /** Set by a tooltip on the same element */
  tooltipId?: string;
  protected readonly look = LOOKS[inject(ElementRef).nativeElement.tagName];

  protected descriptions() {
    const ids = [this.written, this.field?.describedBy(), this.tooltipId];
    return ids.filter(Boolean).join(' ') || null;
  }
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
