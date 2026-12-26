import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  AeActions,
  AeAvatar,
  AeBottomNav,
  AeBottomNavItem,
  AeBreadcrumbs,
  AeButton,
  AeIconButton,
  AeNavGroup,
  AeNavItem,
  AePageHeader,
  AePagination,
  AeSchool,
  AeSearchField,
  AeSidebar,
  AeTabPanel,
  AeTabs,
  AeTopbar,
  Tab,
} from '@gadia/aether-ui';

@Component({
  selector: 'show-navigation',
  imports: [
    AeActions,
    AeAvatar,
    AeBottomNav,
    AeBottomNavItem,
    AeBreadcrumbs,
    AeButton,
    AeIconButton,
    AeNavGroup,
    AeNavItem,
    AePageHeader,
    AePagination,
    AeSchool,
    AeSearchField,
    AeSidebar,
    AeTabPanel,
    AeTabs,
    AeTopbar,
  ],
  template: `
    <ae-page-header
      heading="Navigation"
      subtitle="Lycée Jean Moulin, année 2026-2027"
    >
      <ae-breadcrumbs [items]="path" />
      <button aeActions aeButton variant="primary" icon="plus">
        Créer une classe
      </button>
    </ae-page-header>
    <div class="show-frame">
      <ae-topbar>
        <ae-school name="Lycée Jean Moulin" short="JM" detail="2026-2027" />
        <ae-search-field label="Rechercher dans Gadia" />
        <button
          aeActions
          aeIconButton
          icon="bell"
          label="Notifications"
        ></button>
        <ae-avatar name="Claire Dubois" size="sm" />
      </ae-topbar>
      <div class="show-frame__main">
        <ae-sidebar
          label="Menu d’exemple"
          collapsible
          [(collapsed)]="collapsed"
        >
          <ae-school
            name="Lycée général et technologique Simone-Veil"
            [logo]="logo"
          />
          <ae-nav-group label="Quotidien">
            <a aeNavItem href="#" icon="house" label="Accueil" active></a>
            <a
              aeNavItem
              href="#"
              icon="calendar-blank"
              label="Emploi du temps"
            ></a>
            <a
              aeNavItem
              href="#"
              icon="chat-circle"
              label="Messages"
              [badge]="3"
              badgeLabel="non lus"
            ></a>
          </ae-nav-group>
          <ae-nav-group label="Scolarité">
            <a aeNavItem href="#" icon="chart-bar" label="Notes"></a>
            <a aeNavItem href="#" icon="user-list" label="Appel"></a>
          </ae-nav-group>
        </ae-sidebar>
        <div class="show-frame__page show-block">
          <ae-tabs
            #tabs
            label="Dossier de l’élève"
            [tabs]="list"
            [(value)]="tab"
          />
          @for (item of list; track item.value) {
            <div [aeTabPanel]="tabs" [value]="item.value">
              Contenu de l’onglet {{ item.label }}
            </div>
          }
          <ae-tabs
            #pills
            label="Période"
            variant="pills"
            [tabs]="terms"
            [(value)]="term"
          />
          @for (item of terms; track item.value) {
            <div [aeTabPanel]="pills" [value]="item.value">
              {{ item.label }}
            </div>
          }
          <ae-pagination [pages]="12" [total]="284" [(page)]="page" />
        </div>
      </div>
      <ae-bottom-nav label="Menu du téléphone">
        <a aeBottomNavItem href="#" icon="house" active>Accueil</a>
        <a aeBottomNavItem href="#" icon="calendar-blank">Agenda</a>
        <a aeBottomNavItem href="#" icon="chat-circle">Messages</a>
        <a aeBottomNavItem href="#" icon="chart-bar">Notes</a>
      </ae-bottom-nav>
    </div>
  `,
  host: { class: 'ae-page' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavigationPage {
  /** Twice as wide as tall */
  protected readonly logo = `data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="40"><rect width="80" height="40" fill="#1f6f5c"/></svg>',
  )}`;
  protected readonly path = [
    { label: 'Accueil', link: '/' },
    { label: 'Classes', link: '/navigation' },
    { label: '4e B' },
  ];
  protected readonly collapsed = signal(false);
  protected readonly page = signal(4);
  protected readonly tab = signal<string | undefined>('grades');
  protected readonly list: Tab[] = [
    { value: 'grades', label: 'Notes', icon: 'chart-bar' },
    { value: 'absences', label: 'Absences', icon: 'clock-user', count: 2 },
    { value: 'sanctions', label: 'Sanctions', disabled: true },
  ];
  protected readonly term = signal<string | undefined>('t1');
  protected readonly terms: Tab[] = [
    { value: 't1', label: '1er trimestre' },
    { value: 't2', label: '2e trimestre' },
    { value: 't3', label: '3e trimestre' },
  ];
}
