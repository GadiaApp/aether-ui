import {
  booleanAttribute,
  computed,
  Directive,
  effect,
  ElementRef,
  forwardRef,
  input,
  ModelSignal,
  signal,
  Type,
  viewChildren,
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
 * Control that works with [(value)] and with the forms of Angular. Its template marks the
 * controls of the browser with #control.
 */
@Directive({ host: { '(focusout)': 'leave($event)' } })
export abstract class ValueControl<T> implements ControlValueAccessor {
  abstract readonly value: ModelSignal<T>;
  readonly disabled = input(false, { transform: booleanAttribute });

  private readonly disabledByForm = signal(false);
  protected readonly isDisabled = computed(
    () => this.disabled() || this.disabledByForm(),
  );
  protected readonly controls =
    viewChildren<ElementRef<HTMLInputElement>>('control');
  private notify: (value: T) => void = () => undefined;
  private touch: () => void = () => undefined;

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

  /** Moves the focus to the chosen answer, or to the first control */
  focus() {
    const controls = this.controls().map(({ nativeElement }) => nativeElement);
    (controls.find(({ checked }) => checked) ?? controls[0])?.focus();
  }

  /** Going from one part of the control to another is not leaving it */
  protected leave({ currentTarget, relatedTarget }: FocusEvent) {
    const host = currentTarget as HTMLElement;
    if (!host.contains(relatedTarget as Node | null)) this.touch();
  }

  /**
   * Writes the value in the browser again after each change. A form can refuse one and put the
   * old value back at once: the bindings of the template then see nothing to do.
   */
  protected mirror(write: (control: HTMLInputElement, index: number) => void) {
    effect(() => {
      this.value();
      this.controls().forEach(({ nativeElement }, index) =>
        write(nativeElement, index),
      );
    });
  }

  protected change(value: T) {
    this.value.set(value);
    this.notify(value);
  }
}
