import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes } from './routes';

/**
 * What no accessibility check sees: parts without a size, texts cut in their height
 */
describe('layout', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });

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
});
