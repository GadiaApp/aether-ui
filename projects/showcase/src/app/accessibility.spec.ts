import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AeAppearance, Density, Theme } from '@gadia/aether-ui';
import axe from 'axe-core';

import { MessagesPage } from './messages';
import { routes } from './routes';

const THEMES: Theme[] = ['light', 'dark'];
const DENSITIES: Density[] = ['comfortable', 'compact'];

/**
 * A component is checked while nothing moves: a fading colour has no fixed contrast
 */
const STILL = `*, *::before, *::after, ::backdrop {
  animation: none !important;
  transition: none !important;
}`;

async function problemsOf(target: Element) {
  const { violations } = await axe.run(target, {
    rules: { region: { enabled: false } },
  });
  return violations.flatMap(({ id, nodes }) =>
    nodes.map(
      ({ html, failureSummary }) => `${id}: ${html}\n${failureSummary}`,
    ),
  );
}

describe('accessibility', () => {
  const still = document.createElement('style');

  beforeAll(() => {
    still.textContent = STILL;
    document.head.append(still);
    document.documentElement.lang = 'fr';
    jasmine.DEFAULT_TIMEOUT_INTERVAL = 20_000;
  });
  afterAll(() => still.remove());

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });

  for (const theme of THEMES) {
    for (const density of DENSITIES) {
      const open = async (path: string) => {
        const appearance = TestBed.inject(AeAppearance);
        appearance.theme.set(theme);
        appearance.density.set(density);
        const harness = await RouterTestingHarness.create(`/${path}`);
        await harness.fixture.whenStable();
        await document.fonts.ready;
        return harness;
      };

      for (const { path, title } of routes.filter((route) => route.title)) {
        it(`${title}, ${theme}, ${density}: nothing to report`, async () => {
          const { routeNativeElement } = await open(path!);
          expect(await problemsOf(routeNativeElement!)).toEqual([]);
        });
      }

      it(`windows, ${theme}, ${density}: nothing to report`, async () => {
        const harness = await open('messages');
        const page = harness.routeDebugElement!
          .componentInstance as MessagesPage;
        for (const window of [page.modal, page.side, page.panel, page.sheet]) {
          window.set(true);
          harness.detectChanges();
          await harness.fixture.whenStable();
          const dialog =
            harness.routeNativeElement!.querySelector('dialog[open]');
          expect(await problemsOf(dialog!)).toEqual([]);
          window.set(false);
          harness.detectChanges();
          await harness.fixture.whenStable();
        }
      });
    }
  }
});
