import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  AeAnswerGrid,
  AePictureRegion,
  AeShortcutBar,
  AeShortcutZone,
} from '../public-api';

const PICTURE =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200"/>',
  );

@Component({
  imports: [AeAnswerGrid, AePictureRegion, AeShortcutBar, AeShortcutZone],
  template: `
    <section [aeShortcutZone]="active()" (shortcut)="read($event)">
      <ae-answer-grid
        #grid
        keys
        label="Spécialités"
        [answers]="answers"
        [doubtful]="['r3']"
        [(value)]="value"
      />
      <input class="name" />
      <button type="button">Précédente</button>
    </section>
    <ae-shortcut-bar
      [shortcuts]="[
        { keys: ['1', '0'], range: true, label: 'Cocher ou vider' },
      ]"
      [(active)]="active"
    />
    <ae-picture-region
      alt="Feuille de Léa"
      [src]="src()"
      [region]="{ x: 0.5, y: 0.25, width: 0.25, height: 0.5 }"
      [marks]="[
        { x: 0.55, y: 0.5, width: 0.05, height: 0.1, label: 'Douteuse' },
      ]"
    />
  `,
})
class Host {
  readonly answers = Array.from({ length: 11 }, (_, index) => ({
    value: `r${index + 1}`,
    label: `Réponse ${index + 1}`,
  }));
  readonly value = signal(['r2']);
  readonly active = signal(true);
  readonly src = signal(PICTURE);
  readonly received: string[] = [];

  read(event: KeyboardEvent) {
    this.received.push(event.key);
  }
}

describe('Parts to review an answer', () => {
  let fixture: ComponentFixture<Host>;
  const all = <T extends HTMLElement>(selector: string) => [
    ...(fixture.nativeElement as HTMLElement).querySelectorAll<T>(selector),
  ];
  const boxes = () => all<HTMLInputElement>('ae-answer-grid input');
  const grid = () =>
    fixture.debugElement.query(({ name }) => name === 'ae-answer-grid')
      .componentInstance as AeAnswerGrid;
  const press = (selector: string, init: KeyboardEventInit) =>
    all(selector)[0].dispatchEvent(
      new KeyboardEvent('keydown', { bubbles: true, ...init }),
    );

  /** The listener comes before the change, and after the one of the component */
  const show = async (src: string, outcome: 'load' | 'error') => {
    const settled = new Promise((resolve) =>
      all('ae-picture-region img')[0].addEventListener(outcome, resolve, {
        once: true,
      }),
    );
    fixture.componentInstance.src.set(src);
    fixture.detectChanges();
    await settled;
    fixture.detectChanges();
  };

  beforeEach(() => {
    fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
  });

  it('keep the order of the sheet, whatever is ticked first', () => {
    boxes()[10].click();
    boxes()[0].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toEqual(['r1', 'r2', 'r11']);
    boxes()[1].click();
    expect(fixture.componentInstance.value()).toEqual(['r1', 'r11']);
  });

  it('say a doubt in the name of its box only', () => {
    const labels = all('ae-answer-grid label').map((one) => one.textContent);
    expect(labels[2]).toContain('Douteuse');
    expect(labels.filter((text) => text?.includes('Douteuse')).length).toBe(1);
  });

  it('give 0 to the tenth answer, and no key after it', () => {
    const keys = boxes().map((box) => box.getAttribute('aria-keyshortcuts'));
    expect(keys.slice(8)).toEqual(['9', '0', null]);
    expect(grid().press(new KeyboardEvent('keydown', { key: '0' }))).toBeTrue();
    expect(fixture.componentInstance.value()).toEqual(['r2', 'r10']);
  });

  it('read the digits of a French keyboard without Shift', () => {
    grid().press(new KeyboardEvent('keydown', { key: '&', code: 'Digit1' }));
    expect(fixture.componentInstance.value()).toEqual(['r1', 'r2']);
  });

  it('change nothing when a key is not the one of an answer', () => {
    expect(
      grid().press(new KeyboardEvent('keydown', { key: 'n' })),
    ).toBeFalse();
    expect(fixture.componentInstance.value()).toEqual(['r2']);
  });

  it('hear the keys inside the zone, except those of a field, a button or the browser', () => {
    press('section', { key: 'Enter' });
    press('ae-answer-grid input', { key: '1' });
    press('button', { key: 'n' });
    press('.name', { key: '1' });
    press('button', { key: 'Enter' });
    press('section', { key: '1', ctrlKey: true });
    press('section', { key: 'Enter', repeat: true });
    expect(fixture.componentInstance.received).toEqual(['Enter', '1', 'n']);
  });

  it('stop the keys, and their list, with the box', () => {
    expect(all('ae-shortcut-bar li')[0].textContent).toMatch(/1\s*à\s*0/);
    all<HTMLInputElement>('ae-shortcut-bar input')[0].click();
    fixture.detectChanges();
    press('section', { key: '1' });
    expect(fixture.componentInstance.received).toEqual([]);
    expect(all('ae-shortcut-bar li').length).toBe(0);
  });

  it('frame a part of a picture, with its marks in place', async () => {
    await show(`${PICTURE}#again`, 'load');
    const [picture] = all('ae-picture-region img');
    const { width, left, top } = picture.style;
    expect([width, left, top]).toEqual(['400%', '-200%', '-50%']);
    const [frame] = all('.ae-region__frame');
    expect(parseFloat(frame.style.aspectRatio)).toBe(1);
    const mark = all('.ae-region__mark')[0].style;
    expect(
      [mark.left, mark.top, mark.width, mark.height].map((text) =>
        Math.round(parseFloat(text)),
      ),
    ).toEqual([20, 50, 20, 20]);
  });

  it('say that a picture is missing, and try the next one', async () => {
    await show('data:image/png;base64,', 'error');
    expect(all('ae-picture-region')[0].textContent).toContain(
      'ne s’affiche pas',
    );
    fixture.componentInstance.src.set(PICTURE);
    fixture.detectChanges();
    expect(all('ae-picture-region img').length).toBe(1);
  });
});
