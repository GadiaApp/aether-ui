import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  signal,
} from '@angular/core';
import { AeCheckbox, AeSearchField } from '@gadia/aether-ui';

export interface PickableItem {
  id: string;
  name: string;
  /** Tells two items of the same name from each other */
  hint?: string;
}

/** Without accents nor capitals: nobody types them in a search */
const plain = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/**
 * Several items among many, with a search. What is chosen stays so while something else is looked
 * for, and "choose all" only takes what is shown.
 */
@Component({
  selector: 'ae-pick-many',
  imports: [AeCheckbox, AeSearchField],
  template: `
    <ae-search-field
      [label]="searchLabel()"
      [placeholder]="searchLabel()"
      [value]="search()"
      (valueChange)="search.set($event ?? '')"
    />
    @if (found().length > 1) {
      <ae-checkbox
        [label]="'Tout choisir (' + found().length + ')'"
        [value]="isAll()"
        (valueChange)="chooseAll($event)"
      />
    }
    <ul class="ae-pickmany__list" [attr.aria-label]="label()">
      @for (item of found(); track item.id) {
        <li>
          <ae-checkbox
            [label]="item.name"
            [hint]="item.hint || undefined"
            [value]="picked().has(item.id)"
            (valueChange)="toggle([item.id], $event)"
          />
        </li>
      } @empty {
        <li class="ae-ui ae-muted">Rien de ce nom.</li>
      }
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-pickmany' },
})
export class AePickMany {
  readonly label = input.required<string>();
  readonly searchLabel = input.required<string>();
  readonly items = input.required<PickableItem[]>();
  readonly chosen = model<string[]>([]);

  protected readonly search = signal('');
  protected readonly found = computed(() => {
    const text = plain(this.search().trim());
    return this.items().filter(({ name, hint = '' }) =>
      plain(`${name} ${hint}`).includes(text),
    );
  });
  protected readonly picked = computed(() => new Set(this.chosen()));
  protected readonly isAll = computed(() =>
    this.found().every(({ id }) => this.picked().has(id)),
  );

  protected chooseAll(isIn: boolean) {
    this.toggle(
      this.found().map(({ id }) => id),
      isIn,
    );
  }

  protected toggle(ids: string[], isIn: boolean) {
    const others = this.chosen().filter((id) => !ids.includes(id));
    this.chosen.set(isIn ? [...others, ...ids] : others);
  }
}
