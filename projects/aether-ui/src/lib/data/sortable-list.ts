import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  contentChild,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  output,
  TemplateRef,
} from '@angular/core';

import { AeIconButton } from '../core/button';

export interface SortableItem {
  id: string;
  label: string;
}

/**
 * List whose order can change, by dragging a line or with its arrows. The focus follows the line. A
 * template placed inside replaces the text of a line: <ng-template let-item>.
 */
@Component({
  selector: 'ae-sortable-list',
  imports: [AeIconButton, NgTemplateOutlet],
  template: `
    <ol class="ae-sortable" [attr.aria-label]="label()">
      @for (item of items(); track item.id) {
        <li
          [attr.draggable]="!disabled()"
          (dragstart)="start($event, item)"
          (dragover)="over($event)"
          (drop)="drop($event, $index)"
          (dragend)="dragged = undefined"
        >
          <span class="ae-sortable__text">
            @if (line(); as template) {
              <ng-container
                [ngTemplateOutlet]="template"
                [ngTemplateOutletContext]="{ $implicit: item }"
              />
            } @else {
              <span class="ae-ui ae-strong">{{ item.label }}</span>
            }
          </span>
          @if (!disabled()) {
            <button
              aeIconButton
              icon="arrow-up"
              [class.is-out]="$first"
              [attr.data-move]="item.id + ':-1'"
              [label]="'Monter ' + item.label"
              (click)="step($index, -1)"
            ></button>
            <button
              aeIconButton
              icon="arrow-down"
              [class.is-out]="$last"
              [attr.data-move]="item.id + ':1'"
              [label]="'Descendre ' + item.label"
              (click)="step($index, 1)"
            ></button>
          }
        </li>
      }
    </ol>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AeSortableList<T extends SortableItem = SortableItem> {
  readonly label = input.required<string>();
  readonly items = model.required<T[]>();
  readonly disabled = input(false, { transform: booleanAttribute });
  /** After each move, the new order */
  readonly sorted = output<T[]>();

  protected readonly line = contentChild(TemplateRef);
  protected dragged?: T;
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  /** At an end of the list, the focus goes to the arrow that is left */
  protected step(index: number, by: 1 | -1) {
    const { id } = this.items()[index];
    this.move(index, index + by);
    const end = by < 0 ? 0 : this.items().length - 1;
    const arrow = index + by === end ? -by : by;
    afterNextRender(
      () =>
        this.element
          .querySelector<HTMLElement>(`[data-move="${id}:${arrow}"]`)
          ?.focus(),
      { injector: this.injector },
    );
  }

  /** Firefox only drags what carries some data */
  protected start({ dataTransfer }: DragEvent, item: T) {
    dataTransfer?.setData('text/plain', item.label);
    this.dragged = item;
  }

  protected over(event: DragEvent) {
    if (this.dragged) event.preventDefault();
  }

  protected drop(event: DragEvent, to: number) {
    const from = this.items().findIndex(({ id }) => id === this.dragged?.id);
    if (from === -1) return;
    event.preventDefault();
    if (from !== to) this.move(from, to);
  }

  private move(from: number, to: number) {
    const items = [...this.items()];
    const [item] = items.splice(from, 1);
    items.splice(to, 0, item);
    this.items.set(items);
    this.sorted.emit(items);
  }
}
