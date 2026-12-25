import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  AeAccordion,
  AeAccordionItem,
  AeBulkActionBar,
  AeCell,
  AeDataTable,
  TableColumn,
  TableSort,
} from '.';

interface Pupil {
  id: string;
  name: string;
  average: number;
}

@Component({
  imports: [AeAccordion, AeAccordionItem, AeBulkActionBar, AeCell, AeDataTable],
  template: `
    <ae-data-table
      label="Élèves"
      selectable
      [columns]="columns"
      [rows]="rows()"
      [loading]="loading()"
      [rowName]="nameOf"
      [footer]="{ average: '12,5' }"
      [(selected)]="selected"
      [(sort)]="sort"
    >
      <ng-template aeCell="average" let-row
        ><b>{{ row.average }}/20</b></ng-template
      >
      <p id="none">Aucun élève</p>
    </ae-data-table>
    <ae-bulk-action-bar
      [count]="selected().length"
      (cleared)="selected.set([])"
    >
      <span aeHint>Une seule fois.</span>
      <button>Écrire</button>
    </ae-bulk-action-bar>
    <ae-accordion single>
      @if (contacts()) {
        <ae-accordion-item id="a" heading="Contacts" [open]="true"
          >Téléphone</ae-accordion-item
        >
      }
      <ae-accordion-item id="b" heading="Santé">Allergies</ae-accordion-item>
    </ae-accordion>
  `,
})
class Host {
  readonly columns: TableColumn[] = [
    { key: 'name', label: 'Nom', sortable: true, pinned: true },
    { key: 'average', label: 'Moyenne', numeric: true, sortable: true },
  ];
  readonly rows = signal<Pupil[]>([
    { id: 'a', name: 'Ada', average: 15 },
    { id: 'b', name: 'Bob', average: 10 },
  ]);
  readonly loading = signal(false);
  readonly contacts = signal(true);
  readonly selected = signal<string[]>([]);
  readonly sort = signal<TableSort | null>(null);
  readonly nameOf = ({ name }: Pupil) => name;
}

describe('data', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  const find = <T extends HTMLElement>(selector: string) =>
    fixture.nativeElement.querySelector(selector) as T;
  const all = <T extends HTMLElement>(selector: string) =>
    [...fixture.nativeElement.querySelectorAll(selector)] as T[];

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    document.body.append(fixture.nativeElement);
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  afterEach(() => fixture.destroy());

  it('shows the rows, with a cell drawn by the page', () => {
    expect(all('tbody tr').length).toBe(2);
    expect(find('tbody tr td:last-child b').textContent).toBe('15/20');
    expect(find('tfoot td:last-child').textContent?.trim()).toBe('12,5');
    expect(find('#none')).toBeNull();
  });

  it('can be reached and scrolled with the keyboard', () => {
    const region = find('.ae-tablewrap');
    expect(region.tabIndex).toBe(0);
    expect(region.getAttribute('role')).toBe('region');
    expect(region.getAttribute('aria-label')).toBe('Élèves');
  });

  it('sorts one way, then the other', async () => {
    const header = all('thead th')[2];
    expect(header.getAttribute('aria-sort')).toBe('none');
    header.querySelector('button')?.click();
    await fixture.whenStable();
    expect(host.sort()).toEqual({ key: 'average', direction: 'asc' });
    expect(header.getAttribute('aria-sort')).toBe('ascending');
    header.querySelector('button')?.click();
    expect(host.sort()).toEqual({ key: 'average', direction: 'desc' });
  });

  it('selects one row, then all of them', async () => {
    const [every, ada] = all<HTMLInputElement>('ae-checkbox input');
    expect(ada.getAttribute('aria-label')).toBe('Sélectionner Ada');
    ada.click();
    await fixture.whenStable();
    expect(host.selected()).toEqual(['a']);
    expect(every.indeterminate).toBeTrue();
    expect(find('ae-bulk-action-bar').textContent).toContain('1 sélectionné');
    const buttons = all('ae-bulk-action-bar button');
    expect(buttons.map((button) => button.textContent?.trim())).toEqual([
      'Tout désélectionner',
      'Écrire',
    ]);
    every.click();
    await fixture.whenStable();
    expect(host.selected()).toEqual(['a', 'b']);
    expect(find('ae-bulk-action-bar').textContent).toContain('2 sélectionnés');
    every.click();
    await fixture.whenStable();
    expect(host.selected()).toEqual([]);
    expect(find('[role="region"] .ae-actionbar__count')).toBeNull();
  });

  it('keeps the selection made on another page', async () => {
    host.selected.set(['z']);
    await fixture.whenStable();
    all<HTMLInputElement>('ae-checkbox input')[0].click();
    expect(host.selected()).toEqual(['z', 'a', 'b']);
  });

  it('says that there is nothing, or that it is coming', async () => {
    host.rows.set([]);
    await fixture.whenStable();
    expect(find('#none')).not.toBeNull();
    host.loading.set(true);
    await fixture.whenStable();
    expect(find('#none')).toBeNull();
    expect(find('.ae-tablewrap').getAttribute('aria-busy')).toBe('true');
    expect(all('ae-skeleton').length).toBeGreaterThan(0);
  });

  it('opens one part at a time', async () => {
    const [contacts, health] = all('ae-accordion-item button');
    expect(contacts.getAttribute('aria-expanded')).toBe('true');
    health.click();
    await fixture.whenStable();
    expect(health.getAttribute('aria-expanded')).toBe('true');
    expect(contacts.getAttribute('aria-expanded')).toBe('false');
    const body = document.getElementById(
      contacts.getAttribute('aria-controls') ?? '',
    );
    expect(body?.hidden).toBeTrue();
  });

  it('forgets a part that has been removed', async () => {
    const errors = spyOn(console, 'error');
    const [, health] = all('ae-accordion-item button');
    host.contacts.set(false);
    await fixture.whenStable();
    health.click();
    await fixture.whenStable();
    expect(health.getAttribute('aria-expanded')).toBe('true');
    expect(errors).not.toHaveBeenCalled();
  });
});
