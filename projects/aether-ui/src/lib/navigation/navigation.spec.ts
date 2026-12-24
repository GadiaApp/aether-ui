import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import {
  AeBottomNav,
  AeBottomNavItem,
  AeBreadcrumbs,
  AeNavGroup,
  AeNavItem,
  AePageHeader,
  AePagination,
  AeSchool,
  AeSectionHeader,
  AeSidebar,
  AeTabPanel,
  AeTabs,
  AeTopbar,
} from '.';
import { AeActions } from '../shared/slots';

@Component({
  imports: [
    AeActions,
    AeBottomNav,
    AeBottomNavItem,
    AeBreadcrumbs,
    AeNavGroup,
    AeNavItem,
    AePageHeader,
    AePagination,
    AeSchool,
    AeSectionHeader,
    AeSidebar,
    AeTabPanel,
    AeTabs,
    AeTopbar,
  ],
  template: `
    <ae-sidebar [(collapsed)]="collapsed" collapsible>
      <ae-school name="Lycée Jean Moulin" short="JM" detail="Lyon" />
      <ae-nav-group label="Vie scolaire">
        <a aeNavItem id="home" href="#" icon="house" label="Accueil" active></a>
        <a
          aeNavItem
          id="mail"
          href="#"
          icon="envelope-simple"
          label="Messages"
          [badge]="3"
          badgeLabel="non lus"
        ></a>
      </ae-nav-group>
    </ae-sidebar>
    <ae-topbar><ae-school name="Lycée" short="L" /></ae-topbar>
    <ae-bottom-nav
      ><a aeBottomNavItem href="#" icon="house" active
        >Accueil</a
      ></ae-bottom-nav
    >
    <ae-page-header heading="Notes" subtitle="3e trimestre">
      <ae-breadcrumbs [items]="crumbs" />
      <button aeActions>Ajouter</button>
    </ae-page-header>
    <ae-section-header heading="Devoirs" />
    <ae-tabs #tabs label="Dossier" [tabs]="list" [(value)]="tab" />
    <div data-panel="notes" [aeTabPanel]="tabs" value="notes">
      Contenu notes
    </div>
    <div data-panel="absences" [aeTabPanel]="tabs" value="absences">
      Contenu absences
    </div>
    <ae-pagination [(page)]="page" [pages]="10" [total]="1" />
  `,
})
class Host {
  readonly collapsed = signal(false);
  readonly crumbs = [{ label: 'Accueil', link: '/' }, { label: 'Notes' }];
  readonly tab = signal('notes');
  readonly list = [
    { value: 'notes', label: 'Notes' },
    { value: 'sanctions', label: 'Sanctions', disabled: true },
    { value: 'absences', label: 'Absences', count: 2 },
  ];
  readonly page = signal(5);
}

describe('navigation', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  const find = <T extends HTMLElement>(selector: string) =>
    fixture.nativeElement.querySelector(selector) as T;
  const all = (selector: string) =>
    [...fixture.nativeElement.querySelectorAll(selector)] as HTMLElement[];
  const press = (target: Element, key: string) =>
    target.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    );

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    document.body.append(fixture.nativeElement);
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  afterEach(() => fixture.destroy());

  it('says where we are, and what is waiting', () => {
    expect(find('#home').getAttribute('aria-current')).toBe('page');
    expect(find('#home ae-icon').classList).toContain('ph-fill');
    expect(find('#mail').hasAttribute('aria-current')).toBeFalse();
    expect(find('#mail').textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'Messages 3 non lus',
    );
    expect(find('ae-bottom-nav a').getAttribute('aria-current')).toBe('page');
  });

  it('folds the menu without losing the names', async () => {
    const toggle = find('ae-sidebar button');
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    toggle.click();
    await fixture.whenStable();
    expect(host.collapsed()).toBeTrue();
    expect(find('ae-sidebar').classList).toContain('is-collapsed');
    expect(find('#mail').title).toBe('Messages');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('gives a page one title and its path', () => {
    expect(find('ae-page-header h1').textContent?.trim()).toBe('Notes');
    const crumbs = all('ae-breadcrumbs li');
    expect(crumbs[0].querySelector('a')?.getAttribute('href')).toBe('/');
    expect(crumbs[1].querySelector('a')).toBeNull();
    expect(
      crumbs[1].querySelector('[aria-current="page"]')?.textContent?.trim(),
    ).toBe('Notes');
    expect(find('ae-section-header h2').textContent?.trim()).toBe('Devoirs');
  });

  it('shows one panel at a time, and skips a disabled tab with the arrows', async () => {
    const [notes, , absences] = all('[role="tab"]');
    expect(find('[data-panel="notes"]').hidden).toBeFalse();
    expect(find('[data-panel="absences"]').hidden).toBeTrue();
    expect(notes.tabIndex).toBe(0);
    expect(absences.tabIndex).toBe(-1);
    notes.focus();
    press(notes, 'ArrowRight');
    await fixture.whenStable();
    expect(host.tab()).toBe('absences');
    expect(document.activeElement).toBe(absences);
    const panel = document.getElementById(
      absences.getAttribute('aria-controls') ?? '',
    );
    expect(panel?.textContent?.trim()).toBe('Contenu absences');
    expect(panel?.getAttribute('aria-labelledby')).toBe(absences.id);
    expect(panel?.hidden).toBeFalse();
    press(absences, 'ArrowRight');
    expect(host.tab()).toBe('notes');
  });

  it('goes through the pages', async () => {
    const labels = () =>
      all('ae-pagination li').map(({ textContent }) => textContent?.trim());
    expect(labels()).toEqual(['', '1', '…', '4', '5', '6', '…', '10', '']);
    expect(find('ae-pagination').textContent).toContain('1\u00a0résultat');
    expect(find('ae-pagination').textContent).not.toContain('résultats');
    find('ae-pagination button[aria-label="Page suivante"]').click();
    await fixture.whenStable();
    expect(host.page()).toBe(6);
    host.page.set(1);
    await fixture.whenStable();
    expect(
      find<HTMLButtonElement>(
        'ae-pagination button[aria-label="Page précédente"]',
      ).disabled,
    ).toBeTrue();
    expect(labels()).toEqual(['', '1', '2', '…', '10', '']);
  });
});
