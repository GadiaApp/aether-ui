import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import {
  AeCheckbox,
  AeField,
  AeFileDrop,
  AeInput,
  AeInputGroup,
  AePassword,
  AeRadioGroup,
  AeSearchField,
  AeSegmentedControl,
  AeSwitch,
} from '.';

@Component({
  imports: [
    AeCheckbox,
    AeField,
    AeFileDrop,
    AeInput,
    AeInputGroup,
    AePassword,
    AeRadioGroup,
    AeSearchField,
    AeSegmentedControl,
    AeSwitch,
    ReactiveFormsModule,
  ],
  template: `
    <ae-field
      id="login"
      label="Identifiant"
      help="Sur votre courrier"
      [error]="error()"
      required
    >
      <ae-input-group icon="user"
        ><input aeInput [formControl]="login"
      /></ae-input-group>
    </ae-field>
    <ae-field id="secret" label="Mot de passe">
      <ae-password autocomplete="current-password" [formControl]="password" />
    </ae-field>
    <ae-search-field label="Rechercher un élève" [(value)]="search" />
    <ae-checkbox label="Retenue" hint="Une heure" [formControl]="checked" />
    <ae-checkbox
      id="all"
      aria-label="Tout sélectionner"
      [indeterminate]="true"
    />
    <ae-switch label="Notifications" [formControl]="notify" />
    <ae-field id="role" label="Rôle">
      <ae-radio-group [options]="roles" [formControl]="role" />
    </ae-field>
    <ae-segmented-control label="Vue" [options]="views" [(value)]="view" />
    <ae-file-drop
      accept=".pdf,image/*"
      (picked)="files = $event"
      (refused)="refused = $event"
    />
  `,
})
class Host {
  readonly error = signal('');
  readonly login = new FormControl('');
  readonly password = new FormControl('');
  readonly search = signal('Léa');
  readonly checked = new FormControl(false);
  readonly notify = new FormControl(true);
  readonly role = new FormControl('teacher');
  readonly roles = [
    { value: 'teacher', label: 'Enseignant' },
    { value: 'office', label: 'Secrétariat', hint: 'Dossiers' },
  ];
  readonly view = signal('week');
  readonly views = [
    { value: 'day', label: 'Jour' },
    { value: 'week', label: 'Semaine' },
  ];
  files: File[] = [];
  refused: File[] = [];
}

describe('forms', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  const find = <T extends HTMLElement = HTMLInputElement>(selector: string) =>
    fixture.nativeElement.querySelector(selector) as T;
  const textOf = (ids: string | null) =>
    (ids ?? '')
      .split(' ')
      .map((id) => document.getElementById(id)?.textContent?.trim())
      .join(' ');

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    document.body.append(fixture.nativeElement);
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  afterEach(() => fixture.nativeElement.remove());

  it('links a field to its label and its help', () => {
    const input = find('#login input');
    expect(input.labels?.[0].textContent).toContain('Identifiant');
    expect(textOf(input.getAttribute('aria-describedby'))).toBe(
      'Sur votre courrier',
    );
    expect(input.getAttribute('aria-required')).toBe('true');
    expect(input.hasAttribute('aria-invalid')).toBeFalse();
  });

  it('replaces the help with the error', async () => {
    host.error.set('Indiquez votre identifiant.');
    await fixture.whenStable();
    const input = find('#login input');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(textOf(input.getAttribute('aria-describedby'))).toBe(
      'Indiquez votre identifiant.',
    );
  });

  it('shows and hides a password without losing it', async () => {
    const input = find('#secret input');
    expect(input.labels?.[0].textContent).toContain('Mot de passe');
    expect(input.type).toBe('password');
    expect(input.autocomplete).toBe('current-password');
    input.value = 'secret';
    input.dispatchEvent(new Event('input'));
    const toggle = find('#secret button');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    toggle.click();
    await fixture.whenStable();
    expect(input.type).toBe('text');
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(host.password.value).toBe('secret');
  });

  it('clears a search, and goes back to it', async () => {
    const input = find('ae-search-field input');
    expect(input.value).toBe('Léa');
    find('ae-search-field button').click();
    await fixture.whenStable();
    expect(host.search()).toBe('');
    expect(document.activeElement).toBe(input);
    expect(find('ae-search-field button')).toBeNull();
  });

  it('ticks a box', () => {
    const input = find('ae-checkbox input');
    expect(input.labels?.[0].textContent).toContain('Retenue');
    input.click();
    expect(host.checked.value).toBeTrue();
  });

  it('says that only a part is selected', () => {
    const input = find('#all input');
    expect(input.indeterminate).toBeTrue();
    expect(input.getAttribute('aria-label')).toBe('Tout sélectionner');
    expect(find('#all').hasAttribute('aria-label')).toBeFalse();
  });

  it('turns a switch off, and follows the form when it is disabled', async () => {
    const input = find('ae-switch input');
    expect(input.getAttribute('role')).toBe('switch');
    expect(input.checked).toBeTrue();
    input.click();
    expect(host.notify.value).toBeFalse();
    host.notify.disable();
    await fixture.whenStable();
    expect(input.disabled).toBeTrue();
  });

  it('chooses one answer among several', async () => {
    const group = find('ae-radio-group');
    expect(group.getAttribute('role')).toBe('radiogroup');
    expect(textOf(group.getAttribute('aria-labelledby'))).toBe('Rôle');
    const [teacher, office] = group.querySelectorAll('input');
    expect(teacher.checked).toBeTrue();
    expect(teacher.name).toBe(office.name);
    office.click();
    expect(host.role.value).toBe('office');
    host.role.setValue('teacher');
    await fixture.whenStable();
    expect(teacher.checked).toBeTrue();
  });

  it('switches the view', () => {
    const group = find('ae-segmented-control');
    expect(group.getAttribute('aria-label')).toBe('Vue');
    group.querySelectorAll('input')[0].click();
    expect(host.view()).toBe('day');
  });

  it('takes the files it accepts, and says which it refuses', () => {
    const drop = (names: [string, string][]) => {
      const dataTransfer = new DataTransfer();
      for (const [name, type] of names)
        dataTransfer.items.add(new File(['x'], name, { type }));
      find('ae-file-drop label').dispatchEvent(
        new DragEvent('drop', { dataTransfer, cancelable: true }),
      );
    };
    drop([['photo.png', 'image/png']]);
    expect(host.files.map(({ name }) => name)).toEqual(['photo.png']);
    drop([['notes.exe', 'application/x-msdownload']]);
    expect(host.refused.map(({ name }) => name)).toEqual(['notes.exe']);
  });
});
