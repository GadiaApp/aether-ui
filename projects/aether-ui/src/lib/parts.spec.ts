import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AeButton, AeCard, AeLink, AeStrip } from '../public-api';
import {
  AeAccordion,
  AeAccordionItem,
  AeCounts,
  AeInlineQuestion,
  AeLine,
  AeLines,
  AeLineText,
  AePeriodBars,
  AePick,
  AePicks,
} from '../public-api';
import { AeCheckbox, AeChoiceCard, AeInput } from '../public-api';
import { AeEffects, AeGaps, AeMissing, AeNote, AeWarning } from '../public-api';
import { AePaper, AePersonButton, AeSkipLink } from '../public-api';
import { AeSubjectMark, AeSubjectPreview } from '../public-api';
import { Count, injectFocus, isWideScreen } from '../public-api';

@Component({
  imports: [
    AeAccordion,
    AeAccordionItem,
    AeButton,
    AeCard,
    AeCheckbox,
    AeChoiceCard,
    AeCounts,
    AeEffects,
    AeGaps,
    AeInlineQuestion,
    AeInput,
    AeLine,
    AeLines,
    AeLineText,
    AeLink,
    AeMissing,
    AeNote,
    AePaper,
    AePeriodBars,
    AePersonButton,
    AePick,
    AePicks,
    AeSkipLink,
    AeStrip,
    AeSubjectMark,
    AeSubjectPreview,
    AeWarning,
  ],
  template: `
    <a [aeSkipLink]="content">Aller au contenu</a>
    <ul aeLines aria-label="Classes">
      <li>
        <a aeLine href="#4b"><span aeLineText>4e B</span></a>
      </li>
    </ul>
    <ul aeLines layout="roomy" tone="danger">
      <li aeLine>Un fichier refusé</li>
    </ul>
    <ul aePicks aria-label="Professeurs">
      <li aePick name="Hélène Faure" (removed)="removed = true"></li>
      <li aePick name="Karim Benali" fixed></li>
    </ul>
    <ae-counts [counts]="counts" (chosen)="open($event)" />
    <ae-period-bars
      heading="Qui enseigne, et quand"
      from="2027-09-01"
      to="2028-07-05"
      [periods]="periods"
    />
    <ae-accordion arrow="start">
      <ae-accordion-item heading="Élèves" [(open)]="opened">
        Contenu
      </ae-accordion-item>
    </ae-accordion>
    <ae-inline-question
      question="Mettre hors service ?"
      tone="warning"
      action="Mettre hors service"
      keep="Garder en service"
    />
    @for (one of ['official', 'csv']; track one) {
      <ae-choice-card
        name="source"
        folded
        [value]="one"
        [heading]="one"
        [(chosen)]="source"
        ><p>Détail de {{ one }}</p></ae-choice-card
      >
    }
    <ae-warning>Sans professeur</ae-warning>
    <ae-gaps heading="À compléter" label="Ce qui manque" />
    <ae-missing heading="Sans professeur">Plus tard.</ae-missing>
    <ae-note icon="users-three">Rien n’est recopié.</ae-note>
    <ae-effects heading="Ce qui va changer" [effects]="effects" />
    <button aePersonButton name="Ada Martin"></button>
    <ae-subject-mark [color]="4" />
    <ae-subject-preview heading="Latin" [color]="15">LAT</ae-subject-preview>
    <ae-strip tone="neutral" icon="lock-simple">Année terminée</ae-strip>
    <select aeInput id="fit" filter></select>
    <select aeInput id="whole" filter="whole"></select>
    <button aeButton id="line" layout="line">Un nom</button>
    <a aeLink id="title" asTitle href="#">Zoé Garcia</a>
    <ae-checkbox tall label="Zoé" />
    <ae-card id="card" spacing="tight" tone="warning" />
    <article aePaper></article>
    <main #content id="content" tabindex="-1"></main>
  `,
})
class Host {
  readonly counts: Count[] = [
    { label: 'créations', count: 12, href: '#ajouts' },
    { label: 'erreurs', count: 0, href: '#erreurs' },
  ];
  readonly periods = [
    { name: 'Ada', detail: 'Du 1er sept.', from: '2027-09-01', to: null },
    { name: 'Bob', detail: 'En mars', from: '2028-03-01', to: '2028-03-02' },
  ];
  readonly effects = [{ icon: 'sign-out' as const, text: 'Il quitte la 4e B' }];
  readonly opened = signal(false);
  readonly source = signal<string | null>('official');
  readonly focus = injectFocus();
  readonly isWide = isWideScreen();
  removed = false;
  asked?: string;

  open({ count, event }: { count: Count; event: Event }) {
    event.preventDefault();
    this.asked = count.href;
  }
}

describe('parts of any page', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  const all = <T extends HTMLElement>(selector: string) =>
    [...fixture.nativeElement.querySelectorAll(selector)] as T[];
  const find = <T extends HTMLElement>(selector: string) => all<T>(selector)[0];
  const text = (selector: string) =>
    find(selector).textContent!.replace(/\s+/g, ' ').trim();

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    document.body.append(fixture.nativeElement);
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  afterEach(() => fixture.destroy());

  it('goes to the content without changing the address', () => {
    const address = location.href;
    find('a').click();
    expect(document.activeElement).toBe(find('main'));
    expect(location.href).toBe(address);
  });

  it('keeps a line that opens a page as one link', () => {
    expect(find('ul[aeLines] a').classList).toContain('ae-line');
    expect(text('ul[aeLines] a')).toBe('4e B');
  });

  it('names who is taken away, and never offers it for somebody fixed', () => {
    const buttons = all('ul[aePicks] button');
    expect(buttons.map((one) => one.getAttribute('aria-label'))).toEqual([
      'Retirer Hélène Faure',
    ]);
    buttons[0].click();
    expect(host.removed).toBeTrue();
  });

  it('only opens the counts that are not zero', () => {
    const links = all<HTMLAnchorElement>('ae-counts a');
    expect(links.map(({ textContent }) => textContent!.trim())).toEqual([
      '12 créations',
    ]);
    links[0].click();
    expect(host.asked).toBe('#ajouts');
    expect(text('ae-counts li:last-child')).toBe('0 erreurs');
  });

  it('writes each period, and keeps a short one visible', () => {
    expect(text('ae-period-bars')).toContain(
      'Qui enseigne, et quand Ada Du 1er sept.',
    );
    const [whole, short] = all('.ae-periodbars__track > span');
    expect(parseFloat(whole.style.width)).toBeCloseTo(100, 0);
    expect(parseFloat(short.style.width)).toBe(1.5);
    expect(whole.parentElement!.getAttribute('aria-hidden')).toBe('true');
  });

  it('says that a part is opened, with the arrow before its heading', async () => {
    const trigger = find('.ae-accordion__trigger');
    expect(trigger.firstElementChild!.className).toContain('chevron');
    trigger.click();
    await fixture.whenStable();
    expect(host.opened()).toBeTrue();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
  });

  it('does not draw a question that can be undone as a danger', () => {
    const [keep, confirm] = all('ae-inline-question button');
    expect(keep.textContent).toContain('Garder en service');
    expect(confirm.classList).toContain('ae-btn--primary');
  });

  it('opens the content of the chosen card only', async () => {
    const inputs = all<HTMLInputElement>('ae-choice-card input');
    expect(inputs.map(({ name }) => name)).toEqual(['source', 'source']);
    expect(all('ae-choice-card p').map((one) => one.offsetParent !== null))
      .withContext('first')
      .toEqual([true, false]);
    inputs[1].click();
    await fixture.whenStable();
    expect(host.source()).toBe('csv');
    expect(inputs.map(({ checked }) => checked)).toEqual([false, true]);
    expect(
      all('ae-choice-card p').map((one) => one.offsetParent !== null),
    ).toEqual([false, true]);
  });

  it('puts an icon beside every alert, never the colour alone', () => {
    for (const one of ['ae-warning', 'ae-missing', 'ae-note', 'ae-effects li'])
      expect(find(`${one} ae-icon`))
        .withContext(one)
        .toBeDefined();
    expect(find('ae-gaps').getAttribute('aria-label')).toBe('Ce qui manque');
  });

  it('reads whose menu it is', () => {
    const read = all('button[aePersonButton] > span').map((one) =>
      one.textContent!.trim(),
    );
    expect(read).toEqual(['Menu de', 'Ada Martin']);
  });

  it('hides the colour of a subject, and reads its name', () => {
    expect(find('ae-subject-mark').getAttribute('aria-hidden')).toBe('true');
    expect(find('ae-subject-mark').classList).toContain('subject-4');
    expect(find('ae-subject-preview').classList).toContain('subject-1');
    expect(text('ae-subject-preview')).toBe('Latin LAT');
  });

  it('dresses the options of the other components', () => {
    const expected: [string, string][] = [
      ['#fit', 'ae-input--filter'],
      ['#whole', 'ae-input--filter-whole'],
      ['#line', 'ae-btn--line'],
      ['#title', 'ae-link--title'],
      ['ae-checkbox', 'ae-check--tall'],
      ['#card', 'ae-card--tight'],
      ['#card', 'ae-card--warning'],
      ['ae-strip', 'ae-strip--neutral'],
      ['article', 'ae-paper'],
    ];
    for (const [selector, name] of expected)
      expect(find(selector).classList).withContext(selector).toContain(name);
  });

  it('moves the focus once the page has changed', async () => {
    host.focus('ae-note');
    fixture.changeDetectorRef.markForCheck();
    await fixture.whenStable();
    expect(document.activeElement).toBe(find('ae-note'));
  });

  it('follows the width of the window', () => {
    expect(host.isWide()).toBe(matchMedia('(min-width: 48rem)').matches);
  });
});
