import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import {
  AeAppearance,
  AeLink,
  AeSegmentedControl,
  AeToasterOutlet,
  ChoiceOption,
  Density,
  Theme,
} from '@gadia/aether-ui';

import { routes } from './routes';

@Component({
  selector: 'show-root',
  imports: [
    AeLink,
    AeSegmentedControl,
    AeToasterOutlet,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
  ],
  template: `
    <header class="show-bar">
      <nav aria-label="Familles de composants">
        @for (page of pages; track page.path) {
          <a
            aeLink
            quiet
            ariaCurrentWhenActive="page"
            routerLinkActive="ae-strong"
            [routerLink]="'/' + page.path"
            >{{ page.title }}</a
          >
        }
      </nav>
      <ae-segmented-control
        label="Thème"
        [options]="themes"
        [(value)]="appearance.theme"
      />
      <ae-segmented-control
        label="Densité"
        [options]="densities"
        [(value)]="appearance.density"
      />
    </header>
    <main><router-outlet /></main>
    <ae-toaster />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly appearance = inject(AeAppearance);
  protected readonly pages = routes.filter(({ title }) => title) as {
    path: string;
    title: string;
  }[];
  protected readonly themes: ChoiceOption<Theme>[] = [
    { value: 'system', label: 'Système', icon: 'desktop' },
    { value: 'light', label: 'Clair', icon: 'sun' },
    { value: 'dark', label: 'Sombre', icon: 'moon' },
  ];
  protected readonly densities: ChoiceOption<Density>[] = [
    { value: 'comfortable', label: 'Confortable' },
    { value: 'compact', label: 'Compacte' },
  ];
}
