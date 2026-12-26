import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  AeAlertScreen,
  AeCountdownDate,
  AeDepartureRow,
  AeDisplayHeader,
  AeDisplayPanel,
  AeDoorScreen,
  AeEventList,
  AeLayoutPicker,
  AeOpeningStatus,
  AePairingCode,
  AePanelPicker,
  AeRoomBoard,
  DisplayEventGroup,
  DisplayLayout,
  DisplayMoment,
  displayPages,
  DoorLesson,
  DoorState,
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
      place="Bâtiment B"
      [staleSince]="stale()"
    />
    <ae-display-panel heading="Changements" [empty]="empty()">
      <p id="content">2de B</p>
    </ae-display-panel>
    <ae-room-board [hours]="['9 h', '10 h']" [rooms]="rooms" />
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
      lessons: [
        { classroom: '2de B', subject: 'Anglais', cancelled: true },
        { classroom: '2de C', subject: 'Latin', substitute: 'Hélène Faure' },
      ],
    },
    { room: 'B205', lessons: [null, null] },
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

  it('says what comes next, or else where the screen is', async () => {
    const head = 'ae-display-header';
    expect(text(head)).toContain('Prochaine sonnerie à 10 h 05');
    expect(text(head)).not.toContain('Bâtiment B');
    host.moment.set('break');
    await fixture.whenStable();
    expect(text(head)).toContain('Récréation Reprise à 10 h 05');
    host.moment.set('lessons');
    host.next.set(undefined);
    await fixture.whenStable();
    expect(text(head)).not.toContain('sonnerie');
    expect(text(head)).toContain('Bâtiment B');
  });

  it('says how old the page is instead of the name of the school', async () => {
    expect(text('ae-display-header')).toContain('Lycée');
    host.stale.set('9 h 41');
    await fixture.whenStable();
    expect(text('ae-display-header')).toContain('Mis à jour à 9 h 41');
    expect(text('ae-display-header')).not.toContain('Lycée');
  });

  it('never leaves a panel blank', async () => {
    expect(find('#content')).not.toBeNull();
    host.empty.set('Aucun changement');
    await fixture.whenStable();
    expect(find('#content')).toBeNull();
    expect(text('ae-display-panel')).toContain('Aucun changement');
  });

  it('writes what happens in each room, hour by hour', () => {
    const lines = [
      ...fixture.nativeElement.querySelectorAll('ae-room-board tbody tr'),
    ].map((line) => line.textContent.replace(/\s+/g, ' ').trim());
    expect(lines[0]).toContain('2de B Anglais');
    expect(lines[0]).toContain('Annulé');
    expect(lines[0]).toContain('Avec Hélène Faure');
    expect(lines[1].match(/Libre/g)?.length).toBe(2);
  });

  it('counts the days as people say them', async () => {
    const left = () => text('ae-countdown-date .ae-screendate__left');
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
    find('ae-layout-picker label:nth-child(2) input').click();
    expect(host.layout()).toBe('two');
  });
});

@Component({
  imports: [
    AeDepartureRow,
    AeDoorScreen,
    AeEventList,
    AeOpeningStatus,
    AePanelPicker,
  ],
  template: `
    <ae-door-screen
      room="B204"
      time="10 h 20"
      date="Mardi 9 mars"
      [state]="state()"
      [rest]="rest"
    />
    <ae-event-list [groups]="events" [compact]="compact()" />
    <ae-opening-status state="open" detail="" [seats]="seats()" />
    <ae-departure-row line="4" destination="Gare" [minutes]="minutes()" />
    <ae-panel-picker [groups]="panels" [(value)]="panel" />
  `,
})
class SchoolLife {
  readonly state = signal<DoorState>({ kind: 'free' });
  readonly compact = signal(false);
  readonly seats = signal<number | undefined>(1);
  readonly minutes = signal(3);
  readonly panel = signal<string | null>('menu');
  readonly rest: DoorLesson[] = [
    { time: '10 h', classroom: '2de A', subject: 'Latin', change: 'cancelled' },
    {
      time: '11 h',
      classroom: '2de B',
      subject: 'Latin',
      change: 'room',
      room: 'A112',
    },
    ...Array.from({ length: 6 }, (_, index) => ({
      time: `${index + 12} h`,
      classroom: '2de C',
      subject: 'Latin',
    })),
  ];
  readonly events: DisplayEventGroup[] = [
    {
      label: 'Plus tard',
      events: [
        {
          day: 'Jeudi 18 mars',
          hour: '18 h',
          title: 'Orientation',
          place: 'réfectoire',
          audience: 'Secondes',
        },
      ],
    },
  ];
  readonly panels = [
    { label: 'Élèves', options: [{ value: 'menu', label: 'Menu' }] },
    { label: 'Dehors', options: [{ value: 'weather', label: 'Météo' }] },
  ];
}

describe('displays of the life of a school', () => {
  let fixture: ComponentFixture<SchoolLife>;
  let host: SchoolLife;
  const text = (selector: string) =>
    (fixture.nativeElement as HTMLElement)
      .querySelector(selector)!
      .textContent!.replace(/\s+/g, ' ')
      .trim();

  beforeEach(async () => {
    fixture = TestBed.createComponent(SchoolLife);
    host = fixture.componentInstance;
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  it('says until when a room is free', async () => {
    expect(text('.ae-door__now')).toBe('Libre jusqu’à ce soir');
    host.state.set({ kind: 'free', until: '13 h' });
    await fixture.whenStable();
    expect(text('.ae-door__now')).toBe('Libre jusqu’à 13 h');
  });

  it('gives a room its subject colour only during a lesson', async () => {
    const now = fixture.nativeElement.querySelector('.ae-door__now');
    expect(now.className).not.toContain('subject-');
    host.state.set({
      kind: 'lesson',
      classroom: '2de B',
      subject: 'Latin',
      color: 4,
      from: '10 h',
      to: '11 h',
    });
    await fixture.whenStable();
    expect(now.classList).toContain('subject-4');
  });

  it('says what happens to the next lessons, six at most', () => {
    const lines = fixture.nativeElement.querySelectorAll('.ae-door__rest li');
    expect(lines.length).toBe(6);
    expect(lines[0].textContent).toContain('Annulé');
    expect(lines[1].textContent).toContain('En A112');
  });

  it('writes an event on one line in a narrow panel', async () => {
    expect(text('ae-event-list')).toContain('Plus tard');
    expect(text('ae-event-list')).toContain('Réfectoire. Secondes');
    host.compact.set(true);
    await fixture.whenStable();
    expect(text('ae-event-list')).toBe(
      'Orientation Jeudi 18 mars, 18 h, réfectoire',
    );
  });

  it('counts the free seats, only when they are known', async () => {
    const seats = () =>
      fixture.nativeElement.querySelector('.ae-screenopening__seats');
    expect(seats().textContent).toMatch(/1\s+place libre$/);
    host.seats.set(0);
    await fixture.whenStable();
    expect(seats().textContent).toMatch(/0\s+place libre$/);
    host.seats.set(undefined);
    await fixture.whenStable();
    expect(seats()).toBeNull();
  });

  it('never announces a departure in zero minutes', async () => {
    expect(text('.ae-screenbus__left')).toBe('3 min');
    host.minutes.set(0);
    await fixture.whenStable();
    expect(text('.ae-screenbus__left')).toBe('Maintenant');
  });

  it('chooses one panel among all the groups', () => {
    const inputs: HTMLInputElement[] = [
      ...fixture.nativeElement.querySelectorAll('ae-panel-picker input'),
    ];
    expect(inputs.map(({ checked }) => checked)).toEqual([true, false]);
    inputs[1].click();
    expect(host.panel()).toBe('weather');
    expect(inputs.map(({ checked }) => checked)).toEqual([false, true]);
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

describe('AeAlertScreen', () => {
  it('never lets a drill look like a real alert', async () => {
    const fixture = TestBed.createComponent(AeAlertScreen);
    fixture.componentRef.setInput('kind', 'evacuate');
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.textContent).not.toContain('EXERCICE');
    fixture.componentRef.setInput('drill', true);
    await fixture.whenStable();
    expect(page.textContent!.match(/EXERCICE/g)?.length).toBe(2);
    expect(page.textContent).toContain('Ceci n’est pas une vraie alerte.');
  });

  it('writes the order of the school, but never an empty one', async () => {
    const fixture = TestBed.createComponent(AeAlertScreen);
    fixture.componentRef.setInput('kind', 'shelter');
    fixture.componentRef.setInput('heading', 'Restez en classe');
    fixture.componentRef.setInput('text', '');
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.textContent!.trim()).toBe('Restez en classe');
    fixture.componentRef.setInput('heading', ' ');
    await fixture.whenStable();
    expect(page.textContent!.trim()).toBe('Mettez-vous à l’abri');
  });
});
