import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AeWeekOutline, OutlineDay } from './public-api';

@Component({
  imports: [AeWeekOutline],
  template: `<ae-week-outline [days]="days()" [(chosen)]="chosen" />`,
})
class Host {
  readonly chosen = signal(0);
  readonly days = signal<OutlineDay[]>([
    {
      label: 'Lundi',
      summary: '1 cours',
      blocks: [{ from: 9, to: 10, text: '9 h à 10 h' }],
    },
    {
      label: 'Mardi',
      summary: '2 cours',
      blocks: [
        { from: 8, to: 9, text: '8 h à 9 h' },
        { from: 9, to: 9.25, text: 'Récréation', rest: true },
        { from: 9.25, to: 11, text: '9 h 15 à 11 h' },
      ],
      problem: true,
    },
  ]);
}

describe('AeWeekOutline', () => {
  let fixture: ComponentFixture<Host>;
  let buttons: HTMLButtonElement[];

  beforeEach(() => {
    fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    buttons = [...fixture.nativeElement.querySelectorAll('button')];
  });

  it('chooses the day that is pressed', () => {
    buttons[1].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.chosen()).toBe(1);
    expect(buttons.map((one) => one.ariaPressed)).toEqual(['false', 'true']);
  });

  it('puts the same hour at the same height on every day', () => {
    const tops = buttons.map(
      (one) => one.querySelector<HTMLElement>('.ae-outline__block')!.style.top,
    );
    expect(tops).toEqual(['48px', '0px']);
  });

  it('says what the drawing shows, and what is wrong', () => {
    const texts = buttons.map(
      (one) => one.querySelector('.ae-sr')!.textContent,
    );
    expect(texts).toEqual(['1 cours', '2 cours, à corriger']);
  });

  it('stays readable without any hour', () => {
    const day = { label: 'Lundi', summary: 'Aucun cours', blocks: [] };
    fixture.componentInstance.days.set([day]);
    fixture.detectChanges();
    const blocks = fixture.nativeElement.querySelector('.ae-outline__blocks');
    expect(blocks.style.height).toBe('0px');
  });
});
