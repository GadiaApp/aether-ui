import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  AeSettingRow,
  formatHour,
  formatNumber,
  plural,
  subjectClass,
} from '@gadia/aether-ui';
import {
  AeAttendanceChip,
  AeRollCall,
  AeRollCallRow,
  AeStudentCard,
  AttendanceStatus,
} from '@gadia/aether-ui/attendance';
import {
  AeAssessmentRow,
  AeCrcnMeter,
  AeCycleReview,
  AeGrade,
  AeHomeworkRow,
  AeInternshipCard,
  AeMasteryPicker,
  AeMasteryPip,
  AeMealCard,
  AeMessageBubble,
  AeMessageRow,
  AePoll,
  AeSubjectSummary,
  MasteryLevel,
} from '@gadia/aether-ui/school';
import {
  AeCourse,
  AeTimetable,
  AeTimetableDay,
  TimetableCourse,
} from '@gadia/aether-ui/timetable';

@Component({
  imports: [
    AeAssessmentRow,
    AeAttendanceChip,
    AeCourse,
    AeCrcnMeter,
    AeCycleReview,
    AeGrade,
    AeHomeworkRow,
    AeInternshipCard,
    AeMasteryPicker,
    AeMasteryPip,
    AeMealCard,
    AeMessageBubble,
    AeMessageRow,
    AePoll,
    AeRollCall,
    AeRollCallRow,
    AeSettingRow,
    AeStudentCard,
    AeSubjectSummary,
    AeTimetable,
    AeTimetableDay,
  ],
  template: `
    <ae-grade id="g1" [value]="14.5" />
    <ae-grade id="g2" [value]="null" />
    <ae-grade id="g3" [value]="3" [scale]="5" />
    <ae-grade id="g4" status="missing" />
    <ae-mastery-pip [level]="3" />
    <ae-mastery-picker [(value)]="level" />
    <ae-crcn-meter [level]="2" />
    <ae-cycle-review id="read" [levels]="levels()" />
    <ae-cycle-review id="edit" editable [(levels)]="levels" />
    <ae-assessment-row
      heading="Contrôle"
      subjectCode="MATH"
      date="12 mars"
      [coefficient]="2"
      [grade]="12"
      [classAverage]="11.4"
      [delta]="-0.6"
      [skills]="[{ label: 'Calculer', level: 2 }]"
    />
    <ae-subject-summary
      subject="Français"
      [average]="13.2"
      trend="up"
      [rank]="1"
      [cohort]="28"
      [distribution]="[1, 0, 2, 1]"
    />

    <ae-attendance-chip kind="late" duration="8 min" reason="Transport" />
    <ae-roll-call label="Appel de 4e B">
      <ae-roll-call-row student="Ada" [(status)]="ada" [(minutes)]="minutes" />
      <ae-roll-call-row student="Bob" showReason [(status)]="bob" />
    </ae-roll-call>
    <ae-student-card name="Léa" classroom="4e B" [age]="13" />

    <button
      aeCourse
      subject="Maths"
      code="MATH"
      room="204"
      start="8 h"
      end="9 h"
      variant="cancelled"
      size="compact"
    ></button>
    <ae-timetable
      label="Semaine 12"
      [days]="days"
      [courses]="courses"
      [startHour]="8"
      [endHour]="12"
      [now]="10.5"
      [today]="1"
      (chosen)="chosen = $event"
    />
    <ae-timetable-day
      [courses]="courses"
      [breaks]="[{ from: 10, to: 10.25, label: 'Récréation' }]"
    />

    <ae-homework-row
      subject="Anglais"
      text="Lire"
      due="demain"
      dueSoon
      [attachments]="2"
      [(done)]="done"
    />
    <button
      aeMessageRow
      from="Mme Petit"
      subject="Sortie"
      excerpt="Bonjour"
      date="8 h"
      unread
    ></button>
    <ae-message-bubble author="Mme Petit" time="8 h 12"
      >Bonjour</ae-message-bubble
    >
    <ae-poll
      question="Quel jour ?"
      [options]="[
        { label: 'Lundi', votes: 1 },
        { label: 'Mardi', votes: 3 },
      ]"
      [(chosen)]="vote"
    />
    <ae-meal-card
      date="Lundi"
      [courses]="[{ label: 'Entrée', items: ['Salade', 'Soupe'] }]"
    />
    <ae-internship-card company="Garage" status="signed" [step]="3" />
    <ae-setting-row label="Notifications" description="Par courriel"
      ><input id="setting"
    /></ae-setting-row>
  `,
})
class Host {
  readonly level = signal<MasteryLevel | null>(null);
  readonly levels = signal<(MasteryLevel | null)[]>([3, null]);
  readonly ada = signal<AttendanceStatus>('present');
  readonly bob = signal<AttendanceStatus>('present');
  readonly minutes = signal<number | null>(null);
  readonly done = signal(false);
  readonly vote = signal<number | null>(null);
  readonly days = [
    { label: 'Lundi', date: '17' },
    { label: 'Mardi', date: '18' },
  ];
  readonly courses: TimetableCourse[] = [
    { day: 0, from: 8, to: 10, subject: 'Maths', code: 'MATH' },
    { day: 0, from: 9, to: 10, subject: 'Latin', code: 'LAT' },
    { day: 0, from: 10, to: 11.5, subject: 'EPS', code: 'EPS' },
  ];
  chosen?: TimetableCourse;
}

describe('patterns', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  const find = <T extends HTMLElement>(selector: string) =>
    fixture.nativeElement.querySelector(selector) as T;
  const all = <T extends HTMLElement>(selector: string) =>
    [...fixture.nativeElement.querySelectorAll(selector)] as T[];
  const text = (selector: string) =>
    find(selector)
      .textContent?.replace(/\s+/g, ' ')
      .replace(/ \//g, '/')
      .trim();
  const press = (target: Element, key: string, code = '') => {
    const event = new KeyboardEvent('keydown', {
      key,
      code,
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

  it('writes numbers and hours the French way', () => {
    expect(formatNumber(14.5)).toBe('14,5');
    expect(formatHour(8)).toBe('8\u00a0h');
    expect(formatHour(8.5)).toBe('8\u00a0h\u00a030');
    expect(formatHour(9 + 59.9 / 60)).toBe('10\u00a0h');
    expect(plural(1, 'résultat')).toBe('1\u00a0résultat');
    expect(plural(2, 'résultat')).toBe('2\u00a0résultats');
  });

  it('gives a subject the same colour everywhere', () => {
    expect(subjectClass('MATH')).toBe(subjectClass('MATH'));
    expect(subjectClass('A')).toBe('subject-10');
    expect(subjectClass('')).toBe('subject-1');
  });

  it('uses the colour planned for each common subject', () => {
    const planned: [number, ...string[]][] = [
      [1, 'MATH', 'Maths', 'Mathématiques'],
      [2, 'FR', 'FRAN', 'Français'],
      [3, 'SVT'],
      [4, 'HIST', 'HG', 'Histoire', 'Histoire-géographie'],
      [5, 'ANG', 'Anglais', 'Anglais LV1'],
      [6, 'PHYS', 'PC', 'Physique-chimie'],
      [7, 'ESP', 'Espagnol LV2'],
      [8, 'EPS'],
      [9, 'TECH', 'Technologie'],
      [10, 'ARTS', 'Arts plastiques'],
      [11, 'MUS', 'Éducation musicale'],
      [12, 'ALL', 'Allemand'],
      [13, 'EMC'],
      [14, 'VDC', 'Vie de classe'],
    ];
    for (const [color, ...names] of planned)
      for (const name of names)
        expect(subjectClass(name)).withContext(name).toBe(`subject-${color}`);
  });

  it('lets the school choose the colour of a subject', () => {
    expect(subjectClass('MATH', 12)).toBe('subject-12');
    expect(subjectClass('MATH', 15)).toBe('subject-1');
    expect(subjectClass('MATH', 0)).toBe('subject-14');
  });

  it('gives different colours to two names with the same letters', () => {
    expect(subjectClass('NSI')).not.toBe(subjectClass('SIN'));
  });

  it('writes a grade, or why there is none', () => {
    expect(text('#g1')).toBe('14,5/20');
    expect(find('#g1').classList).toContain('ae-grade--good');
    expect(text('#g2')).toBe('Non noté');
    expect(text('#g3')).toBe('3/5');
    expect(find('#g3').classList).toContain('ae-grade--good');
    expect(text('#g4')).toBe('Abs.');
  });

  it('names a level of mastery', () => {
    expect(find('ae-mastery-pip').getAttribute('aria-label')).toBe(
      'Maîtrise satisfaisante',
    );
    expect(find('ae-crcn-meter [role="img"]').getAttribute('aria-label')).toBe(
      'Compétences numériques, niveau 2 sur 5',
    );
  });

  it('positions a pupil with one key', () => {
    const picker = find('ae-mastery-picker');
    expect(press(picker, '3').defaultPrevented).toBeTrue();
    expect(host.level()).toBe(3);
    press(picker, '0');
    expect(host.level()).toBeNull();
    picker.querySelectorAll('input')[1].click();
    expect(host.level()).toBe(2);
    press(picker, '7');
    expect(host.level()).toBe(2);
  });

  it('knows the digits of a French keyboard', async () => {
    const picker = find('ae-mastery-picker');
    press(picker, '"', 'Digit3');
    expect(host.level()).toBe(3);
    press(picker, 'à', 'Digit0');
    expect(host.level()).toBeNull();
    const row = find('ae-roll-call-row');
    row.querySelector('input')?.focus();
    press(document.activeElement!, 'r');
    await fixture.whenStable();
    press(document.activeElement!, '_', 'Digit8');
    await fixture.whenStable();
    expect(host.minutes()).toBe(8);
    expect(document.activeElement).toBe(
      row.querySelector('input[type="number"]'),
    );
  });

  it('hides the reasons, unless they are asked for', async () => {
    host.ada.set('absent');
    host.bob.set('absent');
    await fixture.whenStable();
    const [ada, bob] = all('ae-roll-call-row');
    expect(ada.querySelector('select')).toBeNull();
    expect(bob.querySelector('select')).not.toBeNull();
  });

  it('does not show a reason that nobody chose', async () => {
    host.bob.set('absent');
    await fixture.whenStable();
    const select = find<HTMLSelectElement>('ae-roll-call-row select');
    expect(select.value).toBe('');
    expect(select.selectedOptions[0].textContent?.trim()).toBe(
      'Choisir un motif',
    );
  });

  it('reviews the eight parts of the common base', async () => {
    expect(all('#read .ae-socle__row').length).toBe(8);
    const pickers = all('#edit ae-mastery-picker');
    expect(pickers[1].getAttribute('aria-label')).toContain('langue étrangère');
    press(pickers[1], '4');
    await fixture.whenStable();
    expect(host.levels()[1]).toBe(4);
    expect(host.levels()[0]).toBe(3);
  });

  it('gathers a grade and its skills', () => {
    const row = find('ae-assessment-row');
    expect(row.classList).toContain('ae-assess--dual');
    expect(row.textContent).toContain('11,4');
    expect(row.textContent).toContain('−0,6');
    expect(row.textContent).toContain('Calculer');
  });

  it('sums up a subject', () => {
    const summary = text('ae-subject-summary');
    expect(summary).toContain('13,2/20');
    expect(summary).toContain('1er sur 28');
    expect(summary).toContain('En progression');
    expect(all('ae-subject-summary .ae-distribution__part').length).toBe(3);
  });

  it('says how late, and why', () => {
    expect(text('ae-attendance-chip')).toBe('Retard 8 min Transport');
  });

  it('calls the roll with the keyboard', async () => {
    const [ada, bob] = all('ae-roll-call-row');
    ada.querySelector('input')?.focus();
    press(document.activeElement!, 'r');
    await fixture.whenStable();
    expect(host.ada()).toBe('late');
    const minutes = ada.querySelector<HTMLInputElement>(
      'input[type="number"]',
    )!;
    press(document.activeElement!, '8');
    expect(document.activeElement).toBe(minutes);
    minutes.value = '8';
    minutes.dispatchEvent(new Event('input'));
    expect(host.minutes()).toBe(8);
    press(minutes, 'ArrowDown');
    expect(bob.contains(document.activeElement)).toBeTrue();
    press(document.activeElement!, 'a');
    await fixture.whenStable();
    expect(host.bob()).toBe('absent');
    expect(bob.querySelector('select')).not.toBeNull();
    press(document.activeElement!, 'p');
    expect(host.bob()).toBe('present');
    press(document.activeElement!, 'ArrowUp');
    expect(ada.contains(document.activeElement)).toBeTrue();
  });

  it('leaves the shortcuts of the browser alone', () => {
    const radio = find<HTMLInputElement>('ae-roll-call-row input');
    radio.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'r', metaKey: true, bubbles: true }),
    );
    expect(host.ada()).toBe('present');
  });

  it('writes what the colour of a course says', () => {
    const course = find('button[aeCourse]');
    expect(course.classList).toContain(subjectClass('MATH'));
    expect(text('button[aeCourse]')).toContain('Annulé');
  });

  it('puts two courses of the same hour side by side', () => {
    const [maths, latin, sport] = all('ae-timetable .ae-timetable__slot');
    expect(maths.style.width).toBe('50%');
    expect(maths.style.left).toBe('0%');
    expect(latin.style.left).toBe('50%');
    expect(sport.style.width).toBe('100%');
    expect(maths.offsetHeight).toBeGreaterThan(latin.offsetHeight);
  });

  it('reads the day and the hours of a course, and opens it', () => {
    const [monday, tuesday] = all('ae-timetable .ae-timetable__col');
    expect(monday.getAttribute('aria-label')).toBe('Lundi 17');
    expect(monday.querySelector('.ae-now')).toBeNull();
    expect(tuesday.querySelector('.ae-now')?.textContent?.trim()).toBe(
      '10\u00a0h\u00a030',
    );
    const latin = monday.querySelectorAll('button')[1];
    expect(latin.textContent).toContain('9\u00a0h');
    latin.click();
    expect(host.chosen).toBe(host.courses[1]);
  });

  it('lists a day in order, with its breaks', () => {
    const lines = all('ae-timetable-day li').map((line) => line.textContent);
    expect(lines.length).toBe(4);
    expect(lines[2]).toContain('Récréation');
    expect(lines[3]).toContain('EPS');
  });

  it('finishes a homework', () => {
    const box = find<HTMLInputElement>('ae-homework-row input');
    expect(box.getAttribute('aria-label')).toBe('Fait\u202f: Anglais, Lire');
    expect(find('ae-homework-row').textContent).toContain(
      '2\u00a0pièces jointes',
    );
    box.click();
    expect(host.done()).toBeTrue();
  });

  it('says that a message has not been read', () => {
    expect(text('button[aeMessageRow]')).toContain('Non lu');
  });

  it('shows the results of a poll once answered', async () => {
    expect(find('ae-poll').textContent).not.toContain('75');
    expect(text('ae-poll .ae-poll__total')).toBe('4 réponses');
    all('ae-poll input')[1].click();
    await fixture.whenStable();
    expect(host.vote()).toBe(1);
    expect(find('ae-poll').textContent).toContain('75\u202f%');
  });

  it('describes a meal, an internship and a setting', () => {
    expect(text('ae-meal-card')).toContain('Salade, Soupe');
    expect(
      find('ae-internship-card [role="img"]').getAttribute('aria-label'),
    ).toBe('Étape 3 sur 4\u202f: Convention signée');
    expect(text('ae-setting-row')).toContain('Par courriel');
    expect(find('#setting')).not.toBeNull();
    expect(text('ae-student-card')).toContain('13 ans');
    expect(text('ae-message-bubble')).toContain('8 h 12');
  });
});
