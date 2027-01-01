import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  model,
} from '@angular/core';

import { AeIcon } from '../core/icon';
import { IconName } from '../core/icon-name';
import { nextId } from '../shared/ids';
import { AeField } from './field';
import { provideValueAccessor, ValueControl } from './value-control';

/**
 * Box to tick. Without a visible label, give it an aria-label.
 */
@Component({
  selector: 'ae-checkbox',
  imports: [AeIcon],
  template: `
    <label
      class="ae-check"
      [class.is-checked]="value()"
      [class.is-indeterminate]="indeterminate()"
      [class.is-disabled]="isDisabled()"
    >
      <input
        #control
        type="checkbox"
        class="ae-sr"
        [checked]="value()"
        [indeterminate]="indeterminate()"
        [disabled]="isDisabled()"
        [attr.id]="fieldId"
        [attr.aria-describedby]="field?.describedBy()"
        [attr.aria-invalid]="field?.invalid() || null"
        [attr.aria-required]="field?.required() || null"
        [attr.aria-label]="ariaLabel()"
        (change)="change(control.checked)"
      />
      <span class="ae-check__box">
        <ae-icon
          weight="bold"
          size="sm"
          [name]="indeterminate() ? 'minus' : 'check'"
        />
      </span>
      @if (label()) {
        <span class="ae-check__text">
          <span class="ae-check__label">{{ label() }}</span>
          @if (hint()) {
            <span class="ae-check__hint">{{ hint() }}</span>
          }
        </span>
      }
    </label>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(() => AeCheckbox)],
  host: { '[attr.aria-label]': 'null', '[class.ae-check--tall]': 'tall()' },
})
export class AeCheckbox extends ValueControl<boolean> {
  readonly value = model(false);
  readonly label = input<string>();
  readonly hint = input<string>();
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly indeterminate = input(false, { transform: booleanAttribute });
  /** Takes a whole line of a list, for a finger */
  readonly tall = input(false, { transform: booleanAttribute });

  protected readonly field = inject(AeField, { optional: true });
  protected readonly fieldId = this.field?.claim(inject(DestroyRef));

  constructor() {
    super();
    this.mirror((control) => (control.checked = this.value()));
  }
}

/**
 * Setting that applies at once.
 */
@Component({
  selector: 'ae-switch',
  template: `
    <label
      class="ae-switch"
      [class.is-on]="value()"
      [class.is-disabled]="isDisabled()"
    >
      <input
        #control
        type="checkbox"
        role="switch"
        class="ae-sr"
        [checked]="value()"
        [disabled]="isDisabled()"
        [attr.id]="fieldId"
        [attr.aria-describedby]="field?.describedBy()"
        [attr.aria-invalid]="field?.invalid() || null"
        [attr.aria-required]="field?.required() || null"
        [attr.aria-label]="ariaLabel()"
        (change)="change(control.checked)"
      />
      <span class="ae-switch__track"
        ><span class="ae-switch__knob"></span
      ></span>
      @if (label()) {
        <span class="ae-check__label">{{ label() }}</span>
      }
    </label>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(() => AeSwitch)],
  host: { '[attr.aria-label]': 'null' },
})
export class AeSwitch extends ValueControl<boolean> {
  readonly value = model(false);
  readonly label = input<string>();
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });

  protected readonly field = inject(AeField, { optional: true });
  protected readonly fieldId = this.field?.claim(inject(DestroyRef));

  constructor() {
    super();
    this.mirror((control) => (control.checked = this.value()));
  }
}

export interface ChoiceOption<T = string> {
  value: T;
  label: string;
  hint?: string;
  /** Short text on the right, in a list only */
  aside?: string;
  icon?: IconName;
  disabled?: boolean;
  /** What this answer would break, in a choice list only */
  warnings?: string[];
}

/**
 * One answer among a few, all visible. The arrow keys come from the browser.
 */
@Component({
  selector: 'ae-radio-group',
  template: `
    @for (option of options(); track option.value) {
      <label
        class="ae-check"
        [class.is-checked]="option.value === value()"
        [class.is-disabled]="isDisabled() || option.disabled"
      >
        <input
          #control
          type="radio"
          class="ae-sr"
          [name]="name"
          [checked]="option.value === value()"
          [disabled]="isDisabled() || option.disabled"
          (change)="change(option.value)"
        />
        <span class="ae-check__box ae-check__box--round">
          <span class="ae-check__dot"></span>
        </span>
        <span class="ae-check__text">
          <span class="ae-check__label">{{ option.label }}</span>
          @if (option.hint) {
            <span class="ae-check__hint">{{ option.hint }}</span>
          }
        </span>
      </label>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(() => AeRadioGroup)],
  host: {
    class: 'ae-choices',
    '[class.ae-choices--cards]': "layout() === 'cards'",
    role: 'radiogroup',
    '[attr.aria-label]': 'label()',
    '[attr.aria-labelledby]': 'label() ? null : field?.labelId',
    '[attr.aria-describedby]': 'field?.describedBy() ?? null',
    '[attr.aria-invalid]': 'field?.invalid() || null',
    '[attr.aria-required]': 'field?.required() || null',
  },
})
export class AeRadioGroup<T = string> extends ValueControl<T | null> {
  /** Cards are side by side when there is room */
  readonly layout = input<'list' | 'cards'>('list');
  readonly value = model<T | null>(null);
  readonly options = input.required<ChoiceOption<T>[]>();
  readonly label = input<string>();

  protected readonly field = inject(AeField, { optional: true });
  protected readonly name = nextId('ae-radio');

  constructor() {
    super();
    this.mirror((control, index) => {
      control.checked = this.options()[index]?.value === this.value();
    });
  }
}

/**
 * Switches between two to four views of the same thing.
 */
@Component({
  selector: 'ae-segmented-control',
  imports: [AeIcon],
  template: `
    @for (option of options(); track option.value) {
      <label
        class="ae-segment__item"
        [class.is-selected]="option.value === value()"
        [class.is-disabled]="isDisabled() || option.disabled"
      >
        <input
          #control
          type="radio"
          class="ae-sr"
          [name]="name"
          [checked]="option.value === value()"
          [disabled]="isDisabled() || option.disabled"
          (change)="change(option.value)"
        />
        @if (option.icon; as icon) {
          <ae-icon
            size="sm"
            [name]="icon"
            [weight]="option.value === value() ? 'fill' : 'regular'"
          />
        }
        {{ option.label }}
      </label>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(() => AeSegmentedControl)],
  host: {
    class: 'ae-segment',
    role: 'radiogroup',
    '[attr.aria-label]': 'label()',
  },
})
export class AeSegmentedControl<T = string> extends ValueControl<T | null> {
  readonly value = model<T | null>(null);
  readonly options = input.required<ChoiceOption<T>[]>();
  readonly label = input.required<string>();

  protected readonly name = nextId('ae-segment');

  constructor() {
    super();
    this.mirror((control, index) => {
      control.checked = this.options()[index]?.value === this.value();
    });
  }
}

/**
 * One answer among a few, on full lines that are easy to press. Use the hint to say why an answer
 * comes first.
 */
@Component({
  selector: 'ae-choice-list',
  imports: [AeIcon],
  template: `
    @for (option of options(); track option.value) {
      <label
        class="ae-choicelist__item"
        [class.is-selected]="option.value === value()"
        [class.is-disabled]="isDisabled() || option.disabled"
      >
        <input
          #control
          type="radio"
          class="ae-sr"
          [name]="name"
          [checked]="option.value === value()"
          [disabled]="isDisabled() || option.disabled"
          (change)="change(option.value)"
        />
        @if (option.icon; as icon) {
          <ae-icon [name]="icon" />
        }
        <span class="ae-choicelist__text">
          <span class="ae-body">{{ option.label }}</span>
          @if (option.hint) {
            &ngsp;<span class="ae-small ae-muted">{{ option.hint }}</span>
          }
          @for (warning of option.warnings; track warning) {
            &ngsp;<span class="ae-small ae-choicelist__warning"
              ><ae-icon size="sm" weight="fill" name="warning" />{{
                warning
              }}</span
            >
          }
        </span>
        @if (option.aside) {
          &ngsp;<span class="ae-small ae-num">{{ option.aside }}</span>
        }
        @if (option.value === value()) {
          <ae-icon weight="fill" name="check-circle" />
        }
      </label>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(() => AeChoiceList)],
  host: {
    class: 'ae-choicelist',
    '[class.ae-choicelist--cards]': 'cards()',
    role: 'radiogroup',
    '[attr.aria-label]': 'label()',
  },
})
export class AeChoiceList<T = string> extends ValueControl<T | null> {
  readonly value = model<T | null>(null);
  readonly options = input.required<ChoiceOption<T>[]>();
  readonly label = input.required<string>();
  /** Separate cards, for people or things to compare */
  readonly cards = input(false, { transform: booleanAttribute });

  protected readonly name = nextId('ae-choicelist');

  constructor() {
    super();
    this.mirror((control, index) => {
      control.checked = this.options()[index]?.value === this.value();
    });
  }
}
