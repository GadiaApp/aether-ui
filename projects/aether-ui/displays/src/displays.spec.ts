import { Component, computed, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  AeAlertScreen,
  AeChangeRow,
  AeCountdownDate,
  AeDepartureRow,
  AeDisplayFrame,
  AeDisplayHeader,
  AeDisplayPanel,
  AeDoorScreen,
  AeEventList,
  AeFreeRoomList,
  AeLayoutPicker,
  AeOpeningStatus,
  AePairingCode,
  AePageStrip,
  AePanelPicker,
  AeRoomBoard,
  DisplayEventGroup,
  DisplayLayout,
  DisplayMoment,
  displayPages,
  displaySequence,
  DoorLesson,
  DoorState,
} from './public-api';

import displaySheet from '../../styles/displays.css' with { loader: 'text' };

import { signColors } from './line-sign';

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
  readonly moment = signal<DisplayMoment | undefined>(undefined);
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
    { room: 'Gymnase', lessons: [null, null] },
    {
      room: 'Piscine',
      lessons: [
        [
          { classroom: '1re A', subject: 'EPS', time: '9 h' },
          { classroom: '1re B', subject: 'EPS', time: '9 h 30' },
        ],
        { classroom: '1re C', subject: 'EPS', time: 'Jusqu’à 10 h 30' },
      ],
    },
    {
      room: 'Stade',
      lessons: [
        null,
        {
          classroom: '1re D',
          subject: 'EPS',
          time: 'Dès 10 h 30',
          substitute: 'Enzo Rey',
        },
      ],
    },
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

  it('says where the screen is, unless something happens', async () => {
    const head = 'ae-display-header';
    expect(text(head)).toContain('Bâtiment B');
    host.moment.set('break');
    await fixture.whenStable();
    expect(text(head)).toContain('Récréation Reprise à 10 h 05');
    expect(text(head)).not.toContain('Bâtiment B');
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
    expect(lines[2]).toContain('9 h 1re A EPS 9 h 30 1re B EPS');
    expect(lines[2]).toContain('1re C EPS Jusqu’à 10 h 30');
    expect(lines[3]).toContain('Dès 10 h 30 1re D EPS Avec Enzo Rey');
  });

  it('never cuts the usual name of a room', () => {
    const [sheet, frame] = ['style', 'div'].map((tag) =>
      document.createElement(tag),
    );
    sheet.textContent = displaySheet;
    const board = find('ae-room-board');
    board.before(frame);
    frame.append(sheet, board);
    frame.style.cssText = 'width: 1800px; --display-unit: 1px';
    const [short, long] = board.querySelectorAll<HTMLElement>('tbody th');
    expect(long.textContent).toBe('Gymnase');
    expect(long.scrollWidth).toBeLessThanOrEqual(long.clientWidth);
    expect(short.scrollWidth).toBeLessThanOrEqual(short.clientWidth);
    expect(long.clientWidth).toBeLessThan(300);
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
    <ae-departure-row
      line="Train"
<<<<<<< HEAD
      icon="train"
=======
>>>>>>> origin/main
      destination="Bordeaux"
      time="20 h 47"
      [minutes]="0"
    />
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

  it('brings in another state, but not the same one again', async () => {
    const now = () => fixture.nativeElement.querySelector('.ae-door__now');
    const first = now();
    host.state.set({ kind: 'free' });
    await fixture.whenStable();
    expect(now()).toBe(first);
    host.state.set({ kind: 'free', until: '13 h' });
    await fixture.whenStable();
    expect(now()).not.toBe(first);
  });

  it('gives a room its subject colour only during a lesson', async () => {
    const now = () => fixture.nativeElement.querySelector('.ae-door__now');
    expect(now().className).not.toContain('subject-');
    host.state.set({
      kind: 'lesson',
      classroom: '2de B',
      subject: 'Latin',
      color: 4,
      from: '10 h',
      to: '11 h',
    });
    await fixture.whenStable();
    expect(now().classList).toContain('subject-4');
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

  it('says the hour of a train instead of its minutes', () => {
    const rows = fixture.nativeElement.querySelectorAll('.ae-screenbus__left');
    expect(rows[1].textContent).toBe('20 h 47');
  });

<<<<<<< HEAD
  it('reads aloud what an icon says of a line', () => {
    const [bus, train] = fixture.nativeElement.querySelectorAll(
      '.ae-screenbus__line',
    );
    expect(bus.textContent.trim()).toBe('Ligne 4');
    expect(train.textContent.trim()).toBe('Train');
    expect(train.querySelector('.ph-train')).not.toBeNull();
  });

=======
>>>>>>> origin/main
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
    fixture.componentRef.setInput('heading', 'Restez en classe');
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.textContent!.trim()).toBe('Restez en classe');
    fixture.componentRef.setInput('drill', true);
    await fixture.whenStable();
    expect(page.textContent!.match(/EXERCICE/g)?.length).toBe(2);
    expect(page.textContent).toContain('Ceci n’est pas une vraie alerte.');
  });

  it('writes a longer order smaller', async () => {
    const fixture = TestBed.createComponent(AeAlertScreen);
    const sizes = [24, 38, 48, 49].map((length) => {
      fixture.componentRef.setInput('heading', 'a'.repeat(length));
      fixture.detectChanges();
      return fixture.nativeElement.getAttribute('data-size');
    });
    expect(sizes).toEqual(['xl', 'lg', 'md', 'sm']);
  });
});

describe('messages of a header', () => {
  let fixture: ComponentFixture<AeDisplayHeader>;
  const text = () => fixture.nativeElement.textContent.replace(/\s+/g, ' ');
  const set = (name: string, value: unknown) => {
    fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  };
  const wait = (seconds: number) => {
    jasmine.clock().tick(seconds * 1000);
    fixture.detectChanges();
  };

  beforeEach(() => {
    jasmine.clock().install();
    fixture = TestBed.createComponent(AeDisplayHeader);
    fixture.componentRef.setInput('time', '9 h 58');
    fixture.componentRef.setInput('date', 'Mardi 9 mars');
    set('school', 'Lycée');
  });
  afterEach(() => jasmine.clock().uninstall());

  it('takes the place of the school, and stays when it is alone', () => {
    set('messages', ['Objets trouvés']);
    expect(text()).toContain('Objets trouvés');
    expect(text()).not.toContain('Lycée');
    wait(60);
    expect(text()).toContain('Objets trouvés');
  });

  it('takes turns with what else there is to say', () => {
    set('place', 'Bâtiment B');
    set('messages', ['Objets trouvés', 'Club échecs']);
    expect(text()).toContain('Bâtiment B');
    wait(9.9);
    expect(text()).toContain('Bâtiment B');
    wait(0.1);
    expect(text()).toContain('Objets trouvés');
    wait(10);
    expect(text()).toContain('Club échecs');
    wait(10);
    expect(text()).toContain('Bâtiment B');
  });

  it('does not start a turn again when the same messages come back', () => {
    set('place', 'Bâtiment B');
    set('messages', ['Objets trouvés']);
    wait(6);
    set('messages', ['Objets trouvés']);
    wait(4);
    expect(text()).toContain('Objets trouvés');
  });
});

describe('displaySequence', () => {
  beforeEach(() => jasmine.clock().install());
  afterEach(() => jasmine.clock().uninstall());

  const start = (...ids: string[]) => {
    const list = (names: string[]) =>
      names.map((id) => ({ id, seconds: id === 'long' ? 20 : 1 }));
    const pages = signal(list(ids));
    const sequence = TestBed.runInInjectionContext(() =>
      displaySequence(pages),
    );
    TestBed.tick();
    return {
      give: (...names: string[]) => {
        pages.set(list(names));
        TestBed.tick();
      },
      wait: (seconds: number) => jasmine.clock().tick(seconds * 1000),
      seen: () => [
        sequence.current()?.id,
        `${sequence.page()}/${sequence.pages()}`,
      ],
    };
  };

  it('keeps each page for its time, ten seconds at least', () => {
    const { wait, seen } = start('a', 'long');
    wait(9.9);
    expect(seen()).toEqual(['a', '1/2']);
    wait(0.1);
    expect(seen()).toEqual(['long', '2/2']);
    wait(19.9);
    expect(seen()).toEqual(['long', '2/2']);
    wait(0.1);
    expect(seen()).toEqual(['a', '1/2']);
  });

  it('reads a change at the end of the current page only', () => {
    const { give, wait, seen } = start('a', 'b', 'c');
    give('a', 'c');
    expect(seen()).toEqual(['a', '1/3']);
    wait(10);
    expect(seen()).toEqual(['c', '2/2']);
  });

  it('goes on after a page that is gone', () => {
    const { give, wait, seen } = start('a', 'b', 'c');
    wait(10);
    give('a', 'c');
    expect(seen()).toEqual(['b', '2/3']);
    wait(10);
    expect(seen()).toEqual(['c', '2/2']);
  });

  it('shows a page added at the end before it starts again', () => {
    const { give, wait, seen } = start('a', 'b');
    wait(10);
    give('a', 'b', 'message');
    wait(10);
    expect(seen()).toEqual(['message', '3/3']);
  });

  it('starts again once there is something to show', () => {
    const { give, wait, seen } = start('a');
    give();
    wait(10);
    expect(seen()).toEqual([undefined, '0/0']);
    give('b');
    expect(seen()).toEqual(['b', '1/1']);
  });
});

describe('AePageStrip', () => {
  let fixture: ComponentFixture<AePageStrip>;
  const press = (name: string) => {
    const buttons: HTMLButtonElement[] = [
      ...fixture.nativeElement.querySelectorAll('button'),
    ];
    buttons.find((button) => button.textContent!.includes(name))!.click();
    fixture.detectChanges();
  };
  const order = () => fixture.componentInstance.pages().map(({ id }) => id);

  beforeEach(() => {
    fixture = TestBed.createComponent(AePageStrip);
    fixture.componentRef.setInput(
      'pages',
      ['a', 'b', 'c'].map((id) => ({ id, label: `Page ${id}`, detail: '' })),
    );
    fixture.componentRef.setInput('selected', 'b');
    fixture.detectChanges();
  });

  it('moves the chosen page, which stays chosen', () => {
    press('Avancer');
    expect(order()).toEqual(['b', 'a', 'c']);
    press('Reculer');
    press('Reculer');
    expect(order()).toEqual(['a', 'c', 'b']);
    expect(fixture.componentInstance.selected()).toBe('b');
  });

  it('never removes the last page', () => {
    press('Supprimer');
    expect(fixture.componentInstance.selected()).toBe('c');
    press('Supprimer');
    expect(order()).toEqual(['a']);
    expect(fixture.nativeElement.textContent).not.toContain('Supprimer');
  });
});

@Component({
  imports: [AeChangeRow, AeDisplayPanel],
  template: `
    <ae-display-panel heading="Changements" [attr.data-motion]="motion()">
      @for (item of items(); track item) {
        <ae-change-row
          time="8 h"
          subject="Latin"
          [classroom]="item"
          [change]="change()"
        />
      }
    </ae-display-panel>
  `,
})
class Changes {
  readonly items = signal(['a', 'b']);
  readonly change = signal<'room' | 'cancelled'>('room');
  readonly motion = signal<string | null>(null);
}

describe('what changes on a screen', () => {
  const animate = Element.prototype.animate;
  let fixture: ComponentFixture<Changes>;
  let moved: string[];
  const settle = async () => {
    await fixture.whenStable();
    await new Promise((done) => setTimeout(done));
  };

  beforeEach(async () => {
    moved = [];
    Element.prototype.animate = function (this: Element, frames) {
      const [from] = frames as Keyframe[];
      if (from['opacity'] === 0) moved.push(this.tagName.toLowerCase());
      return {} as Animation;
    };
    fixture = TestBed.createComponent(Changes);
    fixture.autoDetectChanges();
    await settle();
  });
  afterEach(() => (Element.prototype.animate = animate));

  it('brings in a new line, but nothing at first', async () => {
    expect(moved).toEqual([]);
    fixture.componentInstance.items.set(['a', 'new', 'b']);
    await settle();
    expect(moved).toEqual(['ae-change-row']);
  });

  it('brings in what now happens to a lesson', async () => {
    fixture.componentInstance.change.set('cancelled');
    await settle();
    expect(moved).toEqual(['ae-change-tag', 'ae-change-tag']);
  });

  it('does not move when another page of the list is shown', async () => {
    fixture.componentInstance.items.set(['c', 'd']);
    await settle();
    expect(moved).toEqual([]);
  });

  it('does not move on a screen that must stay still', async () => {
    fixture.componentInstance.motion.set('none');
    fixture.componentInstance.items.set(['a', 'new', 'b']);
    await settle();
    expect(moved).toEqual([]);
  });
});

@Component({
  imports: [AeChangeRow],
  template: `
    <div
      class="ae-screen"
      style="width: 960px; height: 540px"
      [class.ae-screen--portrait]="portrait()"
      [attr.data-layout]="layout()"
    >
      <div>
        @for (name of names; track name) {
          <ae-change-row
            time="10 h 05"
            subject="Histoire-géographie, géopolitique"
            change="moved"
            text="Déplacé à 16 h"
            room="Gymnase Jean-Moulin"
            [classroom]="name"
          />
        }
      </div>
    </div>
  `,
})
class LongNames {
  readonly names = ['2de B', '1re ST2S', 'Espagnol LV2 groupe des débutants'];
  readonly portrait = signal(false);
  readonly layout = signal<DisplayLayout>('one');
}

describe('a change whose names are long', () => {
  const sheet = document.createElement('style');
  sheet.textContent = displaySheet;
  beforeEach(() => document.head.append(sheet));
  afterEach(() => sheet.remove());

  for (const [layout, portrait] of [
    ['one', false],
    ['two', false],
    ['one', true],
  ] as const)
    it(`never writes a text over another, ${layout}, ${portrait ? 'upright' : 'wide'}`, async () => {
      const fixture = TestBed.createComponent(LongNames);
      fixture.componentInstance.layout.set(layout);
      fixture.componentInstance.portrait.set(portrait);
      fixture.autoDetectChanges();
      document.body.append(fixture.nativeElement);
      await fixture.whenStable();
      const rows: HTMLElement[] = [
        ...fixture.nativeElement.querySelectorAll('ae-change-row'),
      ];
      for (const row of rows) {
        const parts = [...row.children] as HTMLElement[];
        const boxes = parts.map((part) => part.getBoundingClientRect());
        for (const [index, box] of boxes.entries()) {
          const name = parts[index].className;
          const isCut = getComputedStyle(parts[index]).overflow === 'hidden';
          expect(isCut || parts[index].scrollWidth <= box.width + 1)
            .withContext(`${name} stays in its box`)
            .toBeTrue();
          for (const other of boxes.slice(index + 1))
            expect(
              box.right <= other.left + 1 ||
                other.right <= box.left + 1 ||
                box.bottom <= other.top + 1 ||
                other.bottom <= box.top + 1,
            )
              .withContext(`${name} is apart`)
              .toBeTrue();
        }
      }
      fixture.nativeElement.remove();
    });
});

@Component({
  imports: [AeDisplayFrame, AeDisplayHeader, AeDisplayPanel, AeFreeRoomList],
  template: `
    <div style="width: 1920px; height: 1080px">
      <ae-display-frame>
        <ae-display-header time="9 h 58" date="Mardi 9 mars" school="Lycée" />
        <ae-display-panel heading="Salles libres">
          <ae-free-room-list [groups]="groups()" />
        </ae-display-panel>
      </ae-display-frame>
    </div>
  `,
})
class FreeRooms {
  readonly counts = signal([6]);
  readonly groups = computed(() =>
    this.counts().map((count, site) => ({
      label: this.counts().length > 1 ? `Site ${site}` : undefined,
      rooms: Array.from({ length: count }, (_, index) => ({
        room: `B${site}${index}`,
        until: '11 h',
      })),
    })),
  );
}

describe('the list of the free rooms', () => {
  const sheet = document.createElement('style');
  sheet.textContent = displaySheet;
  beforeEach(() => document.head.append(sheet));
  afterEach(() => sheet.remove());

  const draw = async (counts: number[]) => {
    const fixture = TestBed.createComponent(FreeRooms);
    fixture.componentInstance.counts.set(counts);
    fixture.autoDetectChanges();
    const host: HTMLElement = fixture.nativeElement;
    document.body.append(host);
    await fixture.whenStable();
    const panel = host.querySelector('ae-display-panel')!;
    const rows = [...host.querySelectorAll('li')].map((row) =>
      row.getBoundingClientRect(),
    );
    const { bottom, height: whole } = panel.getBoundingClientRect();
    const left = bottom - rows.at(-1)!.bottom;
    host.remove();
    return { left, whole, heights: rows.map(({ height }) => height) };
  };

  for (const counts of [[4], [6], [8], [4, 2]])
    it(`fills the panel with ${counts.join(' and ')} rooms`, async () => {
      const { left, heights } = await draw(counts);
      expect(Math.abs(left)).toBeLessThan(2);
      expect(Math.max(...heights) - Math.min(...heights)).toBeLessThan(2);
    });

  it('does not stretch a single room over the whole panel', async () => {
    const { heights, whole } = await draw([1]);
    expect(heights[0]).toBeGreaterThan(whole / 6);
    expect(heights[0]).toBeLessThan(whole / 3);
  });
});

describe('Sign of a line', () => {
  it('keeps the colours of its network', () => {
    expect(signColors('#e50040', '#ffffff')).toEqual({
      background: '#e50040',
      text: '#ffffff',
    });
    expect(signColors('#2da3dd', '#ffffff')?.text).toBe('#ffffff');
  });

  it('changes a text that nobody could read', () => {
    expect(signColors('#ffff00', '#ffffff')?.text).toBe('#000000');
    expect(signColors('#101010', '#000000')?.text).toBe('#ffffff');
    expect(signColors('#ffff00')?.text).toBe('#000000');
  });

  it('is the usual one without a colour that can be read', () => {
    for (const color of [undefined, null, '', 'red', '#fff'])
      expect(signColors(color, '#ffffff')).toBeNull();
  });
});
