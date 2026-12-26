import { Routes } from '@angular/router';

import { BasicsPage } from './basics';
import { BuildingPage } from './building';
import { DataPage } from './data';
import { DisplaysPage } from './displays';
import { GenericPage } from './generic';
import { FormsPage } from './forms';
import { MessagesPage } from './messages';
import { NavigationPage } from './navigation';
import { SchoolPage } from './school';
import { SchoolDayPage } from './school-day';

export const routes: Routes = [
  { path: 'bases', title: 'Bases', component: BasicsPage },
  { path: 'formulaires', title: 'Formulaires', component: FormsPage },
  { path: 'messages', title: 'Messages', component: MessagesPage },
  { path: 'navigation', title: 'Navigation', component: NavigationPage },
  { path: 'donnees', title: 'Données', component: DataPage },
  { path: 'outils', title: 'Outils', component: GenericPage },
  { path: 'ecole', title: 'École', component: SchoolPage },
  { path: 'journee', title: 'Journée', component: SchoolDayPage },
  { path: 'construction', title: 'Construction', component: BuildingPage },
  { path: 'ecrans', title: 'Écrans', component: DisplaysPage },
  { path: '**', redirectTo: 'bases' },
];
