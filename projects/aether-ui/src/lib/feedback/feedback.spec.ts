import { Component, inject, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  AeBanner,
  AeEmptyState,
  AeLockedState,
  AeMenu,
  AeMenuItem,
  AeModal,
  AePopover,
  AePanelTrigger,
  AeSheet,
  AeSidePanel,
  AeStrip,
  AeToaster,
  AeToasterOutlet,
  AeTooltip,
} from '.';
import { AeActions, AeFooter } from '../shared/slots';

@Component({
  imports: [
    AeActions,
    AeBanner,
    AeEmptyState,
    AeFooter,
    AeLockedState,
    AeMenu,
    AeMenuItem,
    AeModal,
    AePanelTrigger,
    AePopover,
    AeSheet,
    AeSidePanel,
    AeStrip,
    AeToasterOutlet,
    AeTooltip,
  ],
  template: `
    <ae-banner
      id="late"
      tone="danger"
      heading="Appel non fait"
      dismissible
      (dismissed)="dismissed = true"
    >
      Il manque 8 h.
      <button aeActions>Faire l’appel</button>
    </ae-banner>
    <ae-banner id="note" tone="info">Texte</ae-banner>
    <ae-empty-state heading="Aucun message">Rien à lire.</ae-empty-state>
    <ae-locked-state heading="Réservé à la direction" />
    <ae-strip tone="danger" icon="wifi-slash">Hors connexion</ae-strip>

    <button id="open" (click)="modal.set(true)">Supprimer</button>
    <ae-modal
      heading="Supprimer la note"
      description="Pour toujours"
      [(open)]="modal"
      [dismissible]="dismissible()"
    >
      <input id="inside" />
      <button id="confirm" aeFooter>Supprimer</button>
    </ae-modal>
    <ae-sheet heading="Filtres" [(open)]="sheet">Contenu</ae-sheet>
    <button id="open-panel" (click)="panel.set(true)">Voir</button>
    <ae-side-panel heading="Léa Martin" [(open)]="panel">Fiche</ae-side-panel>

    <button id="more" [aePanelTrigger]="menu">Plus</button>
    <ae-menu #menu label="Actions sur la note">
      <button aeMenuItem icon="copy" (click)="chosen = 'copy'">Copier</button>
      <button aeMenuItem disabled (click)="chosen = 'move'">Déplacer</button>
      <button aeMenuItem danger (click)="chosen = 'delete'">Supprimer</button>
    </ae-menu>
    <button id="filter" [aePanelTrigger]="popover">Filtrer</button>
    <ae-popover #popover heading="Filtrer"
      ><input id="filter-text"
    /></ae-popover>
    <button id="help" aeTooltip="Moyenne de la classe">12,4</button>
    <ae-toaster />
  `,
})
class Host {
  readonly toaster = inject(AeToaster);
  readonly modal = signal(false);
  readonly dismissible = signal(true);
  readonly sheet = signal(false);
  readonly panel = signal(false);
  dismissed = false;
  chosen = '';
}

describe('feedback', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  const find = <T extends HTMLElement>(selector: string) =>
    fixture.nativeElement.querySelector(selector) as T;
  const press = (target: Element, key: string) =>
    target.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    );
  const nextEvent = async () => {
    await new Promise((resolve) => setTimeout(resolve, 30));
    await fixture.whenStable();
  };

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    document.body.append(fixture.nativeElement);
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  afterEach(() => fixture.destroy());

  it('interrupts only for a danger', () => {
    expect(find('#late').getAttribute('role')).toBe('alert');
    expect(find('#note').getAttribute('role')).toBe('status');
    find('#late button[aria-label="Fermer"]').click();
    expect(host.dismissed).toBeTrue();
  });

  it('gives the empty and locked states a title', () => {
    expect(find('ae-empty-state .ae-state__title').textContent).toContain(
      'Aucun message',
    );
    expect(find('ae-locked-state').textContent).toContain(
      'Réservé à la direction',
    );
  });

  it('opens a window named by its title, and gives the focus back', async () => {
    find('#open').focus();
    find('#open').click();
    await nextEvent();
    const dialog = find<HTMLDialogElement>('ae-modal dialog');
    expect(dialog.matches(':modal')).toBeTrue();
    const title = document.getElementById(
      dialog.getAttribute('aria-labelledby') ?? '',
    );
    expect(title?.textContent?.trim()).toBe('Supprimer la note');
    expect(dialog.contains(document.activeElement)).toBeTrue();
    find('ae-modal button[aria-label="Fermer"]').click();
    await nextEvent();
    expect(dialog.open).toBeFalse();
    expect(host.modal()).toBeFalse();
    expect(document.activeElement).toBe(find('#open'));
  });

  it('closes a window from the outside, unless an answer is needed', async () => {
    const dialog = find<HTMLDialogElement>('ae-modal dialog');
    host.modal.set(true);
    await nextEvent();
    find('#inside').click();
    expect(host.modal()).toBeTrue();
    dialog.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    dialog.click();
    await nextEvent();
    expect(host.modal()).toBeFalse();

    host.dismissible.set(false);
    host.modal.set(true);
    await nextEvent();
    dialog.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    dialog.click();
    const cancel = new Event('cancel', { cancelable: true });
    dialog.dispatchEvent(cancel);
    expect(cancel.defaultPrevented).toBeTrue();
    expect(host.modal()).toBeTrue();
    expect(find('ae-modal button[aria-label="Fermer"]')).toBeNull();
  });

  it('stays open when the end of a former closing comes late', async () => {
    const dialog = find<HTMLDialogElement>('ae-modal dialog');
    host.modal.set(true);
    await nextEvent();
    dialog.dispatchEvent(new Event('close'));
    await nextEvent();
    expect(host.modal()).toBeTrue();
    expect(dialog.open).toBeTrue();
  });

  it('opens a sheet', async () => {
    host.sheet.set(true);
    await nextEvent();
    expect(find('ae-sheet dialog').matches(':modal')).toBeTrue();
  });

  it('opens a panel that leaves the page usable, and closes it with Escape', async () => {
    find('#open-panel').focus();
    find('#open-panel').click();
    await nextEvent();
    const panel = find<HTMLDialogElement>('ae-side-panel dialog');
    expect(panel.open).toBeTrue();
    expect(panel.matches(':modal')).toBeFalse();
    press(panel, 'Escape');
    await nextEvent();
    expect(host.panel()).toBeFalse();
    expect(document.activeElement).toBe(find('#open-panel'));
  });

  it('goes through a menu with the arrows, and skips nothing by surprise', async () => {
    const menu = find('ae-menu');
    find('#more').click();
    await nextEvent();
    expect(menu.matches(':popover-open')).toBeTrue();
    expect(find('#more').getAttribute('aria-expanded')).toBe('true');
    const [copy, move, remove] = menu.querySelectorAll('button');
    expect(document.activeElement).toBe(copy);
    press(copy, 'ArrowDown');
    expect(document.activeElement).toBe(move);
    move.click();
    expect(host.chosen).toBe('');
    press(move, 'End');
    expect(document.activeElement).toBe(remove);
    press(remove, 'ArrowDown');
    expect(document.activeElement).toBe(copy);
    press(copy, 's');
    expect(document.activeElement).toBe(remove);
    remove.click();
    await nextEvent();
    expect(host.chosen).toBe('delete');
    expect(menu.matches(':popover-open')).toBeFalse();
    expect(document.activeElement).toBe(find('#more'));
    expect(find('#more').getAttribute('aria-expanded')).toBe('false');
  });

  it('opens a panel next to its button', async () => {
    find('#filter').click();
    await nextEvent();
    const popover = find('ae-popover');
    expect(popover.getAttribute('role')).toBe('dialog');
    expect(document.activeElement).toBe(find('#filter-text'));
    const button = find('#filter').getBoundingClientRect();
    const { top, bottom } = popover.getBoundingClientRect();
    expect(top >= button.bottom || bottom <= button.top).toBeTrue();
  });

  it('explains with a tooltip, only on demand', async () => {
    const button = find('#help');
    const tooltip = () =>
      document.getElementById(button.getAttribute('aria-describedby') ?? '');
    expect(tooltip()?.matches(':popover-open')).toBeFalse();
    button.dispatchEvent(new Event('pointerenter'));
    expect(tooltip()?.matches(':popover-open')).toBeTrue();
    expect(tooltip()?.textContent).toBe('Moyenne de la classe');
    press(document.body, 'Escape');
    expect(tooltip()?.matches(':popover-open')).toBeFalse();
  });

  it('announces a message, and keeps it while there is something to do', async () => {
    jasmine.clock().install();
    try {
      let undone = false;
      host.toaster.show('Note enregistrée');
      host.toaster.show('Note supprimée', {
        action: { label: 'Annuler', run: () => (undone = true) },
      });
      fixture.detectChanges();
      const region = find('ae-toaster');
      expect(region.getAttribute('aria-live')).toBe('polite');
      expect(region.querySelectorAll('.ae-toast').length).toBe(2);
      jasmine.clock().tick(10_000);
      fixture.detectChanges();
      expect(region.querySelectorAll('.ae-toast').length).toBe(1);
      find('ae-toaster .ae-btn').click();
      fixture.detectChanges();
      expect(undone).toBeTrue();
      expect(region.querySelectorAll('.ae-toast').length).toBe(0);
    } finally {
      jasmine.clock().uninstall();
    }
  });

  it('leaves at least 8 seconds to undo, and waits under the pointer', () => {
    jasmine.clock().install();
    try {
      const undo = { label: 'Annuler', run: () => undefined };
      host.toaster.show('Absent', { action: undo, duration: 1000 });
      const left = () => host.toaster.toasts().length;
      jasmine.clock().tick(7_900);
      expect(left()).toBe(1);
      host.toaster.pause();
      jasmine.clock().tick(20_000);
      expect(left()).toBe(1);
      host.toaster.resume();
      jasmine.clock().tick(8_000);
      expect(left()).toBe(0);
    } finally {
      jasmine.clock().uninstall();
    }
  });
});
