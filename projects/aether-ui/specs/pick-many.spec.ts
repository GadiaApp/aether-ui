import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  AeLessonRow,
  AePickMany,
  AeScheduleWeek,
} from '@gadia/aether-ui/timetable';

@Component({
  imports: [AeLessonRow, AePickMany, AeScheduleWeek],
  template: `
    <ae-pick-many
      label="Professeurs"
      searchLabel="Chercher un professeur"
      [items]="items"
      [(chosen)]="chosen"
    />
    <ae-lesson-row
      subject="Physique"
      note="Apporter la blouse"
      change="added"
      [from]="8"
      [to]="9"
    />
    <ae-schedule-week
      label="Semaine"
      [days]="[{ label: 'Lundi', date: '8' }]"
      [slots]="[{ from: 8, to: 9 }]"
      [lessons]="[
        {
          id: 'a',
          day: 0,
          from: 8,
          to: 9,
          subject: 'Physique',
          note: 'Apporter la blouse',
        },
      ]"
    />
  `,
})
class Host {
  readonly items = [
    { id: '1', name: 'Hélène Faure', hint: 'Français' },
    { id: '2', name: 'Marc Lemoine', hint: 'Histoire' },
    { id: '3', name: 'Enzo Rey' },
  ];
  readonly chosen = signal<string[]>(['3']);
}

describe('several items among many', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  const picker = () =>
    (fixture.nativeElement as HTMLElement).querySelector('ae-pick-many')!;
  const names = () =>
    [...picker().querySelectorAll('li')].map((one) => one.textContent!.trim());

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  it('are found without accents, and stay chosen during a search', async () => {
    const search = picker().querySelector('input')!;
    search.value = 'helene';
    search.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(names().length).toBe(1);
    picker().querySelector<HTMLInputElement>('li input')!.click();
    expect(host.chosen()).toEqual(['3', '1']);
  });

  it('are all chosen, then left, in one gesture', async () => {
    const all = () =>
      picker().querySelector<HTMLInputElement>('input[type="checkbox"]')!;
    all().click();
    await fixture.whenStable();
    expect(host.chosen().length).toBe(3);
    all().click();
    expect(host.chosen()).toEqual([]);
  });

  it('say so when nothing has this name', async () => {
    const search = picker().querySelector('input')!;
    search.value = 'zzz';
    search.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(names()).toEqual(['Rien de ce nom.']);
  });

  it('a lesson shows its word, and says that it was added', () => {
    const page = fixture.nativeElement as HTMLElement;
    for (const place of ['ae-lesson-row', 'ae-schedule-week'])
      expect(page.querySelector(place)!.textContent).toContain(
        'Mot : Apporter la blouse',
      );
    expect(page.querySelector('ae-lesson-row')!.textContent).toContain(
      'Ajouté',
    );
  });
});
