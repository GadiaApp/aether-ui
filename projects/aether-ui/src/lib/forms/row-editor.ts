import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';

import { AeButton, AeIconButton } from '../core/button';
import { AeIcon } from '../core/icon';
import { nextId } from '../shared/ids';
import { AeInput } from './input';

export type EditedRow = Record<string, string>;

export interface EditedColumn {
  key: string;
  label: string;
  /** A choice when there are options. If not, a text, a number or an hour */
  options?: { value: string; label: string }[];
  type?: 'text' | 'number' | 'time';
}

/**
 * Lines with the same few fields, that can be added and taken away: the lessons of a course, the
 * hours of a day. The page checks them, and gives the problem of each line.
 */
@Component({
  selector: 'ae-row-editor',
  imports: [AeButton, AeIcon, AeIconButton, AeInput],
  template: `
    <div class="ae-rowedit__scroll">
      <table>
        <caption class="ae-sr">
          {{ label() }}
        </caption>
        <thead>
          <tr>
            <th scope="col">{{ rowName() }}</th>
            @for (column of columns(); track column.key) {
              <th scope="col">{{ column.label }}</th>
            }
            <th scope="col"><span class="ae-sr">Retirer</span></th>
          </tr>
        </thead>
        <tbody>
          @for (row of shown(); track $index; let index = $index) {
            <tr>
              <th scope="row">
                {{ index + 1 }}
                @if (row.problem) {
                  <ae-icon size="sm" weight="fill" name="warning-circle" />
                }
              </th>
              @for (column of columns(); track column.key) {
                <td>
                  @if (column.options) {
                    <select
                      #choice
                      aeInput
                      [attr.aria-label]="nameOf(column, index)"
                      [attr.aria-describedby]="
                        row.problem ? problemId(index) : null
                      "
                      (change)="write(index, column.key, choice.value)"
                    >
                      @for (option of column.options; track option.value) {
                        <option
                          [value]="option.value"
                          [selected]="option.value === row.values[column.key]"
                        >
                          {{ option.label }}
                        </option>
                      }
                    </select>
                  } @else {
                    <input
                      #field
                      aeInput
                      [type]="column.type ?? 'text'"
                      [value]="row.values[column.key] ?? ''"
                      [attr.aria-label]="nameOf(column, index)"
                      [attr.aria-invalid]="!!row.problem || null"
                      [attr.aria-describedby]="
                        row.problem ? problemId(index) : null
                      "
                      (input)="write(index, column.key, field.value)"
                    />
                  }
                </td>
              }
              <td>
                <button
                  aeIconButton
                  icon="trash"
                  [label]="
                    'Retirer ' + rowName().toLowerCase() + ' ' + (index + 1)
                  "
                  (click)="remove(index)"
                ></button>
              </td>
            </tr>
            @if (row.problem) {
              <tr class="ae-rowedit__problem">
                <td [attr.colspan]="columns().length + 2">
                  <span role="alert" [id]="problemId(index)">{{
                    row.problem
                  }}</span>
                </td>
              </tr>
            }
          }
        </tbody>
      </table>
    </div>
    <div class="ae-row-between">
      <button aeButton size="sm" icon="plus" (click)="add()">
        {{ addLabel() }}
      </button>
      <ng-content />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-rowedit' },
})
export class AeRowEditor {
  readonly label = input.required<string>();
  /** What a line is, for example "Séance" */
  readonly rowName = input.required<string>();
  readonly addLabel = input('Ajouter une ligne');
  readonly columns = input.required<EditedColumn[]>();
  readonly rows = model.required<EditedRow[]>();
  /** What a new line starts with */
  readonly blank = input<EditedRow>({});
  /** Problem of each line, in the same order. Undefined when there is none */
  readonly problems = input<(string | undefined)[]>([]);

  private readonly id = nextId('ae-rowedit');
  protected readonly shown = computed(() =>
    this.rows().map((values, index) => ({
      values,
      problem: this.problems()[index],
    })),
  );

  protected nameOf(column: EditedColumn, index: number) {
    return `${column.label}, ${this.rowName().toLowerCase()} ${index + 1}`;
  }

  protected problemId(index: number) {
    return `${this.id}-${index}`;
  }

  protected write(index: number, key: string, value: string) {
    this.rows.update((rows) =>
      rows.map((row, at) => (at === index ? { ...row, [key]: value } : row)),
    );
  }

  protected add() {
    this.rows.update((rows) => [...rows, { ...this.blank() }]);
  }

  protected remove(index: number) {
    this.rows.update((rows) => rows.filter((_, at) => at !== index));
  }
}
