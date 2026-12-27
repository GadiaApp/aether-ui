import { Routes } from '@angular/router';
import { loadSheet } from '@gadia/aether-ui';
import attendance from '@gadia/aether-ui/attendance.css' with {
  loader: 'file',
};
import displays from '@gadia/aether-ui/displays.css' with { loader: 'file' };
import school from '@gadia/aether-ui/school.css' with { loader: 'file' };
import timetable from '@gadia/aether-ui/timetable.css' with { loader: 'file' };

import { BasicsPage } from './basics';
import { FormsPage } from './forms';
import { GenericPage } from './generic';
import { MessagesPage } from './messages';
import { NavigationPage } from './navigation';
import { PartsPage } from './parts';

/**
 * A page that uses another entry than the base is loaded on demand, with the sheets of this entry.
 */
async function withSheets<T>(page: Promise<T>, ...sheets: string[]) {
  const [loaded] = await Promise.all([page, ...sheets.map(loadSheet)]);
  return loaded;
}

export const routes: Routes = [
  { path: 'bases', title: 'Bases', component: BasicsPage },
  { path: 'formulaires', title: 'Formulaires', component: FormsPage },
  { path: 'messages', title: 'Messages', component: MessagesPage },
  { path: 'navigation', title: 'Navigation', component: NavigationPage },
  {
    path: 'donnees',
    title: 'Données',
    loadComponent: async () =>
      (await withSheets(import('./data'), attendance, school)).DataPage,
  },
  { path: 'outils', title: 'Outils', component: GenericPage },
  { path: 'elements', title: 'Éléments', component: PartsPage },
  {
    path: 'ecole',
    title: 'École',
    loadComponent: async () =>
      (await withSheets(import('./school'), attendance, school, timetable))
        .SchoolPage,
  },
  {
    path: 'journee',
    title: 'Journée',
    loadComponent: async () =>
      (await withSheets(import('./school-day'), attendance, timetable))
        .SchoolDayPage,
  },
  {
    path: 'construction',
    title: 'Construction',
    loadComponent: async () =>
      (await withSheets(import('./building'), timetable)).BuildingPage,
  },
  {
    path: 'ecrans',
    title: 'Écrans',
    loadComponent: async () =>
      (await withSheets(import('./displays'), displays)).DisplaysPage,
  },
  { path: '**', redirectTo: 'bases' },
];
