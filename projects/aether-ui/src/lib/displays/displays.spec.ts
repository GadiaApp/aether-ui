import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  AeCountdownDate,
  AeDisplayHeader,
  AeDisplayPanel,
  AeLayoutPicker,
  AePairingCode,
  AeRoomBoard,
  DisplayLayout,
  DisplayMoment,
  displayPages,
} from '.';

@Component({
  imports: [
    AeCountdownDate,
    AeDisplayHeader,
    AeDisplayPanel,
    AeLayoutPicker,
    AePairingCode,
    AeRoomBoard,
  ],
  template: `
    <ae-display-header
      time="9 h 58"
      date="Mardi 9 mars"
      school="Lycée"
      [moment]="moment()"
      [next]="next()"
      [staleSince]="stale()"
    />
    <ae-display-panel heading="Changements" [empty]="empty()">
      <p id="content">2de B</p>
    </ae-display-panel>
    <ae-room-board [rooms]="rooms" />
    <ae-countdown-date name="Vacances" date="Samedi" [days]="days()" />
    <ae-pairing-code code="K7MPX4RT" />
    <ae-layout-picker [(value)]="layout" />
  `,
})
class Host {
  readonly moment = signal<DisplayMoment>('lessons');
  readonly next = signal<string | undefined>('10 h 05');
  readonly stale = signal<string | undefined>(undefined);
  readonly empty = signal<string | undefined>(undefined);
  readonly days = signal(20);
  readonly layout = signal<DisplayLayout>('one');
  readonly rooms = [
    {
      room: 'B204',
      now: {
        time: '9 h',
        classroom: '2de B',
        subject: 'Anglais',
        change: 'cancelled' as const,
      },
      next: [],
    },
    { room: 'B205', next: [] },
  ];
}

describe('displays', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  const find = (selector: string) =>
    fixture.nativeElement.querySelector(selector) as HTMLElement;
  const text = (selector: string) =>
    find(selector).textContent!.replace(/\s+/g, ' ').trim();

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  it('says what the next bell is for', async () => {
    const head = 'ae-display-header';
    expect(text(head)).toContain('Prochaine sonnerie à 10 h 05');
    host.moment.set('break');
    await fixture.whenStable();
    expect(text(head)).toContain('Récréation jusqu’à 10 h 05');
    host.moment.set('lessons');
    host.next.set(undefined);
    await fixture.whenStable();
    expect(text(head)).not.toContain('sonnerie');
  });

  it('says how old the page is instead of the next bell', async () => {
    host.stale.set('9 h 41');
    await fixture.whenStable();
    expect(text('ae-display-header')).toContain('Mis à jour à 9 h 41');
    expect(text('ae-display-header')).not.toContain('sonnerie');
  });

  it('never leaves a panel blank', async () => {
    expect(find('#content')).not.toBeNull();
    host.empty.set('Aucun changement');
    await fixture.whenStable();
    expect(find('#content')).toBeNull();
    expect(text('ae-display-panel')).toContain('Aucun changement');
  });

  it('does not announce a cancelled lesson as taking place', () => {
    const [cancelled, free] = [
      ...fixture.nativeElement.querySelectorAll('ae-room-board section'),
    ].map((room) => room.textContent.replace(/\s+/g, ' ').trim());
    expect(cancelled).toBe('B204 Pas de cours');
    expect(free).toBe('B205 Libre');
  });

  it('counts the days as people say them', async () => {
    const left = () => text('ae-countdown-date .ae-screenrow__lead');
    expect(left()).toBe('dans 20 jours');
    host.days.set(1);
    await fixture.whenStable();
    expect(left()).toBe('demain');
    host.days.set(0);
    await fixture.whenStable();
    expect(left()).toBe('aujourd’hui');
  });

  it('cuts the code in two, and spells it', () => {
    const code = find('.ae-screenpair__code');
    expect(code.querySelectorAll('span').length).toBe(2);
    expect(code.getAttribute('aria-label')).toBe('Code K 7 M P X 4 R T');
  });

  it('chooses a layout', () => {
    find('ae-layout-picker label:nth-child(3) input').click();
    expect(host.layout()).toBe('wide-first');
  });
});

describe('displayPages', () => {
  beforeEach(() => jasmine.clock().install());
  afterEach(() => jasmine.clock().uninstall());

  const start = (count: number, seconds?: number) => {
    const items = signal(Array.from({ length: count }, (_, index) => index));
    const pages = TestBed.runInInjectionContext(() =>
      displayPages(items, 2, seconds),
    );
    return { items, ...pages };
  };

  it('shows each page 10 seconds at least, then starts again', () => {
    const { shown, page, pages } = start(3, 1);
    expect([page(), pages(), shown()]).toEqual([1, 2, [0, 1]]);
    jasmine.clock().tick(9_900);
    expect(page()).toBe(1);
    jasmine.clock().tick(100);
    expect(shown()).toEqual([2]);
    jasmine.clock().tick(10_000);
    expect(page()).toBe(1);
  });

  it('never stays on a page that no longer exists', () => {
    const { items, shown, page } = start(3);
    jasmine.clock().tick(10_000);
    expect(page()).toBe(2);
    items.set([7]);
    expect([page(), shown()]).toEqual([1, [7]]);
  });
});
