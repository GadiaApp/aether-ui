import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes } from './routes';

/**
 * What no accessibility check sees: parts without a size, texts cut in their height
 */
describe('layout', () => {
  beforeEach(() => {
    document.documentElement.dataset['motion'] = 'none';
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });

  afterEach(() => delete document.documentElement.dataset['motion']);

  const open = async (path: string) => {
    const harness = await RouterTestingHarness.create(`/${path}`);
    await harness.fixture.whenStable();
    await document.fonts.ready;
    return harness.routeNativeElement!;
  };
  const find = (page: HTMLElement, selector: string) => {
    const found = [...page.querySelectorAll<HTMLElement>(selector)];
    expect(found.length).withContext(selector).toBeGreaterThan(0);
    return found;
  };

  it('shows the knob of a switch', async () => {
    const [knob] = find(await open('formulaires'), '.ae-switch__knob');
    expect(knob.offsetWidth).toBe(20);
    expect(knob.offsetHeight).toBe(20);
  });

  it('prints the lessons in black, on the colour of their subject', async () => {
    const lessons = find(await open('journee'), 'ae-print-sheet .ae-course');
    const styles = lessons.map((lesson) => getComputedStyle(lesson));
    for (const { color, printColorAdjust } of styles)
      expect([color, printColorAdjust]).toEqual(['rgb(0, 0, 0)', 'exact']);
    const colors = new Set(styles.map((style) => style.backgroundColor));
    expect(colors.size).toBeGreaterThan(1);
  });

  it('keeps the days of a week on the smallest phone', async () => {
    const [days] = find(await open('journee'), 'ae-day-nav');
    days.style.width = '288px';
    const { right } = days.getBoundingClientRect();
    for (const button of days.querySelectorAll('button'))
      expect(button.getBoundingClientRect().right).toBeLessThanOrEqual(right);
  });

  it('keeps every importance on the smallest phone', async () => {
    for (const scale of find(
      await open('construction'),
      'ae-importance-scale',
    )) {
      scale.style.width = '288px';
      const { right } = scale.getBoundingClientRect();
      for (const level of scale.querySelectorAll('label'))
        expect(level.getBoundingClientRect().right)
          .withContext(level.textContent)
          .toBeLessThanOrEqual(right);
    }
  });

  it('keeps the state of a check on the smallest phone', async () => {
    for (const step of find(await open('construction'), 'ae-check-step')) {
      step.style.width = '240px';
      const { right } = step.getBoundingClientRect();
      const state = step.querySelector('.ae-checkstep__state')!;
      expect(state.getBoundingClientRect().right)
        .withContext(state.textContent!)
        .toBeLessThanOrEqual(right);
    }
  });

  it('scrolls two compared grids by themselves on a phone', async () => {
    const [compare] = find(await open('construction'), 'ae-grid-compare');
    compare.style.width = '288px';
    const { right } = compare.getBoundingClientRect();
    const boxes = [...compare.querySelectorAll('.ae-compare__scroll')];
    expect(boxes.length).toBe(2);
    for (const box of boxes) {
      expect(box.getBoundingClientRect().right).toBeLessThanOrEqual(right);
      expect(box.scrollWidth).toBeGreaterThan(box.clientWidth);
      expect(box.getAttribute('tabindex')).toBe('0');
    }
    expect(compare.querySelectorAll('button').length).toBe(0);
  });

  it('keeps the names, the hours and the courses of a week in their cells', async () => {
    const page = await open('journee');
    const [name] = find(page, 'ae-overview-week tbody th > *');
    name.textContent = 'Jean-Baptiste de Villeneuve-Bertrand';
    for (const part of find(
      page,
      'ae-overview-week :is(thead tr + tr th, tbody th > *, .ae-course)',
    )) {
      const cell = part.closest('th, td')!.getBoundingClientRect();
      expect(part.getBoundingClientRect().right)
        .withContext(part.textContent)
        .toBeLessThanOrEqual(cell.right + 1);
      if (part.matches('thead *'))
        expect(part.scrollWidth)
          .withContext(part.textContent)
          .toBeLessThanOrEqual(part.clientWidth + 1);
    }
  });

  it('shows the waiting lines of a table', async () => {
    for (const line of find(await open('donnees'), 'td .ae-skeleton'))
      expect(line.offsetHeight).toBeGreaterThan(10);
  });

  it('never cuts the name of a course in its height', async () => {
    for (const name of find(await open('ecole'), '.ae-course__subject'))
      expect(name.scrollHeight)
        .withContext(name.textContent)
        .toBeLessThanOrEqual(name.clientHeight + 1);
  });

  it('makes the roll call of a phone easy to press', async () => {
    const page = await open('ecole');
    for (const button of find(
      page,
      'ae-roll-call-touch-row .ae-touchrow__status',
    ))
      expect(button.offsetHeight).toBe(44);
    for (const button of find(
      page,
      'ae-child-picker button, ae-day-picker button',
    ))
      expect(button.offsetHeight).toBeGreaterThanOrEqual(44);
  });

  it('gives a finger enough room in the roll call of a phone', async () => {
    const page = await open('journee');
    for (const option of find(
      page,
      '.ae-rollcall--compact .ae-rollcall__opt, .ae-choicelist__item',
    ))
      expect(option.offsetHeight).toBeGreaterThanOrEqual(44);
    for (const name of find(page, '.ae-rollcall--compact .ae-rollcall__name'))
      expect(name.offsetWidth)
        .withContext(name.textContent)
        .toBeGreaterThan(100);
  });

  it('keeps the names of the pupils readable on two columns', async () => {
    const page = await open('journee');
    const [call] = find(page, '.ae-rollcalls--two');
    call.style.width = '1104px';
    for (const name of find(call, '.ae-rollcall__name'))
      expect(name.offsetWidth)
        .withContext(name.textContent)
        .toBeGreaterThan(80);
    const [first, last] = [
      ...call.querySelectorAll<HTMLElement>('.ae-rollcall'),
    ].filter((_, index, rows) => index === 0 || index === rows.length - 1);
    expect(last.offsetLeft).toBeGreaterThan(first.offsetLeft);
  });

  it('draws the frame of the current lesson above everything in it', async () => {
    const page = await open('journee');
    const [card] = find(page, '.ae-lesson__card.is-now');
    const [strip] = find(card, '.ae-lesson__strip');
    const layer = (element: Element, part?: string) =>
      Number(getComputedStyle(element, part).zIndex) || 0;
    const frame = layer(card, '::after');
    expect(getComputedStyle(card, '::after').borderLeftStyle).toBe('solid');
    expect(frame).toBeGreaterThan(layer(card, '::before'));
    expect(frame).toBeGreaterThan(layer(strip));
    expect(layer(strip)).toBeGreaterThan(layer(card, '::before'));
  });

  it('keeps the screens of a hall readable from far away, and whole', async () => {
    const page = await open('ecrans');
    for (const screen of find(page, '.ae-screen')) {
      const portrait = screen.classList.contains('ae-screen--portrait');
      const [width, height] = portrait ? [1080, 1920] : [1920, 1080];
      screen.style.cssText = `width: ${width}px; height: ${height}px`;
      for (const part of [
        screen,
        screen.firstElementChild as HTMLElement,
        ...screen.querySelectorAll<HTMLElement>(
          '.ae-screenhead, .ae-screenpanel, .ae-screenpanel__body, .ae-screenpanel__body > *, .ae-screenmenu > dl > div, .ae-screennext li, .ae-screenposter, .ae-screennotice, .ae-screenalert__text, .ae-screendrill__top, .ae-screendrill__body',
        ),
      ]) {
        const name = `${part.className}: ${part.textContent?.slice(0, 60)}`;
        expect(part.scrollHeight)
          .withContext(name)
          .toBeLessThanOrEqual(part.clientHeight + 1);
        expect(part.scrollWidth)
          .withContext(name)
          .toBeLessThanOrEqual(part.clientWidth + 1);
      }
      for (const text of screen.querySelectorAll(
        'span, strong, p, th, td, dt, dd, h1, h2, h3',
      ))
        expect(parseFloat(getComputedStyle(text).fontSize))
          .withContext(text.textContent!)
          .toBeGreaterThanOrEqual(35.9);
    }
  });

  it('never moves an alert or an urgent message', async () => {
    delete document.documentElement.dataset['motion'];
    const page = await open('ecrans');
    const moves = (element: Element) =>
      getComputedStyle(element).animationName !== 'none';
    expect(find(page, '.ae-screen__panels > *').some(moves)).toBe(true);
    for (const part of find(page, '.ae-screenalert *, .ae-screenurgent *'))
      expect(moves(part)).withContext(part.className).toBe(false);
  });

  it('slides the other lines when a change comes in', async () => {
    delete document.documentElement.dataset['motion'];
    const harness = await RouterTestingHarness.create('/ecrans');
    const page = harness.routeNativeElement!;
    const button = find(page, 'button').find(({ textContent }) =>
      textContent!.includes('Ajouter un changement'),
    )!;
    const list = button.closest('section')!;
    const [first, second] = find(list, '.ae-screenchange');
    await new Promise((done) => setTimeout(done, 50));
    button.click();
    harness.detectChanges();
    await new Promise((done) => setTimeout(done));
    const added = find(list, '.ae-screenchange')[1];
    expect(added.textContent).toContain('Nouveau');
    expect(added.getAnimations().length).withContext('added').toBe(1);
    expect(second.getAnimations().length).withContext('pushed').toBe(1);
    expect(first.offsetTop).toBeLessThan(added.offsetTop);
  });

  it('stops every movement of a screen when it is asked to', async () => {
    const page = await open('ecrans');
    for (const part of find(page, '.ae-screen *, .ae-door *'))
      expect(getComputedStyle(part).animationName)
        .withContext(part.className)
        .toBe('none');
  });

  it('keeps the screen of a door whole, and readable from one metre', async () => {
    const page = await open('ecrans');
    for (const door of find(page, '.ae-door')) {
      const landscape = door.classList.contains('ae-door--landscape');
      const [width, height] = landscape ? [1280, 800] : [800, 1280];
      door.style.cssText = `width: ${width}px; height: ${height}px`;
      for (const part of [
        door,
        ...door.querySelectorAll<HTMLElement>(
          'h1, .ae-door__clock, .ae-door__now, .ae-door__next, .ae-door__rest',
        ),
      ]) {
        const name = `${part.className}: ${part.textContent?.slice(0, 60)}`;
        expect(part.scrollHeight)
          .withContext(name)
          .toBeLessThanOrEqual(part.clientHeight + 1);
        expect(part.scrollWidth)
          .withContext(name)
          .toBeLessThanOrEqual(part.clientWidth + 1);
      }
      for (const text of door.querySelectorAll('span, strong, p, h1, h2'))
        expect(parseFloat(getComputedStyle(text).fontSize))
          .withContext(text.textContent!)
          .toBeGreaterThanOrEqual(25.9);
    }
  });

  it('shows a poster whole, in its own proportions', async () => {
    const harness = await RouterTestingHarness.create('/ecrans');
    const pictures = find(
      harness.routeNativeElement!,
      '.ae-screenposter > img',
    ) as HTMLImageElement[];
    await Promise.all(pictures.map((picture) => picture.decode()));
    await new Promise((done) => setTimeout(done));
    harness.detectChanges();
    for (const picture of pictures) {
      const { width, height } = picture.getBoundingClientRect();
      expect(width / height).toBeCloseTo(
        picture.naturalWidth / picture.naturalHeight,
        1,
      );
    }
  });

  it('writes the hour next to the name of the course, not on it', async () => {
    const page = await open('ecole');
    const [now] = find(page, '.ae-now');
    const { left, width } = now.parentElement!.getBoundingClientRect();
    const mark = now.getBoundingClientRect();
    expect(mark.left).toBeGreaterThan(left + width / 3);
    const [cap] = find(page, '.ae-now__cap');
    expect(cap.getBoundingClientRect().right).toBeCloseTo(mark.right, 0);
  });

  it('gives the whole width of a day to a possible place', async () => {
    for (const place of find(await open('ecole'), '.ae-timetable__place')) {
      const day = place.closest<HTMLElement>('.ae-timetable__col')!;
      expect(place.offsetWidth).toBeGreaterThan(day.clientWidth - 10);
    }
  });

  it('does not underline a link drawn as a button', async () => {
    const [link] = find(await open('bases'), 'a.ae-btn');
    expect(getComputedStyle(link).textDecorationLine).toBe('none');
  });

  it('shows the whole status dot of a person', async () => {
    const [dot] = find(await open('bases'), '.ae-avatar__dot');
    expect(getComputedStyle(dot.parentElement!).overflow).toBe('visible');
  });

  it('gives no room to a closed window', async () => {
    for (const host of find(await open('messages'), 'ae-modal, ae-sheet'))
      expect(getComputedStyle(host).display).toBe('contents');
  });

  it('lets a part of the page have its own density and contrast', async () => {
    const page = await open('bases');
    const root = document.documentElement;
    const [button] = find(page, '.ae-btn--md');
    const [card] = find(page, '.ae-card');
    const edge = () => getComputedStyle(card).borderTopColor;
    const soft = edge();
    root.dataset['density'] = 'compact';
    const compact = button.offsetHeight;
    page.dataset['density'] = 'comfortable';
    page.dataset['contrast'] = 'more';
    const full = button.offsetHeight;
    const strong = edge();
    delete page.dataset['density'];
    delete page.dataset['contrast'];
    expect([compact, full]).toEqual([36, 44]);
    expect(strong).not.toBe(soft);
  });

  it('shows that a discreet button is loading', async () => {
    const [button] = find(await open('bases'), '.ae-btn--danger-quiet');
    button.classList.add('is-loading');
    const { borderBottomColor } = getComputedStyle(button, '::after');
    expect(borderBottomColor).not.toBe('rgba(0, 0, 0, 0)');
  });

  it('goes to the next line in a long button instead of leaving the screen', async () => {
    const [button] = find(await open('bases'), '.ae-btn--md');
    button.textContent = 'Inscrire toute la classe dans le groupe '.repeat(3);
    button.parentElement!.style.width = '240px';
    expect(button.offsetWidth).toBeLessThanOrEqual(240);
    expect(button.scrollWidth).toBeLessThanOrEqual(button.clientWidth + 1);
  });

  it('shows that a code is refused around each of its boxes', async () => {
    const page = await open('outils');
    const colors = (selector: string) =>
      find(page, `${selector} [data-box]`).map(
        (box) => getComputedStyle(box).borderTopColor,
      );
    const [usual] = colors('ae-code-input');
    const refused = new Set(colors('.ae-field.is-invalid ae-code-input'));
    expect(refused.size).toBe(1);
    expect(refused).not.toContain(usual);
  });

  it('keeps the shape of a logo, inside its mark', async () => {
    const [image] = find(await open('navigation'), '.ae-school__mark > img');
    await (image as HTMLImageElement).decode();
    expect([image.offsetWidth, image.offsetHeight]).toEqual([36, 18]);
  });

  it('leaves enough room to remove a tag', async () => {
    for (const button of find(await open('bases'), '.ae-tag__remove')) {
      expect(button.offsetWidth).toBeGreaterThanOrEqual(24);
      expect(button.offsetHeight).toBeGreaterThanOrEqual(24);
    }
  });

  it('puts choices drawn as cards side by side, when there is room', async () => {
    const page = await open('formulaires');
    const [group] = find(page, '.ae-choices--cards');
    const tops = () =>
      find(group, '.ae-check').map((choice) => choice.offsetTop);
    group.style.width = '640px';
    expect(new Set(tops()).size).toBe(1);
    group.style.width = '240px';
    expect(new Set(tops()).size).toBe(tops().length);
  });

  it('draws the name of a line like its other cells', async () => {
    const [name] = find(await open('donnees'), '.ae-table tbody th');
    const cell = name.nextElementSibling!;
    const { position, fontSize } = getComputedStyle(name);
    expect(position).toBe('static');
    expect(fontSize).toBe(getComputedStyle(cell).fontSize);
  });

  it('keeps the size of the controls in a compact page that asks for it', async () => {
    const page = await open('bases');
    const [button] = find(page, '.ae-btn--md');
    page.dataset['density'] = 'compact';
    const { fontSize } = getComputedStyle(button);
    const small = button.offsetHeight;
    page.dataset['controls'] = 'full';
    const full = button.offsetHeight;
    const text = getComputedStyle(button).fontSize;
    delete page.dataset['density'];
    delete page.dataset['controls'];
    expect([small, full]).toEqual([36, 44]);
    expect(text).toBe(fontSize);
  });

  it('keeps the grouped actions in sight under a long list', async () => {
    const [bar] = find(await open('donnees'), 'ae-bulk-action-bar');
    expect(getComputedStyle(bar).position).toBe('sticky');
  });

  it('opens a window on the side over the whole height', async () => {
    const page = await open('messages');
    const [dialog] = find(page, 'dialog.ae-modal--side');
    (dialog as HTMLDialogElement).showModal();
    const { right, height } = dialog.getBoundingClientRect();
    expect(height).toBe(innerHeight);
    expect(Math.round(right)).toBe(document.documentElement.clientWidth);
    (dialog as HTMLDialogElement).close();
  });

  it('scrolls a wide row editor inside itself, not the whole page', async () => {
    const [area] = find(await open('outils'), '.ae-rowedit__scroll');
    for (const hidden of find(area, '.ae-sr'))
      expect(hidden.offsetParent!.closest('.ae-rowedit__scroll')).toBe(area);
  });

  it('keeps the lines of a card easy to press, whatever they are', async () => {
    for (const line of find(await open('elements'), '.ae-line'))
      expect(line.offsetHeight)
        .withContext(line.tagName)
        .toBeGreaterThanOrEqual(line.closest('.ae-lines--roomy') ? 44 : 60);
  });

  it('lets a filter be wider than its choice, never than the page', async () => {
    const [filter] = find(await open('elements'), '.ae-input--filter-whole');
    filter.parentElement!.style.width = '120px';
    expect(filter.offsetWidth).toBeLessThanOrEqual(120);
  });

  it('draws the edge of a card with its tone', async () => {
    const page = await open('elements');
    const edge = (selector: string) =>
      getComputedStyle(find(page, selector)[0]).borderTopColor;
    const plain = edge('.ae-card--roomy');
    expect(edge('.ae-card--warning')).not.toBe(plain);
    expect(edge('.ae-card--danger')).not.toBe(plain);
  });
});
