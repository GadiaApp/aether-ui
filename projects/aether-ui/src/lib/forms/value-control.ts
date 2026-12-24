import {
  booleanAttribute,
  computed,
  Directive,
  forwardRef,
  input,
  ModelSignal,
  signal,
  Type,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

/**
 * Lets the forms of Angular read and write a control.
 */
export const provideValueAccessor = (control: () => Type<unknown>) => ({
  provide: NG_VALUE_ACCESSOR,
  useExisting: forwardRef(control),
  multi: true,
});

/**
 * Control that works with [(value)] and with the forms of Angular.
 */
@Directive({ host: { '(focusout)': 'touch()' } })
export abstract class ValueControl<T> implements ControlValueAccessor {
  abstract readonly value: ModelSignal<T>;
  readonly disabled = input(false, { transform: booleanAttribute });

  private readonly disabledByForm = signal(false);
  protected readonly isDisabled = computed(
    () => this.disabled() || this.disabledByForm(),
  );
  private notify: (value: T) => void = () => undefined;
  protected touch: () => void = () => undefined;

  writeValue(value: T) {
    this.value.set(value);
  }

  registerOnChange(notify: (value: T) => void) {
    this.notify = notify;
  }

  registerOnTouched(touch: () => void) {
    this.touch = touch;
  }

  setDisabledState(disabled: boolean) {
    this.disabledByForm.set(disabled);
  }

  protected change(value: T) {
    this.value.set(value);
    this.notify(value);
  }
}
