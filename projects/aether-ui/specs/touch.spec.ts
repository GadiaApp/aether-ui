import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AeChildPicker } from '@gadia/aether-ui';
import {
  AeRollCall,
  AeRollCallTouchRow,
  AttendanceStatus,
} from '@gadia/aether-ui/attendance';
import {
  AeCourseToPlace,
  AeDayPicker,
  AeTimetable,
  TimetableCourse,
  TimetablePlace,
} from '@gadia/aether-ui/timetable';

@Component({
  imports: [
    AeRollCall,
    AeChildPicker,
    AeCourseToPlace,
    AeDayPicker,
    AeRollCallTouchRow,
    AeTimetable,
  ],
  template: `
    <ae-roll-call label="Appel de 2de B"
      ><ae-roll-call-touch-row
        student="Barbier Maël"
        detail="Arrivée dans la classe lundi"
        [elapsed]="14"
        [(status)]="status"
        [(minutes)]="minutes"
    /></ae-roll-call>
    <ae-child-picker [children]="children" [(chosen)]="child" />
    <ae-day-picker [days]="days" [today]="1" [(chosen)]="day" />
    <button
      aeCourseToPlace
      subject="Anglais"
      teacher="Mme Costa"
      length="1 h"
      [held]="true"
    ></button>
    <ae-timetable
      label="Semaine"
      [days]="days"
      [courses]="courses"
      [places]="places"
      [held]="held()"
      [startHour]="8"
      [endHour]="12"
      (placed)="placed = $event"
    />
  `,
})
class Host {
  readonly status = signal<AttendanceStatus>('present');
  readonly minutes = signal<number | null>(null);
  readonly child = signal<string | null>(null);
  readonly day = signal(0);
  readonly held = signal<TimetableCourse | undefined>(undefined);
  readonly children = [
    { id: 'a', name: 'Awa Traoré' },
    { id: 'b', name: 'Issa Traoré' },
  ];
  readonly days = [
    { label: 'Lundi', date: '8' },
    { label: 'Mardi', date: '9' },
  ];
  readonly courses: TimetableCourse[] = [
    { day: 0, from: 8, to: 9, subject: 'SES', color: 12 },
  ];
  readonly places: TimetablePlace[] = [
    { day: 0, from: 9, to: 10 },
    { day: 1, from: 8.5, to: 9.5, discouraged: 'Deuxième heure' },
    { day: 1, from: 10, to: 11, conflict: 'Mme Costa a cours en 1re C' },
  ];
  placed?: TimetablePlace;
}

describe('patterns made for a finger', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  const find = <T extends HTMLElement>(selector: string) =>
    fixture.nativeElement.querySelector(selector) as T;
  const textOf = (selector: string) =>
    find(selector).textContent?.replace(/\s+/g, ' ');
  const buttons = (selector: string) =>
    [
      ...fixture.nativeElement.querySelectorAll(`${selector} button`),
    ] as HTMLButtonElement[];
  const nameOf = (button: Element) =>
    (button.getAttribute('aria-label') ?? button.textContent ?? '')
      .replace(/\s+/g, ' ')
      .trim();
  const click = async (selector: string, name: string) => {
    const button = buttons(selector).find((one) => nameOf(one) === name);
    if (!button) throw new Error(`No button "${name}"`);
    button.click();
    await fixture.whenStable();
    return button;
  };

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    document.body.append(fixture.nativeElement);
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  afterEach(() => fixture.destroy());

  describe('roll call', () => {
    const ROW = 'ae-roll-call-touch-row';

    it('marks a pupil absent, then present again', async () => {
      const button = await click(ROW, 'Barbier Maël, absent');
      expect(host.status()).toBe('absent');
      expect(button.getAttribute('aria-pressed')).toBe('true');
      expect(textOf(ROW)).toContain('Absent');
      button.click();
      expect(host.status()).toBe('present');
    });

    it('counts a late arrival from the start of the lesson', async () => {
      await click(ROW, 'Barbier Maël, en retard');
      expect(host.status()).toBe('late');
      expect(host.minutes()).toBe(14);
      expect(textOf(ROW)).toContain('Retard de 14 minutes');
      await click(ROW, 'Une minute de moins pour Barbier Maël');
      expect(host.minutes()).toBe(13);
      await click(ROW, 'Une minute de plus pour Barbier Maël');
      expect(host.minutes()).toBe(14);
    });

    it('never goes under one minute', async () => {
      host.status.set('late');
      host.minutes.set(1);
      await fixture.whenStable();
      await click(ROW, 'Une minute de moins pour Barbier Maël');
      expect(host.minutes()).toBe(1);
      expect(textOf(ROW)).toContain('Retard de 1 minute');
      expect(textOf(ROW)).not.toContain('minutes');
    });

    it('has the other statuses in a sheet, which closes once chosen', async () => {
      await click(ROW, 'Autre statut pour Barbier Maël');
      expect(find(`${ROW} dialog[open]`)).not.toBeNull();
      await click(ROW, 'Noter une dispense');
      expect(host.status()).toBe('exempt');
      expect(find(`${ROW} dialog[open]`)).toBeNull();
      expect(textOf(ROW)).toContain('Dispensé');
      await click(ROW, 'Autre statut pour Barbier Maël');
      await click(ROW, 'Remettre présent');
      expect(host.status()).toBe('present');
      expect(textOf(ROW)).toContain('Arrivée dans la classe lundi');
    });
  });

  it('leaves the arrows to the page on a phone', () => {
    const event = new KeyboardEvent('keydown', {
      key: 'ArrowDown',
      bubbles: true,
      cancelable: true,
    });
    find('ae-roll-call-touch-row button').dispatchEvent(event);
    expect(event.defaultPrevented).toBeFalse();
  });

  it('chooses a child, or all of them', async () => {
    const [all, awa] = buttons('ae-child-picker');
    expect(all.getAttribute('aria-pressed')).toBe('true');
    expect(awa.querySelector('.ae-picker__name')?.textContent).toBe('Awa');
    awa.click();
    await fixture.whenStable();
    expect(host.child()).toBe('a');
    expect(awa.getAttribute('aria-pressed')).toBe('true');
    expect(all.getAttribute('aria-pressed')).toBe('false');
    await click('ae-child-picker', 'Tous');
    expect(host.child()).toBeNull();
  });

  it('chooses a day, and says which one is today', async () => {
    const [monday, tuesday] = buttons('ae-day-picker');
    expect(monday.getAttribute('aria-pressed')).toBe('true');
    expect(tuesday.getAttribute('aria-current')).toBe('date');
    tuesday.click();
    expect(host.day()).toBe(1);
    expect(tuesday.querySelector('.ae-sr')?.textContent).toBe('Mardi 9');
  });

  describe('timetable being built', () => {
    const PLACE = '.ae-timetable__place';

    it('uses the colour chosen for a course', () => {
      expect(find('ae-timetable button[aeCourse]').classList).toContain(
        'subject-12',
      );
    });

    it('offers each possible place as a button', async () => {
      const [first, second] = fixture.nativeElement.querySelectorAll(PLACE);
      expect(nameOf(first)).toContain('Libre, Lundi 8, 9 h');
      expect(nameOf(second)).toContain('Déconseillé, Mardi 9, 8 h 30');
      expect(nameOf(second)).toContain('Deuxième heure');
      second.click();
      expect(host.placed).toBe(host.places[1]);
    });

    it('takes a course that is dropped on a place', () => {
      const place = find(PLACE);
      const over = new DragEvent('dragover', { cancelable: true });
      place.dispatchEvent(over);
      expect(over.defaultPrevented).toBeTrue();
      place.dispatchEvent(new DragEvent('drop', { cancelable: true }));
      expect(host.placed).toBe(host.places[0]);
    });

    it('writes why a place is refused, which is not a button', () => {
      const conflict = find('.ae-timetable__conflict');
      expect(conflict.textContent).toContain('Mme Costa a cours en 1re C');
      expect(conflict.querySelector('button')).toBeNull();
      expect(conflict.closest('button')).toBeNull();
    });

    it('shows the held course instead of its place', async () => {
      host.held.set({ day: 1, from: 8.5, to: 9.5, subject: 'Anglais' });
      await fixture.whenStable();
      expect(find('.ae-timetable__held').textContent).toContain('Anglais');
      expect(fixture.nativeElement.querySelectorAll(PLACE).length).toBe(1);
    });

    it('says which course to place is held', () => {
      const card = find('button[aeCourseToPlace]');
      expect(card.getAttribute('aria-pressed')).toBe('true');
      expect(card.classList).toContain('subject-5');
      expect(card.textContent).toContain('Mme Costa');
      expect(card.textContent).toContain('1 h');
    });
  });
});
