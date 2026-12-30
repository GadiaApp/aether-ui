import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  AeLessonRow,
  AeScheduleWeek,
  AeTimetable,
  ScheduleLesson,
  AeDetailActions,
  AeDetailBody,
  AeDetailLayout,
  AeFactList,
  ItemPreview,
  ItemStatus,
  TimetableCourse,
  TimetablePlace,
} from '@gadia/aether-ui/timetable';

import timetable from '../styles/timetable.css' with { loader: 'text' };

const lesson = (id: string, day: number, from: number): ScheduleLesson => ({
  id,
  day,
  from,
  to: from + 1,
  subject: `Cours ${id}`,
  room: 'B204',
  detail: 'Hélène Faure',
  note: 'Apporter la blouse',
  moment: 'next',
});

@Component({
  imports: [
    AeDetailActions,
    AeDetailBody,
    AeDetailLayout,
    AeFactList,
    AeLessonRow,
    AeScheduleWeek,
    AeTimetable,
  ],
  template: `
    <div [style.width.px]="width()">
      <ae-detail-layout
        [kind]="kind()"
        [open]="chosen() !== null"
        [heading]="'Cours ' + chosen()"
        [step]="step()"
        [statuses]="statuses"
        (back)="step.set(undefined)"
        (closed)="chosen.set(null)"
      >
        <ae-schedule-week
          label="Semaine"
          [pressable]="pressable()"
          [days]="days"
          [slots]="slots"
          [lessons]="lessons"
          [preview]="preview"
          [(chosen)]="chosen"
        />
        <ng-template aeDetail>
          <ae-fact-list
            [facts]="[{ label: 'Salle', value: 'B206', was: 'B204' }]"
          />
          <input id="agree" type="checkbox" />
        </ng-template>
        @if (hasActions()) {
          <ng-template aeDetailActions>
            <button id="act" (click)="step.set('Changer de salle')">
              Agir
            </button>
          </ng-template>
        }
      </ae-detail-layout>
    </div>
    <ae-lesson-row
      id="row"
      pressable
      subject="Maths"
      [from]="8"
      [to]="9"
      [chosen]="isRowOpen()"
      (pressed)="isRowOpen.set(true)"
    />
    <ae-timetable
      id="building"
      label="Construction"
      [days]="days"
      [courses]="courses"
      [places]="places()"
    />
  `,
})
class Host {
  readonly days = [
    { label: 'Lundi', date: '8' },
    { label: 'Mardi', date: '9' },
  ];
  readonly slots = [
    { from: 8, to: 9 },
    { from: 9, to: 10 },
  ];
  readonly lessons = [lesson('a', 0, 8), lesson('b', 0, 9), lesson('c', 1, 8)];
  readonly courses: TimetableCourse[] = [
    {
      day: 0,
      from: 8,
      to: 9,
      subject: 'Allemand',
      room: 'C101',
      teacher: 'Mme Faure',
      marks: ['locked', 'conflict'],
    },
    {
      day: 1,
      from: 9,
      to: 10,
      subject: 'Latin',
      aim: { state: 'impossible', reason: 'Le professeur a déjà un cours.' },
    },
  ];
  readonly places = signal<TimetablePlace[]>([]);
  readonly width = signal(1000);
  readonly kind = signal<'drawer' | 'popover'>('drawer');
  readonly pressable = signal(true);
  readonly hasActions = signal(true);
  readonly chosen = signal<string | null>(null);
  readonly step = signal<string | undefined>(undefined);
  readonly statuses: ItemStatus[] = [
    { label: 'Remplacé', icon: 'user-switch' },
    { label: 'Salle changée', icon: 'door' },
  ];
  readonly isRowOpen = signal(false);
  readonly preview = ({ id, room }: ScheduleLesson): ItemPreview => ({
    title: `Aperçu ${id}`,
    lines: [{ icon: 'map-pin', text: room! }],
    statuses: this.statuses,
  });
}

const isApart = (one: DOMRect, other: DOMRect) =>
  one.right <= other.left ||
  other.right <= one.left ||
  one.bottom <= other.top ||
  other.bottom <= one.top;

const isOnScreen = ({ left, top, right, bottom }: DOMRect) =>
  left >= 0 && top >= 0 && right <= innerWidth && bottom <= innerHeight;

const wait = (milliseconds: number) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

describe('lesson that opens', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  const style = document.createElement('style');
  style.textContent = timetable;
  const page = () => fixture.nativeElement as HTMLElement;
  const items = () => [
    ...page().querySelectorAll<HTMLElement>('ae-schedule-week [data-preview]'),
  ];
  const bubble = () => page().querySelector<HTMLElement>('[role="tooltip"]')!;
  const isShown = () => bubble().matches(':popover-open');
  const settle = async (milliseconds = 40) => {
    await fixture.whenStable();
    await wait(milliseconds);
    await fixture.whenStable();
  };
  const press = (key: string) =>
    document.activeElement!.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    );
  const hover = (element: HTMLElement, pointerType = 'mouse') =>
    element.dispatchEvent(
      new PointerEvent('pointerover', { bubbles: true, pointerType }),
    );

  beforeEach(async () => {
    document.head.append(style);
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    fixture.autoDetectChanges();
    document.body.append(page());
    await settle();
  });
  afterEach(() => {
    page().remove();
    style.remove();
  });

  it('opens in the drawer of the page, which leaves the timetable as it was', async () => {
    const week = page().querySelector<HTMLElement>('ae-schedule-week')!;
    const before = week.offsetWidth;
    items()[0].click();
    await settle();
    const drawer = page().querySelector<HTMLDialogElement>('dialog')!;
    expect(drawer.matches('.ae-modal--side:modal')).toBeTrue();
    expect(drawer.textContent).toContain('Cours a');
    expect(drawer.textContent).toContain('B206, au lieu de B204');
    expect(items().map((one) => one.ariaExpanded)).toEqual([
      'true',
      'false',
      'false',
    ]);
    expect(week.offsetWidth).toBe(before);
    drawer.querySelector<HTMLElement>('button[aria-label="Fermer"]')!.click();
    await settle();
    expect(host.chosen()).toBeNull();
    expect(page().querySelector('dialog')).toBeNull();
  });

  it('says everything that differs, in the preview and in the detail', async () => {
    hover(items()[0]);
    await settle(400);
    const say = (element: Element) =>
      [...element.querySelectorAll('ae-badge')].map((one) =>
        one.textContent!.trim(),
      );
    const all = ['Remplacé', 'Salle changée'];
    expect(say(bubble())).toEqual(all);
    items()[0].click();
    await settle();
    expect(say(page().querySelector('dialog')!)).toEqual(all);
  });

  it('lets a box be ticked in the drawer', async () => {
    items()[0].click();
    await settle();
    const box = page().querySelector<HTMLInputElement>('dialog #agree')!;
    box.click();
    expect(box.checked).toBeTrue();
    expect(host.chosen()).toBe('a');
  });

  describe('for those who only read', () => {
    const popover = () => page().querySelector<HTMLElement>('.ae-lookup');
    const touch = (element: Element) =>
      element.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));

    beforeEach(async () => {
      host.kind.set('popover');
      host.hasActions.set(false);
      await settle();
    });

    it('opens next to the lesson, and closes when it is pressed again', async () => {
      items()[0].click();
      await settle();
      expect(page().querySelector('dialog')).toBeNull();
      expect(popover()!.matches(':popover-open')).toBeTrue();
      expect(popover()!.textContent).toContain('B206, au lieu de B204');
      touch(items()[0]);
      items()[0].click();
      await settle();
      expect(host.chosen()).toBeNull();
      expect(popover()).toBeNull();
    });

    it('closes from outside, not from inside', async () => {
      items()[0].click();
      await settle();
      touch(popover()!.querySelector('#agree')!);
      await settle();
      expect(host.chosen()).toBe('a');
      touch(document.body);
      await settle();
      expect(host.chosen()).toBeNull();
    });

    it('opens next to the lesson that something else has chosen', async () => {
      host.chosen.set('c');
      await settle();
      const box = popover()!.getBoundingClientRect();
      const chosen = items()[2].getBoundingClientRect();
      expect(isApart(box, chosen)).toBeTrue();
      expect(isOnScreen(box)).toBeTrue();
    });

    it('takes the keyboard, then gives it back with Escape', async () => {
      items()[1].focus();
      items()[1].click();
      await settle();
      expect(popover()!.contains(document.activeElement)).toBeTrue();
      press('Escape');
      await settle();
      expect(host.chosen()).toBeNull();
      expect(document.activeElement).toBe(items()[1]);
    });
  });

  it('has no zone for the actions when there is none', async () => {
    items()[0].click();
    await settle();
    expect(page().querySelector('.ae-modal__foot')).not.toBeNull();
    host.hasActions.set(false);
    await settle();
    expect(page().querySelector('.ae-modal__foot')).toBeNull();
  });

  it('keeps the keyboard on one lesson, and follows the arrows', async () => {
    expect(items().filter((one) => one.tabIndex === 0).length).toBe(1);
    items()[0].focus();
    press('ArrowDown');
    expect(document.activeElement).toBe(items()[1]);
    press('Home');
    press('ArrowRight');
    expect(document.activeElement).toBe(items()[2]);
    expect(items().map((one) => one.tabIndex)).toEqual([-1, -1, 0]);
  });

  it('gives the focus to the step, then back to what was open', async () => {
    items()[1].focus();
    items()[1].click();
    await settle();
    const act = page().querySelector<HTMLElement>('#act')!;
    act.focus();
    act.click();
    await settle();
    expect(document.activeElement?.textContent).toContain('Changer de salle');
    host.step.set(undefined);
    await settle();
    expect(document.activeElement?.textContent).toContain('Salle');
    page().querySelector<HTMLElement>('[aria-label="Fermer"]')!.click();
    await settle();
    expect(host.chosen()).toBeNull();
    expect(document.activeElement).toBe(items()[1]);
  });

  it('waits before the first preview, not before the next one', async () => {
    hover(items()[0]);
    await wait(100);
    expect(isShown()).toBeFalse();
    await settle(400);
    expect(isShown()).toBeTrue();
    expect(bubble().textContent).toContain('Aperçu a');
    expect(items()[0].getAttribute('aria-describedby')).toBe(bubble().id);
    hover(items()[1]);
    await settle();
    expect(bubble().textContent).toContain('Aperçu b');
    expect(items()[0].hasAttribute('aria-describedby')).toBeFalse();
  });

  it('keeps the preview next to its lesson, on the screen, while the page scrolls', async () => {
    const long = document.createElement('div');
    long.style.height = '3000px';
    document.body.append(long);
    for (const item of items()) {
      item.scrollIntoView({ block: 'center' });
      hover(item);
      await settle(300);
      const check = () => {
        const box = bubble().getBoundingClientRect();
        expect(isOnScreen(box)).toBeTrue();
        expect(isApart(box, item.getBoundingClientRect())).toBeTrue();
        return box.top;
      };
      check();
      scrollBy(0, 30);
      await settle(100);
      check();
    }
    scrollBy(0, 2000);
    await settle(200);
    expect(isShown()).toBeFalse();
    long.remove();
    scrollTo(0, 0);
  });

  it('shows no preview under a finger, nor for what is open', async () => {
    hover(items()[0], 'touch');
    await settle(500);
    expect(isShown()).toBeFalse();
    items()[0].click();
    await settle();
    hover(items()[0]);
    await settle(500);
    expect(isShown()).toBeFalse();
  });

  it('does not wait again when the mouse moves inside a lesson', async () => {
    const [first] = items();
    hover(first);
    await wait(150);
    first.dispatchEvent(
      new PointerEvent('pointerout', {
        bubbles: true,
        relatedTarget: first.firstElementChild,
      }),
    );
    hover(first.firstElementChild as HTMLElement);
    await settle(100);
    expect(isShown()).toBeTrue();
  });

  it('says all of a course while the timetable is built', async () => {
    const [first, second] = page().querySelectorAll<HTMLElement>(
      '#building [data-preview]',
    );
    first.scrollIntoView({ block: 'center' });
    const shown = () =>
      page().querySelector<HTMLElement>('#building [role="tooltip"]')!;
    hover(first);
    await settle(400);
    expect(shown().textContent).toContain('Allemand');
    expect(shown().textContent).toContain('C101');
    expect(shown().textContent).toContain('Conflit');
    second.scrollIntoView({ block: 'center' });
    hover(second);
    await settle();
    expect(shown().textContent).toContain('Le professeur a déjà un cours.');
    host.places.set([{ day: 0, from: 9, to: 10 }]);
    await settle();
    hover(first);
    await settle(400);
    expect(shown().matches(':popover-open')).toBeFalse();
  });

  it('closes the preview first with Escape', async () => {
    host.kind.set('popover');
    items()[0].click();
    await settle();
    hover(items()[1]);
    await settle(500);
    expect(isShown()).toBeTrue();
    press('Escape');
    await settle();
    expect(isShown()).toBeFalse();
    expect(host.chosen()).toBe('a');
    press('Escape');
    await settle();
    expect(host.chosen()).toBeNull();
  });

  it('keeps the preview of a lesson that cannot be pressed', async () => {
    host.pressable.set(false);
    await settle();
    expect(page().querySelector('ae-schedule-week button')).toBeNull();
    hover(items()[0]);
    await settle(500);
    expect(isShown()).toBeTrue();
  });

  it('says what to bring before who teaches: a short lesson only shows its first lines', () => {
    const lines = [...items()[0].querySelectorAll('.ae-schedule__line')];
    expect(lines[0].textContent).toContain('Apporter la blouse');
    expect(lines[1].textContent).toContain('Hélène Faure');
  });

  it('opens a line of the day', async () => {
    const button = page().querySelector<HTMLElement>('#row button')!;
    expect(button.ariaExpanded).toBe('false');
    button.click();
    await settle();
    expect(button.ariaExpanded).toBe('true');
  });
});
