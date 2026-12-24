import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';

import { AeIcon } from '../core/icon';
import { AeField } from './field';

/**
 * Same reading of "accept" as the window of the browser: an extension, a type, or a family
 * of types such as image/*
 */
const accepts = (file: File, accept: string) =>
  accept
    .split(',')
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean)
    .some((rule) => {
      if (rule.startsWith('.')) return file.name.toLowerCase().endsWith(rule);
      if (rule.endsWith('/*')) return file.type.startsWith(rule.slice(0, -1));
      return file.type === rule;
    });

/**
 * Chooses files, or receives those dropped on it. The server checks them again.
 */
@Component({
  selector: 'ae-file-drop',
  imports: [AeIcon],
  template: `
    <label
      class="ae-file"
      [class.is-dragging]="dragging()"
      [class.is-disabled]="disabled()"
      (dragover)="hover($event)"
      (dragleave)="dragging.set(false)"
      (drop)="drop($event)"
    >
      <input
        #control
        type="file"
        class="ae-sr"
        [attr.id]="fieldId"
        [attr.aria-describedby]="field?.describedBy()"
        [attr.aria-invalid]="field?.invalid() || null"
        [attr.aria-required]="field?.required() || null"
        [accept]="accept()"
        [multiple]="multiple()"
        [disabled]="disabled()"
        (change)="take(control.files); control.value = ''"
      />
      <ae-icon name="upload-simple" size="lg" />
      <span class="ae-check__text">
        <span class="ae-ui ae-strong">{{ label() }}</span>
        @if (hint()) {
          <span class="ae-small ae-subtle">{{ hint() }}</span>
        }
      </span>
    </label>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-control' },
})
export class AeFileDrop {
  readonly label = input('Déposer un fichier ou parcourir');
  readonly hint = input<string>();
  readonly accept = input('');
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly picked = output<File[]>();
  readonly refused = output<File[]>();

  protected readonly field = inject(AeField, { optional: true });
  protected readonly fieldId = this.field?.claim(inject(DestroyRef));
  protected readonly dragging = signal(false);

  protected hover(event: DragEvent) {
    event.preventDefault();
    this.dragging.set(!this.disabled());
  }

  protected drop(event: DragEvent) {
    event.preventDefault();
    this.dragging.set(false);
    if (!this.disabled()) this.take(event.dataTransfer?.files);
  }

  protected take(list: FileList | null | undefined) {
    const files = [...(list ?? [])];
    const isAccepted = (file: File) =>
      this.accept().trim() === '' || accepts(file, this.accept());
    const accepted = files.filter(isAccepted);
    const kept = this.multiple() ? accepted : accepted.slice(0, 1);
    const others = files.filter((file) => !kept.includes(file));
    if (kept.length > 0) this.picked.emit(kept);
    if (others.length > 0) this.refused.emit(others);
  }
}
