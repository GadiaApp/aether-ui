import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
} from '@angular/core';

/**
 * Setting: what it changes, then its control.
 */
@Component({
  selector: 'ae-setting-row',
  template: `
    <div>
      <div class="ae-setting__label">{{ label() }}</div>
      @if (description()) {
        <div class="ae-setting__desc">{{ description() }}</div>
      }
    </div>
    <ng-content />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-setting', '[class.ae-setting--stacked]': 'stacked()' },
})
export class AeSettingRow {
  readonly label = input.required<string>();
  readonly description = input<string>();
  readonly stacked = input(false, { transform: booleanAttribute });
}
