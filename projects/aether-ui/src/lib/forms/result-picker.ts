import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
} from '@angular/core';

import { plural } from '../shared/french';
import { AeSearchField } from './text-controls';

export interface FoundItem {
  id: string;
  label: string;
  /** Tells two items of the same name apart */
  detail?: string;
}

/**
 * Finds one item by its name. The page asks for the results while the text changes: null means that
 * there is no answer yet for this text.
 */
@Component({
  selector: 'ae-result-picker',
  imports: [AeSearchField],
  template: `
    <ae-search-field
      [label]="label()"
      [placeholder]="placeholder()"
      [value]="text()"
      (valueChange)="text.set($event ?? '')"
      (keydown.enter)="$event.preventDefault()"
    />
    <p role="status" class="ae-small ae-muted">{{ summary() }}</p>
    @if (results()?.length) {
      <ul class="ae-results" [attr.aria-label]="'Résultats, ' + label()">
        @for (item of shown(); track item.id) {
          <li>
            <button type="button" (click)="pick(item)">
              <span class="ae-ui ae-strong">{{ item.label }}</span>
              @if (item.detail) {
                &ngsp;<span class="ae-small ae-muted">{{ item.detail }}</span>
              }
            </button>
          </li>
        }
      </ul>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-stack' },
})
export class AeResultPicker<T extends FoundItem = FoundItem> {
  readonly label = input.required<string>();
  readonly placeholder = input('Deux lettres au moins');
  readonly text = model('');
  readonly results = input.required<T[] | null>();
  /** How many are shown. With more, the person has to be more precise */
  readonly most = input(8);
  readonly picked = output<T>();

  protected readonly shown = computed(() =>
    (this.results() ?? []).slice(0, this.most()),
  );
  protected readonly summary = computed(() => {
    const count = this.results()?.length;
    if (count === undefined) return '';
    if (count === 0) return 'Aucun nom ne correspond.';
    if (count > this.most()) return 'D’autres noms correspondent : précisez.';
    return plural(count, 'résultat');
  });

  protected pick(item: T) {
    this.text.set('');
    this.picked.emit(item);
  }
}
