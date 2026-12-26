import { Routes } from '@angular/router';

import { BasicsPage } from './basics';
import { DataPage } from './data';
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
  { path: 'ecole', title: 'École', component: SchoolPage },
  { path: 'journee', title: 'Journée', component: SchoolDayPage },
  { path: '**', redirectTo: 'bases' },
];
