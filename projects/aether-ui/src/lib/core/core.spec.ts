import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  AeAvatar,
  AeAvatarStack,
  AeBadge,
  AeButton,
  AeCard,
  AeIcon,
  AeIconButton,
  AeProgress,
  AeProgressRing,
  AeSkeletonRows,
  AeTag,
} from '.';
import { AeActions, AeFooter } from '../shared/slots';

@Component({
  imports: [
    AeAvatar,
    AeAvatarStack,
    AeBadge,
    AeButton,
    AeCard,
    AeActions,
    AeFooter,
    AeIcon,
    AeIconButton,
    AeProgress,
    AeProgressRing,
    AeSkeletonRows,
    AeTag,
  ],
  template: `
    <ae-icon name="bell" weight="duotone" size="lg" />
    <form (submit)="submitted($event)">
      <button
        id="save"
        aeButton
        variant="primary"
        icon="check"
        type="submit"
        [loading]="loading()"
        [disabled]="disabled()"
        (click)="clicks = clicks + 1"
      >
        Enregistrer la note
      </button>
      <button id="plain" aeButton>Annuler</button>
    </form>
    <a id="link" aeButton href="#target" [disabled]="disabled()">Ouvrir</a>
    <button id="close" aeIconButton icon="x" label="Fermer"></button>
    <ae-badge id="unread" tone="danger" [count]="3" />
    <ae-tag
      removeLabel="Retirer 4e B"
      removable
      (removed)="removals = removals + 1"
      >4e B</ae-tag
    >
    <ae-avatar id="one" name="Léa Martin Dupont" status="success" />
    <ae-avatar-stack [people]="people" [max]="2" />
    <ae-card id="bare">Texte</ae-card>
    <ae-card id="full" heading="Devoirs" [level]="3">
      <button aeActions aeButton>Ajouter</button>
      Texte
      <span aeFooter>Pied</span>
    </ae-card>
    <ae-progress label="Import des élèves" [value]="140" />
    <ae-progress-ring label="Compétences validées" [value]="40" />
    <ae-skeleton-rows [rows]="4" />
  `,
})
class Host {
  readonly loading = signal(false);
  readonly disabled = signal(false);
  readonly people = [{ name: 'Ada B' }, { name: 'Chloé D' }, { name: 'Eva F' }];
  clicks = 0;
  submits = 0;
  removals = 0;

  submitted(event: Event) {
    event.preventDefault();
    this.submits++;
  }
}

describe('core', () => {
  let fixture: ComponentFixture<Host>;
  const find = <T extends HTMLElement>(selector: string) =>
    fixture.nativeElement.querySelector(selector) as T;

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    document.body.append(fixture.nativeElement);
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  afterEach(() => fixture.nativeElement.remove());

  it('draws an icon that screen readers skip', () => {
    const icon = find('ae-icon');
    for (const name of ['ae-icon', 'ae-icon--lg', 'ph-duotone', 'ph-bell']) {
      expect(icon.classList).toContain(name);
    }
    expect(icon.getAttribute('aria-hidden')).toBe('true');
  });

  it('only submits a form with a button that says so', () => {
    find('#plain').click();
    expect(fixture.componentInstance.submits).toBe(0);
    find('#save').click();
    expect(fixture.componentInstance.submits).toBe(1);
  });

  it('ignores a button that is loading, and keeps the focus on it', async () => {
    find('#save').focus();
    fixture.componentInstance.loading.set(true);
    await fixture.whenStable();
    find('#save').click();
    expect(fixture.componentInstance.clicks).toBe(0);
    expect(fixture.componentInstance.submits).toBe(0);
    expect(find('#save').getAttribute('aria-busy')).toBe('true');
    expect(document.activeElement).toBe(find('#save'));
  });

  it('disables a button, and a link that looks like one', async () => {
    fixture.componentInstance.disabled.set(true);
    await fixture.whenStable();
    expect(find<HTMLButtonElement>('#save').disabled).toBeTrue();
    const click = new MouseEvent('click', { cancelable: true, bubbles: true });
    find('#link').dispatchEvent(click);
    expect(click.defaultPrevented).toBeTrue();
    expect(find('#link').getAttribute('aria-disabled')).toBe('true');
    expect(find('#link').hasAttribute('type')).toBeFalse();
  });

  it('names a button that only shows an icon', () => {
    expect(find('#close').getAttribute('aria-label')).toBe('Fermer');
    expect(find('#close').getAttribute('type')).toBe('button');
  });

  it('shows a count', () => {
    expect(find('#unread').textContent?.trim()).toBe('3');
    expect(find('#unread').classList).toContain('ae-badge--count');
  });

  it('removes a tag', () => {
    const remove = find('ae-tag button');
    expect(remove.getAttribute('aria-label')).toBe('Retirer 4e B');
    remove.click();
    expect(fixture.componentInstance.removals).toBe(1);
  });

  it('writes two initials, and says the whole name', () => {
    const avatar = find('#one');
    expect(avatar.textContent?.trim()).toBe('LM');
    expect(avatar.getAttribute('aria-label')).toBe('Léa Martin Dupont');
    expect(avatar.getAttribute('role')).toBe('img');
  });

  it('counts the people it does not show', () => {
    const stack = find('ae-avatar-stack');
    expect(stack.querySelectorAll('ae-avatar').length).toBe(2);
    expect(stack.textContent).toContain('+1');
  });

  it('only gives a card the parts it has', () => {
    expect(find('#bare').querySelector('.ae-card__head')).toBeNull();
    expect(find('#bare').querySelector('.ae-card__foot')).toBeNull();
    const heading = find('#full [role="heading"]');
    expect(heading.textContent?.trim()).toBe('Devoirs');
    expect(heading.getAttribute('aria-level')).toBe('3');
    expect(find('#full .ae-card__head button')).not.toBeNull();
    expect(find('#full .ae-card__foot').textContent?.trim()).toBe('Pied');
  });

  it('keeps a progress between 0 and 100', () => {
    const bar = find('ae-progress [role="progressbar"]');
    expect(bar.getAttribute('aria-valuenow')).toBe('100');
    expect(bar.getAttribute('aria-label')).toBe('Import des élèves');
    const ring = find('ae-progress-ring [role="progressbar"]');
    expect(ring.getAttribute('aria-valuenow')).toBe('40');
  });

  it('holds the place of the lines to come', () => {
    const rows = find('ae-skeleton-rows');
    expect(rows.getAttribute('aria-busy')).toBe('true');
    expect(rows.querySelectorAll('ae-skeleton').length).toBe(4);
  });
});
