import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  AeNamePreview,
  AeSortableList,
  AeTimeline,
  SortableItem,
  TimelineRow,
} from './data';
import {
  AeCheckboxGroup,
  AeCodeInput,
  AeResultPicker,
  AeRowEditor,
  EditedRow,
  FoundItem,
} from './forms';
import { AeSteps } from './navigation';
import { AeSubjectColorPicker } from './patterns';

@Component({
  imports: [
    AeCheckboxGroup,
    AeCodeInput,
    AeNamePreview,
    AeResultPicker,
    AeRowEditor,
    AeSortableList,
    AeSteps,
    AeSubjectColorPicker,
    AeTimeline,
  ],
  template: `
    <ae-timeline from="2027-01-01" to="2027-04-10" [rows]="timeline" />
    <ae-sortable-list
      label="Niveaux"
      [(items)]="items"
      (sorted)="sorted = $event"
    />
    <ae-steps
      [steps]="[
        { name: 'Un' },
        { name: 'Deux', skipped: 'CSV' },
        { name: 'T' },
      ]"
      [current]="3"
    />
    <ae-name-preview [names]="['B1', 'B2']" [taken]="['B2']" />
    <ae-row-editor
      label="Séances"
      rowName="Séance"
      [columns]="columns"
      [blank]="{ length: '2' }"
      [problems]="problems()"
      [(rows)]="rows"
    />
    <ae-code-input label="Code" [(value)]="code" (filled)="filled = $event" />
    <ae-result-picker
      label="Nom"
      [most]="2"
      [results]="results()"
      [(text)]="text"
      (picked)="picked = $event"
    />
    <ae-subject-color-picker [(value)]="color" />
    <ae-checkbox-group label="Types" [options]="types" [(value)]="chosen" />
  `,
})
class Host {
  readonly timeline: TimelineRow[] = [
    {
      label: 'Fermetures',
      namesBelow: true,
      bars: [
        { name: 'Noël', from: '2027-01-11', to: '2027-01-20' },
        { name: 'Trop près', from: '2027-01-12', to: '2027-01-12' },
      ],
    },
  ];
  readonly items = signal<SortableItem[]>([
    { id: 'a', label: 'Seconde' },
    { id: 'b', label: 'Première' },
    { id: 'c', label: 'Terminale' },
  ]);
  readonly columns = [
    {
      key: 'length',
      label: 'Durée',
      options: [
        { value: '1', label: '1 h' },
        { value: '2', label: '2 h' },
      ],
    },
    { key: 'from', label: 'Début', type: 'time' as const },
  ];
  readonly rows = signal<EditedRow[]>([{ length: '1', from: '08:00' }]);
  readonly problems = signal<(string | undefined)[]>([]);
  readonly code = signal('');
  readonly text = signal('ben');
  readonly results = signal<FoundItem[] | null>(null);
  readonly color = signal(4);
  readonly types = [
    { value: 'a', label: 'Cours' },
    { value: 'b', label: 'Sciences' },
  ];
  readonly chosen = signal(['a']);
  sorted?: SortableItem[];
  filled?: string;
  picked?: FoundItem;
}

describe('parts for any page', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  const all = <T extends HTMLElement>(selector: string) =>
    [...fixture.nativeElement.querySelectorAll(selector)] as T[];
  const text = (selector: string) =>
    all(selector)[0].textContent!.replace(/\s+/g, ' ').trim();
  const type = (field: HTMLInputElement, value: string, inputType: string) => {
    field.value = value;
    field.setSelectionRange(value.length, value.length);
    field.dispatchEvent(new InputEvent('input', { inputType }));
  };

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    document.body.append(fixture.nativeElement);
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  afterEach(() => fixture.destroy());

  it('places days on the width of a period, both ends included', () => {
    const [bar] = all('.ae-timeline__bar');
    expect(parseFloat(bar.style.left)).toBeCloseTo(10, 5);
    expect(parseFloat(bar.style.width)).toBeCloseTo(10, 5);
  });

  it('leaves out a name that would cover the one before', () => {
    expect(text('.ae-timeline__names .ae-timeline__months')).toBe('Noël');
  });

  it('moves a line, and the focus follows it', async () => {
    all('[data-move="b:1"]')[0].click();
    await fixture.whenStable();
    expect(host.sorted?.map(({ id }) => id)).toEqual(['a', 'c', 'b']);
    expect(host.items()).toBe(host.sorted!);
    expect(document.activeElement).toBe(all('[data-move="b:-1"]')[0]);
  });

  it('never says that a step that does not count was done', () => {
    expect(all('.ae-steps li').map((step) => step.className)).toEqual([
      'is-done',
      'is-skipped',
      'is-current',
    ]);
  });

  it('says which names already exist', () => {
    const [free, taken] = all('.ae-names li');
    expect(free.textContent).not.toContain('existe');
    expect(taken.textContent).toContain('existe déjà');
  });

  it('adds, changes and takes away lines', async () => {
    all('ae-row-editor > div > button')[0].click();
    await fixture.whenStable();
    expect(host.rows()[1]).toEqual({ length: '2' });
    const [, second] = all<HTMLSelectElement>('ae-row-editor select');
    expect(second.value).toBe('2');
    second.value = '1';
    second.dispatchEvent(new Event('change'));
    expect(host.rows()[1]).toEqual({ length: '1' });
    all('ae-row-editor tbody button')[0].click();
    expect(host.rows()).toEqual([{ length: '1' }]);
  });

  it('links the problem of a line to its fields', async () => {
    host.problems.set(['Trop tôt']);
    await fixture.whenStable();
    const [field] = all<HTMLInputElement>('ae-row-editor input');
    const id = field.getAttribute('aria-describedby')!;
    expect(document.getElementById(id)?.textContent).toBe('Trop tôt');
    expect(field.getAttribute('aria-invalid')).toBe('true');
  });

  it('keeps only the digits of a code, and says when it is whole', () => {
    const [field] = all<HTMLInputElement>('ae-code-input input');
    type(field, '12 a3', 'insertText');
    expect(host.code()).toBe('123');
    expect(host.filled).toBeUndefined();
    type(field, '123-456', 'insertText');
    expect(host.filled).toBe('123456');
  });

  it('counts the results, and asks to be more precise', async () => {
    const found = [1, 2, 3].map((id) => ({ id: `${id}`, label: `Nom ${id}` }));
    const status = () => text('ae-result-picker [role="status"]');
    expect(status()).toBe('');
    host.results.set([]);
    await fixture.whenStable();
    expect(status()).toBe('Aucun nom ne correspond.');
    host.results.set(found);
    await fixture.whenStable();
    expect(status()).toContain('précisez');
    expect(all('.ae-results button').length).toBe(2);
    all('.ae-results button')[1].click();
    expect(host.picked).toBe(found[1]);
    expect(host.text()).toBe('');
  });

  it('writes the name of the chosen colour', async () => {
    expect(text('ae-subject-color-picker .ae-label')).toBe('Couleur : Bleu');
    all('ae-subject-color-picker input')[8].click();
    await fixture.whenStable();
    expect(host.color()).toBe(9);
    expect(text('ae-subject-color-picker .ae-label')).toBe('Couleur : Sapin');
  });

  it('adds an answer, then takes it back', async () => {
    const boxes = all('ae-checkbox-group input');
    boxes[1].click();
    expect(host.chosen()).toEqual(['a', 'b']);
    await fixture.whenStable();
    boxes[0].click();
    expect(host.chosen()).toEqual(['b']);
  });
});
