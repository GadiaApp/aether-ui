import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
  signal,
} from '@angular/core';

import { AeInput } from './input';
import { provideValueAccessor, ValueControl } from './value-control';

const REFUSED = { digits: /\D/g, letters: /[^a-z0-9]/gi };

/**
 * Code typed in one box per character. The boxes are only drawn: a single transparent field lies on
 * top and receives everything. A whole code can be pasted or filled by a password manager, and a
 * screen reader meets one field with one name.
 */
@Component({
  selector: 'ae-code-input',
  imports: [AeInput],
  template: `
    <div class="ae-code__boxes" aria-hidden="true">
      @for (box of boxes(); track $index) {
        <span
          data-box
          [class.is-active]="box.isActive"
          [class.is-half]="box.startsHalf"
          [class.is-empty]="box.isActive && !box.character"
          >{{ box.character }}</span
        >
      }
    </div>
    <input
      #control
      aeInput
      class="ae-code__field"
      type="text"
      autocorrect="off"
      autocapitalize="none"
      spellcheck="false"
      [disabled]="isDisabled()"
      [attr.aria-label]="label()"
      [attr.inputmode]="kind() === 'digits' ? 'numeric' : 'text'"
      [attr.autocomplete]="kind() === 'digits' ? 'one-time-code' : 'off'"
      [value]="value()"
      (input)="read($event)"
      (paste)="paste($event)"
      (focus)="enter()"
      (blur)="active.set(null)"
      (click)="pick($event)"
      (keydown)="walk($event)"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(() => AeCodeInput)],
  host: { class: 'ae-code' },
})
export class AeCodeInput extends ValueControl<string> {
  readonly value = model('');
  /** Not needed inside an ae-field */
  readonly label = input<string>();
  readonly length = input(6);
  /** "letters" also takes digits */
  readonly kind = input<keyof typeof REFUSED>('digits');
  /** The last box has just been filled */
  readonly filled = output<string>();

  protected readonly active = signal<number | null>(null);
  protected readonly boxes = computed(() =>
    Array.from({ length: this.length() }, (_, index) => ({
      character: this.value()[index] ?? '',
      isActive: this.active() === index,
      startsHalf: index === this.length() / 2,
    })),
  );

  constructor() {
    super();
    this.mirror((control) => {
      if (control.value !== this.value()) control.value = this.value();
    });
  }

  /** The next character replaces the whole code */
  selectAll() {
    this.control.setSelectionRange(0, this.value().length);
    this.active.set(0);
  }

  private get control() {
    return this.controls()[0].nativeElement;
  }

  protected enter() {
    if (this.value().length === this.length()) this.selectAll();
    else this.moveTo(this.value().length);
  }

  /** A whole code takes the place of what was typed, wherever the cursor is */
  protected paste(event: ClipboardEvent) {
    const text = this.clean(event.clipboardData?.getData('text') ?? '');
    if (text.length !== this.length()) return;
    event.preventDefault();
    this.control.value = text;
    this.read(event);
  }

  /** After an erased character, nothing is selected: the next one takes its place */
  protected read(event: Event) {
    const { control } = this;
    const caret = control.selectionStart ?? control.value.length;
    const before = this.clean(control.value.slice(0, caret)).length;
    const text = this.clean(control.value).slice(0, this.length());
    if (control.value !== text) control.value = text;
    this.change(text);
    if ((event as InputEvent).inputType?.startsWith('delete')) {
      control.setSelectionRange(before, before);
      this.active.set(Math.min(before, this.length() - 1));
      return;
    }
    this.moveTo(before);
    if (text.length === this.length()) this.filled.emit(text);
  }

  protected pick({ clientX }: MouseEvent) {
    const boxes = [
      ...this.control.parentElement!.querySelectorAll('[data-box]'),
    ];
    const index = boxes.findIndex(
      (box) => clientX <= box.getBoundingClientRect().right,
    );
    this.moveTo(index < 0 ? boxes.length : index);
  }

  protected walk(event: KeyboardEvent) {
    const places: Record<string, number> = {
      ArrowLeft: (this.active() ?? 0) - 1,
      ArrowRight: (this.active() ?? 0) + 1,
      Home: 0,
      End: this.length(),
    };
    const place = places[event.key];
    if (place === undefined) return;
    if (event.shiftKey || event.metaKey || event.ctrlKey) return;
    event.preventDefault();
    this.moveTo(place);
  }

  /** Selects the character of a box: the next key replaces it, instead of pushing the others */
  private moveTo(position: number) {
    const last = Math.min(this.control.value.length, this.length() - 1);
    const start = Math.max(0, Math.min(position, last));
    this.control.setSelectionRange(start, start + 1);
    this.active.set(start);
  }

  private clean(text: string) {
    return text.replace(REFUSED[this.kind()], '');
  }
}
