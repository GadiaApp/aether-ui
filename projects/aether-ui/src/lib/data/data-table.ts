import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  Directive,
  inject,
  input,
  model,
  TemplateRef,
} from '@angular/core';

import { AeIcon } from '../core/icon';
import { IconName } from '../core/icon-name';
import { AeSkeleton } from '../core/skeleton';
import { AeCheckbox } from '../forms/choices';

export interface TableColumn {
  key: string;
  label: string;
  /** Aligned on the right, with digits of the same width */
  numeric?: boolean;
  sortable?: boolean;
  /** Stays visible when the table scrolls sideways */
  pinned?: boolean;
  width?: string;
}

export interface TableSort {
  key: string;
  direction: 'asc' | 'desc';
}

/**
 * Draws the cells of one column: <ng-template aeCell="average" let-row>.
 */
@Directive({ selector: 'ng-template[aeCell]' })
export class AeCell {
  readonly aeCell = input.required<string>();
  readonly template = inject<TemplateRef<{ $implicit: unknown }>>(TemplateRef);
}

const LOADING_ROWS = [0, 1, 2, 3, 4];

/**
 * Dense table. It says how it should be sorted, and the page or the server sorts: a list cut
 * in pages cannot be sorted here. What is placed inside is shown when there is no row.
 */
@Component({
  selector: 'ae-data-table',
  imports: [AeCheckbox, AeIcon, AeSkeleton, NgTemplateOutlet],
  template: `
    <div
      class="ae-tablewrap"
      role="region"
      tabindex="0"
      [style.max-height]="maxHeight()"
      [attr.aria-label]="label()"
      [attr.aria-busy]="loading() || null"
    >
      <table class="ae-table">
        <thead>
          <tr>
            @if (selectable()) {
              <th scope="col" class="ae-table__choice" [class.is-pinned]="true">
                <ae-checkbox
                  aria-label="Tout sélectionner"
                  [disabled]="rows().length === 0"
                  [value]="allSelected()"
                  [indeterminate]="someSelected()"
                  (valueChange)="selectAll($event)"
                />
              </th>
            }
            @for (column of columns(); track column.key) {
              <th
                scope="col"
                [class.is-num]="column.numeric"
                [class.is-pinned]="column.pinned"
                [class.is-sortable]="column.sortable"
                [class.is-after-choice]="column.pinned && selectable()"
                [style.width]="column.width"
                [attr.aria-sort]="sortOf(column)"
              >
                @if (column.sortable) {
                  <button
                    type="button"
                    class="ae-sort"
                    (click)="sortBy(column.key)"
                  >
                    {{ column.label }}
                    <ae-icon size="sm" [name]="sortIcon(column)" />
                  </button>
                } @else {
                  {{ column.label }}
                }
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @if (loading()) {
            @for (line of loadingRows; track line) {
              <tr>
                @if (selectable()) {
                  <td></td>
                }
                @for (column of columns(); track column.key) {
                  <td><ae-skeleton height="0.875rem" /></td>
                }
              </tr>
            }
          } @else {
            @for (row of rows(); track rowId()(row)) {
              <tr [class.is-selected]="isSelected(row)">
                @if (selectable()) {
                  <td class="ae-table__choice is-pinned">
                    <ae-checkbox
                      [aria-label]="'Sélectionner ' + rowName()(row)"
                      [value]="isSelected(row)"
                      (valueChange)="select(row, $event)"
                    />
                  </td>
                }
                @for (column of columns(); track column.key) {
                  <td
                    [class.is-num]="column.numeric"
                    [class.is-pinned]="column.pinned"
                    [class.is-after-choice]="column.pinned && selectable()"
                  >
                    @if (templates().get(column.key); as template) {
                      <ng-container
                        [ngTemplateOutlet]="template"
                        [ngTemplateOutletContext]="{ $implicit: row }"
                      />
                    } @else {
                      {{ valueOf(row, column.key) }}
                    }
                  </td>
                }
              </tr>
            } @empty {
              <tr class="ae-table__none">
                <td [attr.colspan]="columns().length + (selectable() ? 1 : 0)">
                  <ng-content />
                </td>
              </tr>
            }
          }
        </tbody>
        @if (footer(); as cells) {
          <tfoot>
            <tr>
              @if (selectable()) {
                <td></td>
              }
              @for (column of columns(); track column.key) {
                <td [class.is-num]="column.numeric">{{ cells[column.key] }}</td>
              }
            </tr>
          </tfoot>
        }
      </table>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-control' },
})
export class AeDataTable<T extends object> {
  readonly label = input.required<string>();
  readonly columns = input.required<TableColumn[]>();
  readonly rows = input.required<T[]>();
  readonly rowId = input<(row: T) => string>(
    (row) => (row as { id: string }).id,
  );
  /** How a row is called when its box is read aloud */
  readonly rowName = input<(row: T) => string>((row) => this.rowId()(row));
  readonly selectable = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly footer = input<Record<string, string>>();
  readonly maxHeight = input<string>();
  readonly selected = model<string[]>([]);
  readonly sort = model<TableSort | null>(null);

  protected readonly loadingRows = LOADING_ROWS;
  private readonly cells = contentChildren(AeCell);
  protected readonly templates = computed(
    () => new Map(this.cells().map((cell) => [cell.aeCell(), cell.template])),
  );
  private readonly chosen = computed(() => new Set(this.selected()));
  private readonly chosenHere = computed(
    () => this.rows().filter((row) => this.isSelected(row)).length,
  );
  protected readonly allSelected = computed(
    () => this.rows().length > 0 && this.chosenHere() === this.rows().length,
  );
  protected readonly someSelected = computed(
    () => this.chosenHere() > 0 && !this.allSelected(),
  );

  protected isSelected(row: T) {
    return this.chosen().has(this.rowId()(row));
  }

  protected select(row: T, chosen: boolean) {
    this.change([this.rowId()(row)], chosen);
  }

  protected selectAll(chosen: boolean) {
    this.change(this.rows().map(this.rowId()), chosen);
  }

  /** What was chosen on another page of the list is kept */
  private change(ids: string[], chosen: boolean) {
    const others = this.selected().filter((id) => chosen || !ids.includes(id));
    const added = ids.filter((id) => chosen && !others.includes(id));
    this.selected.set([...others, ...added]);
  }

  protected valueOf(row: T, key: string) {
    return (row as Record<string, unknown>)[key];
  }

  protected sortBy(key: string) {
    const sort = this.sort();
    const reversed = sort?.key === key && sort.direction === 'asc';
    this.sort.set({ key, direction: reversed ? 'desc' : 'asc' });
  }

  protected sortOf({ key, sortable }: TableColumn) {
    if (!sortable) return null;
    const sort = this.sort();
    if (sort?.key !== key) return 'none';
    return sort.direction === 'asc' ? 'ascending' : 'descending';
  }

  protected sortIcon(column: TableColumn): IconName {
    const icons: Record<string, IconName> = {
      ascending: 'caret-up',
      descending: 'caret-down',
    };
    return icons[this.sortOf(column) ?? ''] ?? 'caret-up-down';
  }
}
