import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import {
  AeCheckbox,
  AeField,
  AeFileDrop,
  AeInput,
  AePassword,
  AeRadioGroup,
  AeSwitch,
} from '.';
import { AeTooltip } from '../feedback/floating';

@Component({
  imports: [
    AeCheckbox,
    AeField,
    AeFileDrop,
    AeInput,
    AePassword,
    AeRadioGroup,
    AeSwitch,
    AeTooltip,
    ReactiveFormsModule,
  ],
  template: `
    <ae-field id="terms" label="Conditions" required [error]="error()">
      <ae-checkbox label="J’accepte" [formControl]="terms" />
      <ae-checkbox label="Autre choix" />
    </ae-field>
    <ae-field id="notify" label="Notifications" help="Par courriel"
      ><ae-switch
    /></ae-field>
    <ae-field id="file" label="Justificatif" help="En PDF"
      ><ae-file-drop
    /></ae-field>
    <ae-radio-group label="Rôle" [options]="roles" [formControl]="role" />
    <ae-password aria-label="Mot de passe" [formControl]="password" />
    <ae-field id="login" label="Identifiant" [error]="error()">
      <input aeInput aeTooltip="Sur votre courrier" />
    </ae-field>
    <input id="alone" aeInput aria-describedby="hint" /><span id="hint"
      >Aide</span
    >
  `,
})
class Host {
  readonly error = signal('Ce champ est obligatoire.');
  readonly terms = new FormControl(false);
  readonly role = new FormControl('a');
  readonly password = new FormControl('');
  readonly roles = [
    { value: 'a', label: 'A' },
    { value: 'b', label: 'B' },
  ];
}

describe('controls in a form', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  const find = <T extends HTMLElement = HTMLInputElement>(selector: string) =>
    fixture.nativeElement.querySelector(selector) as T;
  const description = (input: HTMLElement) =>
    (input.getAttribute('aria-describedby') ?? '')
      .split(' ')
      .map((id) => document.getElementById(id)?.textContent?.trim())
      .join('|');

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    document.body.append(fixture.nativeElement);
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  afterEach(() => fixture.destroy());

  it('shows the kept value when the form refuses a change', async () => {
    host.terms.valueChanges.subscribe((ticked) => {
      if (ticked) host.terms.setValue(false);
    });
    host.role.valueChanges.subscribe((role) => {
      if (role === 'b') host.role.setValue('a');
    });
    const box = find('#terms input');
    box.click();
    await fixture.whenStable();
    expect(box.checked).toBeFalse();
    const [first, second] = fixture.nativeElement.querySelectorAll(
      'ae-radio-group input',
    ) as NodeListOf<HTMLInputElement>;
    second.click();
    await fixture.whenStable();
    expect(second.checked).toBeFalse();
    expect(first.checked).toBeTrue();
  });

  it('links a box, a switch and a file to their field', () => {
    const box = find('#terms input');
    expect(box.getAttribute('aria-invalid')).toBe('true');
    expect(box.getAttribute('aria-required')).toBe('true');
    expect(description(box)).toBe('Ce champ est obligatoire.');
    expect(find('#notify input').labels?.[0].textContent).toContain(
      'Notifications',
    );
    expect(description(find('#notify input'))).toBe('Par courriel');
    expect(description(find('#file input'))).toBe('En PDF');
  });

  it('gives the name of the field to one control only', () => {
    const ids = [...fixture.nativeElement.querySelectorAll('#terms input')].map(
      ({ id }) => id,
    );
    expect(ids[0]).not.toBe('');
    expect(ids[1]).toBe('');
  });

  it('keeps the error of a field that also has a tooltip', () => {
    expect(description(find('#login input'))).toBe(
      'Ce champ est obligatoire.|Sur votre courrier',
    );
  });

  it('keeps the description written by the page', () => {
    expect(description(find('#alone'))).toBe('Aide');
  });

  it('is touched when the person leaves, not when they show the password', () => {
    const input = find('ae-password input');
    const eye = find('ae-password button');
    const leave = (relatedTarget: Element | null) =>
      input.dispatchEvent(
        new FocusEvent('focusout', { relatedTarget, bubbles: true }),
      );
    leave(eye);
    expect(host.password.touched).toBeFalse();
    leave(document.body);
    expect(host.password.touched).toBeTrue();
  });

  it('keeps the cursor in the password when it is shown', () => {
    const press = new MouseEvent('mousedown', {
      bubbles: true,
      cancelable: true,
    });
    find('ae-password button').dispatchEvent(press);
    expect(press.defaultPrevented).toBeTrue();
  });

  it('can be named and focused from outside', () => {
    const element = fixture.debugElement.query(
      ({ name }) => name === 'ae-password',
    );
    (element.componentInstance as AePassword).focus();
    const input = find('ae-password input');
    expect(document.activeElement).toBe(input);
    expect(input.getAttribute('aria-label')).toBe('Mot de passe');
  });
});
