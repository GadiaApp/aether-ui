import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AeChoiceList, AePageLinks, AeToggleTiles } from '../public-api';

@Component({
  imports: [AeChoiceList, AePageLinks, AeToggleTiles],
  template: `
    <ae-page-links
      label="Préparer les groupes"
      [links]="[
        { label: 'Vœux', link: '/voeux', query: { annee: '1' }, current: true },
        { label: 'Classes', link: '/classes' },
      ]"
    />
    <ae-toggle-tiles
      label="Spécialités"
      [tiles]="tiles"
      [mixed]="mixed()"
      [most]="most()"
      [(value)]="value"
    />
    <ae-choice-list
      cards
      label="Classe"
      [options]="[
        {
          value: 'a',
          label: '1re A',
          warnings: ['Trop d’élèves', 'Sans latin'],
        },
        { value: 'b', label: '1re B' },
      ]"
    />
  `,
})
class Host {
  readonly tiles = ['Maths', 'SVT', 'SES'].map((label) => ({
    value: label,
    label,
  }));
  readonly mixed = signal<string[]>([]);
  readonly most = signal<number | undefined>(undefined);
  readonly value = signal<string[]>([]);
}

describe('Parts to make groups', () => {
  let fixture: ComponentFixture<Host>;
  const all = (selector: string) => [
    ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(
      selector,
    ),
  ];
  const tiles = () => all('ae-toggle-tiles button') as HTMLButtonElement[];
  const states = () =>
    tiles().map((tile) => tile.getAttribute('aria-pressed') ?? '');

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Host],
      providers: [provideRouter([])],
    });
    fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
  });

  it('say which page is shown, with links', () => {
    const links = all('ae-page-links a');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/voeux?annee=1',
      '/classes',
    ]);
    expect(links.map((link) => link.getAttribute('aria-current'))).toEqual([
      'page',
      null,
    ]);
  });

  it('stop at the most that can be chosen, and let one go', () => {
    const { value, most } = fixture.componentInstance;
    most.set(2);
    fixture.detectChanges();
    tiles()[0].click();
    tiles()[1].click();
    fixture.detectChanges();
    expect(value()).toEqual(['Maths', 'SVT']);
    expect(tiles().map(({ disabled }) => disabled)).toEqual([
      false,
      false,
      true,
    ]);
    expect(all('[role="status"]')[0].textContent).toContain('2 sur 2');
    tiles()[0].click();
    fixture.detectChanges();
    expect(value()).toEqual(['SVT']);
    expect(tiles()[2].disabled).toBeFalse();
  });

  it('give to everybody what only some have', () => {
    fixture.componentInstance.mixed.set(['SVT']);
    fixture.detectChanges();
    expect(states()).toEqual(['false', 'mixed', 'false']);
    tiles()[1].click();
    fixture.detectChanges();
    expect(states()).toEqual(['false', 'true', 'false']);
  });

  it('tell each consequence of an answer inside its label', () => {
    const [first, second] = all('ae-choice-list label');
    expect(first.textContent).toContain('Trop d’élèves');
    expect(first.textContent).toContain('Sans latin');
    expect(second.querySelector('.ae-choicelist__warning')).toBeNull();
  });
});
