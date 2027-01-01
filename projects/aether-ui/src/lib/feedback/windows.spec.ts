import { Component, inject, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  AeBanner,
  AeMenu,
  AeMenuItem,
  AeModal,
  AePanelTrigger,
  AeSheet,
  AeSidePanel,
  AeToaster,
  AeToasterOutlet,
} from '.';
import { AeCard } from '../core/card';
import { AeActions, AeFooter } from '../shared/slots';

@Component({
  imports: [
    AeActions,
    AeBanner,
    AeCard,
    AeFooter,
    AeMenu,
    AeMenuItem,
    AeModal,
    AePanelTrigger,
    AeSheet,
    AeSidePanel,
    AeToasterOutlet,
  ],
  template: `
    <button id="open" (click)="modal.set(true)">Ouvrir</button>
    @if (present()) {
      <ae-modal
        heading="Fenêtre"
        [(open)]="modal"
        [dismissible]="dismissible()"
      >
        <form><button type="button" aeFooter>Valider</button></form>
      </ae-modal>
    }
    <ae-modal
      id="side"
      heading="Tiroir"
      placement="side"
      [(open)]="side"
      [dismissible]="dismissible()"
      >Contenu</ae-modal
    >
    <ae-sheet heading="Feuille" [(open)]="sheet">Contenu</ae-sheet>
    <ae-side-panel heading="Panneau" [(open)]="panel">
      <button id="more" [aePanelTrigger]="menu">Plus</button>
      <ae-menu #menu label="Actions"
        ><button aeMenuItem>Copier</button></ae-menu
      >
      <ae-modal id="nested" heading="Dedans" [(open)]="nested">Texte</ae-modal>
      @if (panel()) {
        <button id="shown">Montré</button>
      }
    </ae-side-panel>
    <ae-card id="card">
      <ae-banner>Texte<button aeActions>Agir</button></ae-banner>
    </ae-card>
    <div id="area" style="height: 100px; overflow: auto">
      <button id="scrolled" [aePanelTrigger]="far">Plus</button>
      <ae-menu #far label="Loin" style="margin: 0"
        ><button aeMenuItem>Copier</button></ae-menu
      >
      <div style="height: 600px"></div>
    </div>
    <ae-toaster />
  `,
})
class Host {
  readonly toaster = inject(AeToaster);
  readonly present = signal(true);
  readonly modal = signal(false);
  readonly dismissible = signal(true);
  readonly side = signal(false);
  readonly sheet = signal(false);
  readonly panel = signal(false);
  readonly nested = signal(false);
}

describe('windows and messages together', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  const find = <T extends HTMLElement>(selector: string) =>
    document.querySelector(selector) as T;
  const settle = async () => {
    await new Promise((resolve) => setTimeout(resolve, 30));
    await fixture.whenStable();
  };
  const escape = (target: Element) => {
    const event = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    });
    target.dispatchEvent(event);
    return event;
  };

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    document.body.append(fixture.nativeElement);
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  afterEach(() => fixture.destroy());

  it('shows a message, in a region that was already there', async () => {
    const region = find('ae-toaster');
    expect(getComputedStyle(region).display).not.toBe('none');
    host.toaster.show('Note enregistrée');
    await settle();
    expect(region.matches(':popover-open')).toBeTrue();
    expect(find('.ae-toast').offsetHeight).toBeGreaterThan(0);
  });

  it('keeps a message usable above a window, then back in the page', async () => {
    let undone = false;
    find('#open').click();
    await settle();
    host.toaster.show('Note supprimée', {
      action: { label: 'Annuler', run: () => (undone = true) },
    });
    await settle();
    const button = find('.ae-toast .ae-btn');
    expect(button.closest('dialog')).toBe(find('ae-modal dialog'));
    const { x, y, width, height } = button.getBoundingClientRect();
    const seen = document.elementFromPoint(x + width / 2, y + height / 2);
    expect(button.contains(seen)).toBeTrue();
    host.modal.set(false);
    await settle();
    expect(find('ae-toaster').closest('dialog')).toBeNull();
    find('.ae-toast .ae-btn').click();
    expect(undone).toBeTrue();
  });

  it('keeps the messages when the window around them is removed', async () => {
    find('#open').click();
    await settle();
    host.toaster.show('Note supprimée', { tone: 'danger' });
    await settle();
    host.present.set(false);
    await settle();
    expect(find('ae-toaster').isConnected).toBeTrue();
    expect(find('.ae-toast').offsetHeight).toBeGreaterThan(0);
  });

  it('gives the focus back when what had it goes away with the window', async () => {
    find('#open').focus();
    host.panel.set(true);
    await settle();
    find('#shown').focus();
    host.panel.set(false);
    await settle();
    expect(document.activeElement).toBe(find('#open'));
  });

  it('gives the focus back when an open window is removed', async () => {
    find('#open').focus();
    find('#open').click();
    await settle();
    host.present.set(false);
    await settle();
    expect(document.activeElement).toBe(find('#open'));
  });

  it('closes one thing at a time with Escape', async () => {
    host.panel.set(true);
    await settle();
    find('#more').click();
    await settle();
    escape(document.activeElement!);
    expect(host.panel()).toBeTrue();
    find('ae-side-panel ae-menu').hidePopover();
    host.nested.set(true);
    await settle();
    escape(find('#nested dialog'));
    expect(host.panel()).toBeTrue();
    host.nested.set(false);
    await settle();
    escape(find('#more'));
    expect(host.panel()).toBeFalse();
  });

  it('never leaves a window that waits for an answer', async () => {
    host.dismissible.set(false);
    host.modal.set(true);
    await settle();
    const dialog = find('ae-modal dialog');
    expect(dialog.getAttribute('closedby')).toBe('none');
    expect(escape(dialog).defaultPrevented).toBeTrue();
  });

  it('keeps the focus in a window on the side, as in one at the centre', async () => {
    const dialog = find('#side dialog');
    expect(dialog.classList).toContain('ae-modal--side');
    expect(find('ae-modal:not(#side) dialog').classList).not.toContain(
      'ae-modal--side',
    );
    host.side.set(true);
    await settle();
    expect(dialog.matches(':modal')).toBeTrue();
  });

  it('only closes a sheet from outside its edges', async () => {
    host.sheet.set(true);
    await settle();
    const dialog = find('ae-sheet dialog');
    await Promise.all(dialog.getAnimations().map(({ finished }) => finished));
    const { left, top } = dialog.getBoundingClientRect();
    const click = (clientX: number, clientY: number) => {
      const at = { clientX, clientY, bubbles: true };
      dialog.dispatchEvent(new PointerEvent('pointerdown', at));
      dialog.dispatchEvent(new MouseEvent('click', at));
    };
    click(left + 6, top + 6);
    expect(host.sheet()).toBeTrue();
    click(left + 6, top - 20);
    expect(host.sheet()).toBeFalse();
  });

  it('only makes room for what is placed directly inside', () => {
    expect(find('ae-modal .ae-modal__foot')).toBeNull();
    expect(find('#card > .ae-card__head')).toBeNull();
    expect(find('ae-banner .ae-banner__actions')).not.toBeNull();
  });

  it('follows its button when a part of the page scrolls', async () => {
    find('#scrolled').click();
    await settle();
    const menu = find('ae-menu[aria-label="Loin"]');
    const top = (element: HTMLElement) => element.getBoundingClientRect().top;
    const distance = top(menu) - top(find('#scrolled'));
    const before = top(menu);
    const scrolled = new Promise((resolve) =>
      document.addEventListener('scroll', resolve, {
        capture: true,
        once: true,
      }),
    );
    find('#area').scrollTop = 40;
    await scrolled;
    await settle();
    expect(top(menu)).not.toBe(before);
    expect(top(menu) - top(find('#scrolled'))).toBeCloseTo(distance, 0);
  });

  it('keeps every message while the pointer is on one', () => {
    jasmine.clock().install();
    try {
      host.toaster.show('Un');
      host.toaster.pause();
      host.toaster.show('Deux');
      jasmine.clock().tick(20_000);
      expect(host.toaster.toasts().length).toBe(2);
      host.toaster.resume();
      jasmine.clock().tick(20_000);
      expect(host.toaster.toasts().length).toBe(0);
    } finally {
      jasmine.clock().uninstall();
    }
  });
});
