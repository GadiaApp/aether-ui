import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AeChoiceList, AeStepForm } from '../forms';
import {
  AeAttendanceSwitch,
  AeChangeList,
  AeChangeLog,
  AeChildPicker,
  AeConflictingFacts,
  AeDayNav,
  AeFreshness,
  AeLessonRow,
  AeMinuteStepper,
  AeNotifyBlock,
  AeOverviewTable,
  AeRecipientsSummary,
  AeSyncStatus,
  AeTaskTile,
  AttendanceStatus,
  Fact,
  placeCourses,
  Recipient,
  SyncState,
  TimetableCourse,
} from '.';

const people = (count: number): Recipient[] =>
  Array.from({ length: count }, (_, index) => ({
    id: String(index),
    name: `Personne ${index}`,
  }));

@Component({
  imports: [
    AeAttendanceSwitch,
    AeChangeList,
    AeChangeLog,
    AeChildPicker,
    AeChoiceList,
    AeConflictingFacts,
    AeDayNav,
    AeFreshness,
    AeLessonRow,
    AeMinuteStepper,
    AeNotifyBlock,
    AeOverviewTable,
    AeRecipientsSummary,
    AeStepForm,
    AeSyncStatus,
    AeTaskTile,
  ],
  template: `
    <ae-attendance-switch student="Zoé" [(value)]="status" />
    <ae-minute-stepper student="Zoé" [(minutes)]="minutes" />
    <ae-sync-status time="10 h 14" [state]="sync()" />
    <ae-freshness time="10 h 21" [stale]="stale()" />
    <ae-task-tile heading="Appels" done="Tout est fait" [count]="count()">
      <li>2de B</li>
    </ae-task-tile>
    <ae-recipients-summary [people]="people()" />
    <ae-conflicting-facts [facts]="facts" (kept)="kept = $event" />
    <ae-change-log [entries]="log" />
    <ae-lesson-row
      subject="Anglais"
      room="A112"
      change="room"
      before="B201"
      moment="next"
      [from]="10.0834"
      [to]="11"
    />
    <ae-change-list [days]="[]" />
    <ae-child-picker [withAll]="false" [children]="children" />
    <ae-day-nav
      day="Mardi 9 mars"
      [isToday]="today()"
      (moved)="moves.push($event)"
    />
    <ae-overview-table
      label="Classes"
      rowLabel="Classe"
      [hours]="['8 h', '9 h', '10 h']"
      [rows]="rows"
    />
    <ae-notify-block
      sentAt="demain à 7 h"
      [groups]="groups"
      [(urgent)]="urgent"
    />
    <ae-step-form
      about="Absence"
      heading="Pourquoi ?"
      [step]="step()"
      [steps]="3"
      [ready]="motive() !== null"
      (next)="step.set(step() + 1)"
      (back)="step.set(step() - 1)"
      (closed)="closed = true"
    >
      <ae-choice-list label="Motif" [options]="motives" [(value)]="motive" />
    </ae-step-form>
  `,
})
class Host {
  readonly status = signal<AttendanceStatus>('present');
  readonly minutes = signal<number | null>(null);
  readonly sync = signal<SyncState>('received');
  readonly stale = signal(false);
  readonly count = signal(1);
  readonly people = signal(people(2));
  readonly today = signal(true);
  readonly urgent = signal(false);
  readonly step = signal(1);
  readonly motive = signal<string | null>(null);
  readonly facts: [Fact, Fact] = [
    { id: 'a', text: 'Absente', source: 'Appel', time: '10 h', keep: 'Garder' },
    { id: 'b', text: 'Là', source: 'CPE', time: '9 h', keep: 'Garder' },
  ];
  readonly log = [
    {
      who: 'Karim',
      when: 'hier',
      what: 'Fin corrigée',
      before: '11 h',
      after: '11 h 55',
    },
  ];
  readonly children = [{ id: 'a', name: 'Awa Traoré', classroom: '2de B' }];
  readonly rows = [
    {
      id: 'a',
      label: '2de B',
      slots: [{ courses: [{ subject: 'Maths' }], columns: 2 }, { courses: [] }],
    },
  ];
  readonly groups = [{ label: 'Élèves', count: 30 }];
  readonly motives = [
    { value: 'ill', label: 'Maladie' },
    { value: 'other', label: 'Autre' },
  ];
  readonly moves: number[] = [];
  kept?: Fact;
  closed = false;
}

describe('school day', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  const all = (selector: string) =>
    [...fixture.nativeElement.querySelectorAll(selector)] as HTMLElement[];
  const find = (selector: string) => all(selector)[0];
  const text = (selector: string) =>
    find(selector).textContent!.replace(/\s+/g, ' ').trim();
  const press = (selector: string, key: string) => {
    const event = new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
    });
    find(selector).dispatchEvent(event);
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

  it('only answers to the letters of the statuses it offers', () => {
    const radio = 'ae-attendance-switch input';
    expect(press(radio, 'e').defaultPrevented).toBe(false);
    expect(host.status()).toBe('present');
    press(radio, 'A');
    expect(host.status()).toBe('absent');
  });

  it('keeps showing a status that is not offered', async () => {
    host.status.set('exempt');
    await fixture.whenStable();
    expect(all('ae-attendance-switch input').length).toBe(4);
    expect(text('ae-attendance-switch .is-selected')).toBe('Dispensé');
  });

  it('never corrects a late arrival under one minute', () => {
    const [less, more] = all('ae-minute-stepper button');
    less.click();
    expect(host.minutes()).toBe(1);
    more.click();
    expect(host.minutes()).toBe(2);
  });

  it('never says that kept data was received', async () => {
    expect(text('ae-sync-status')).toBe('Reçu à 10 h 14');
    host.sync.set('kept');
    await fixture.whenStable();
    expect(text('ae-sync-status')).toBe(
      'Gardé sur ce téléphone, pas encore reçu',
    );
  });

  it('says that old data is old', async () => {
    expect(text('ae-freshness')).toBe('Mis à jour à 10 h 21');
    host.stale.set(true);
    await fixture.whenStable();
    expect(text('ae-freshness')).toContain('ne répond plus');
  });

  it('has no line left once a task is done', async () => {
    expect(all('ae-task-tile li').length).toBe(1);
    host.count.set(0);
    await fixture.whenStable();
    expect(all('ae-task-tile li').length).toBe(0);
    expect(text('ae-task-tile')).toContain('Tout est fait');
  });

  it('counts the people who receive a message', async () => {
    const title = () => text('ae-recipients-summary p');
    expect(title()).toBe('2 responsables recevront ce message');
    host.people.set(people(1));
    await fixture.whenStable();
    expect(title()).toBe('1 responsable recevra ce message');
  });

  it('folds a long list of people, never for a single one', async () => {
    host.people.set(people(6));
    await fixture.whenStable();
    expect(all('ae-recipients-summary details').length).toBe(0);
    host.people.set(people(7));
    await fixture.whenStable();
    expect(text('ae-recipients-summary summary')).toBe('Voir les 2 autres');
    expect(all('ae-recipients-summary li').length).toBe(7);
  });

  it('hands over the version that is kept', () => {
    all('ae-conflicting-facts button')[1].click();
    expect(host.kept).toBe(host.facts[1]);
  });

  it('writes the new value of a file, then the former one', () => {
    expect(text('ae-change-log')).toBe(
      'Fin corrigée : 11 h 55 au lieu de 11 h Karim, hier',
    );
  });

  it('writes when, where and what changed in a lesson', () => {
    const lesson = text('ae-lesson-row');
    expect(lesson).toContain('10 h 05');
    expect(lesson).toContain('A112 Prochain cours Salle changée');
    expect(lesson).toContain('Au lieu de B201');
  });

  it('says when nothing changes', () => {
    expect(text('ae-change-list')).toBe('Aucun changement à venir');
  });

  it('can leave out the choice of all the children', () => {
    expect(all('ae-child-picker button').length).toBe(1);
    expect(text('ae-child-picker .ae-caption')).toBe('2de B');
  });

  it('goes back to today only from another day', async () => {
    const [before, after] = all('ae-day-nav button');
    before.click();
    after.click();
    expect(host.moves).toEqual([-1, 1]);
    expect(all('ae-day-nav button').length).toBe(2);
    host.today.set(false);
    await fixture.whenStable();
    expect(all('ae-day-nav button').length).toBe(3);
  });

  it('writes that an hour is free', () => {
    const [course, free] = all('ae-overview-table td');
    expect(course.getAttribute('colspan')).toBe('2');
    expect(free.textContent?.trim()).toBe('Libre');
  });

  it('waits for the end of the quiet hours, unless it is urgent', async () => {
    expect(text('ae-notify-block')).toContain('partiront demain à 7 h');
    find('ae-notify-block input').click();
    await fixture.whenStable();
    expect(host.urgent()).toBe(true);
    expect(text('ae-notify-block')).toContain('partent tout de suite');
  });

  it('waits for an answer, then keeps it from step to step', async () => {
    const send = () => find('ae-step-form [type="submit"]').click();
    send();
    expect(host.step()).toBe(1);
    find('ae-choice-list input').click();
    await fixture.whenStable();
    send();
    await fixture.whenStable();
    expect(text('ae-step-form')).toContain('Étape 2 sur 3');
    expect(document.activeElement).toBe(find('ae-step-form h1'));
    find('ae-step-form button').click();
    await fixture.whenStable();
    expect(host.step()).toBe(1);
    expect(host.motive()).toBe('ill');
    find('ae-step-form button').click();
    expect(host.closed).toBe(true);
  });

  it('puts week A on the left of week B', () => {
    const course = (week: 'A' | 'B'): TimetableCourse => ({
      day: 0,
      from: 8,
      to: 9,
      subject: week,
      week,
    });
    const placed = placeCourses([course('B'), course('A')]);
    expect(placed.map((item) => [item.course.week, item.lane])).toEqual([
      ['A', 0],
      ['B', 1],
    ]);
  });
});
