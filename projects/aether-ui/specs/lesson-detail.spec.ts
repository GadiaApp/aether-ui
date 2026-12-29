import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  AeLessonRow,
  AeScheduleWeek,
  ScheduleLesson,
  AeDetailActions,
  AeDetailBody,
  AeDetailLayout,
  AeFactList,
  ItemPreview,
  placeBeside,
} from '@gadia/aether-ui/timetable';

import timetable from '../styles/timetable.css' with { loader: 'text' };

const lesson = (id: string, day: number, from: number): ScheduleLesson => ({
  id,
  day,
  from,
  to: from + 1,
  subject: `Cours ${id}`,
  room: 'B204',
});

@Component({
  imports: [
    AeDetailActions,
    AeDetailBody,
    AeDetailLayout,
    AeFactList,
    AeLessonRow,
    AeScheduleWeek,
  ],
  template: `
    <div [style.width.px]="width()">
      <ae-detail-layout
        [open]="chosen() !== null"
        [heading]="'Cours ' + chosen()"
        [step]="step()"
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
  readonly width = signal(1000);
  readonly pressable = signal(true);
  readonly hasActions = signal(true);
  readonly chosen = signal<string | null>(null);
  readonly step = signal<string | undefined>(undefined);
  readonly isRowOpen = signal(false);
  readonly preview = ({ id, room }: ScheduleLesson): ItemPreview => ({
    title: `Aperçu ${id}`,
    lines: [{ icon: 'map-pin', text: room! }],
  });
}

const wait = (milliseconds: number) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

describe('lesson that opens', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  const style = document.createElement('style');
  style.textContent = timetable;
  const page = () => fixture.nativeElement as HTMLElement;
  const items = () => [
    ...page().querySelectorAll<HTMLElement>('[data-preview]'),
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

  it('opens beside, changes without closing, and closes when pressed again', async () => {
    items()[0].click();
    await settle();
    const panel = page().querySelector('.ae-panel--docked')!;
    expect(panel.textContent).toContain('Cours a');
    expect(panel.textContent).toContain('B206, au lieu de B204');
    expect(items().map((one) => one.ariaExpanded)).toEqual([
      'true',
      'false',
      'false',
    ]);
    items()[2].click();
    await settle();
    expect(page().querySelector('.ae-panel--docked')).toBe(panel);
    expect(panel.textContent).toContain('Cours c');
    items()[2].click();
    await settle();
    expect(host.chosen()).toBeNull();
    expect(page().querySelector('.ae-panel--docked')).toBeNull();
  });

  it('comes from the bottom when there is no room', async () => {
    host.width.set(400);
    await settle(80);
    items()[0].click();
    await settle();
    const sheet = page().querySelector('dialog')!;
    expect(sheet.matches(':modal')).toBeTrue();
    sheet.querySelector<HTMLElement>('button[aria-label="Fermer"]')!.click();
    await settle();
    expect(host.chosen()).toBeNull();
  });

  it('lets a box be ticked in what comes from the bottom, and closes from outside', async () => {
    host.width.set(400);
    items()[0].click();
    await settle();
    const box = page().querySelector<HTMLInputElement>('dialog #agree')!;
    box.click();
    expect(box.checked).toBeTrue();
    expect(host.chosen()).toBe('a');
    page().querySelector('dialog')!.click();
    await settle();
    expect(host.chosen()).toBeNull();
  });

  it('has no zone for the actions when there is none', async () => {
    items()[0].click();
    await settle();
    expect(page().querySelector('.ae-detail__foot')).not.toBeNull();
    host.hasActions.set(false);
    await settle();
    expect(page().querySelector('.ae-detail__foot')).toBeNull();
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
    expect(document.activeElement?.textContent).toContain('Cours b');
    press('Escape');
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

  it('closes the preview first with Escape', async () => {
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

  it('opens a line of the day', async () => {
    const button = page().querySelector<HTMLElement>('#row button')!;
    expect(button.ariaExpanded).toBe('false');
    button.click();
    await settle();
    expect(button.ariaExpanded).toBe('true');
  });
});

describe('placeBeside', () => {
  const size = { width: 200, height: 100 };
  const screen = { width: 1000, height: 700 };
  const box = (left: number, top: number) => ({
    left,
    top,
    width: 100,
    height: 50,
  });

  it('goes to a side where it fits', () => {
    expect(placeBeside(size, box(100, 100), [], screen).left).toBe(208);
    expect(placeBeside(size, box(880, 100), [], screen).left).toBe(672);
  });

  it('stays on the screen near its bottom', () => {
    const { top } = placeBeside(size, box(100, 640), [], screen);
    expect(top + size.height).toBeLessThanOrEqual(692);
  });

  it('hides the fewest neighbours', () => {
    const { left } = placeBeside(size, box(400, 100), [box(510, 100)], screen);
    expect(left).toBe(192);
  });
});
