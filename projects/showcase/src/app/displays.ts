import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import {
  AeActions,
  AeBanner,
  AeButton,
  AeCard,
  AeField,
  AeHoldButton,
  AeIconPicker,
  AeInput,
  AePageHeader,
  AeSectionHeader,
  CourseChange,
  IconName,
} from '@gadia/aether-ui';
import {
  AeAlertCard,
  AeAlertColorPicker,
  AeAlertScreen,
  AeChangeRow,
  AeCountdownDate,
  AeCoverRow,
  AeDayMenu,
  AeDeliveryReport,
  AeDepartureRow,
  AeDeviceRow,
  AeDisplayFrame,
  AeDisplayHeader,
  AeDisplayMessage,
  AeDisplayPanel,
  AeDisplayPreview,
  AeDoorScreen,
  AeEventList,
  AeFreeRoomList,
  AeLayoutPicker,
  AeMessagePage,
  AeNewsItem,
  AeNextMenus,
  AeOpeningStatus,
  AePageStrip,
  AePairingCode,
  AePanelPicker,
  AePanelSlot,
  AePoster,
  AeRoomBoard,
  AeUrgentScreen,
  AeWeather,
  ALERT_ICONS,
  ALERT_READABLE_LENGTH,
  AlertColor,
  BoardRoom,
  DisplayEventGroup,
  DisplayLayout,
  displayPages,
  displaySequence,
  DoorLesson,
  DoorState,
  MenuCourse,
  NextMenu,
  PanelGroup,
  StripPage,
  WeatherMoment,
} from '@gadia/aether-ui/displays';

interface Change {
  id: string;
  time: string;
  classroom: string;
  subject: string;
  change: CourseChange;
  room?: string;
  text?: string;
}

const CHANGES: Omit<Change, 'id'>[] = [
  {
    time: '10 h 05',
    classroom: '2de B',
    subject: 'Histoire-géographie',
    change: 'substitute',
    room: 'B204',
  },
  {
    time: '11 h 00',
    classroom: '2de A',
    subject: 'Histoire-géographie',
    change: 'room',
    room: 'A105',
  },
  {
    time: '11 h 00',
    classroom: '2de B',
    subject: 'Histoire-géographie',
    change: 'cancelled',
  },
  {
    time: '13 h 00',
    classroom: 'LV2 Espagnol, groupe des débutants',
    subject: 'HGGSP',
    change: 'cancelled',
  },
  {
    time: '13 h 55',
    classroom: 'Tle D',
    subject: 'HGGSP',
    change: 'cancelled',
  },
  {
    time: '15 h 05',
    classroom: '2de A',
    subject: 'Français',
    change: 'moved',
    room: 'A106',
    text: 'Déplacé à 16 h 00',
  },
  {
    time: '16 h 00',
    classroom: 'Tle D',
    subject: 'Mathématiques',
    change: 'substitute',
    room: 'C201',
  },
];

const AFTERNOON: DoorLesson[] = [
  {
    time: '11 h 00',
    classroom: '2de B',
    subject: 'Histoire-géographie',
    change: 'cancelled',
  },
  { time: '13 h 00', classroom: '1re C', subject: 'Français' },
  {
    time: '13 h 55',
    classroom: '1re C',
    subject: 'Français',
    change: 'substitute',
  },
  { time: '15 h 05', classroom: 'Espagnol Tle 3', subject: 'Espagnol' },
];

const poster = (width: number, height: number, title: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#4b2fc0"/><text x="50%" y="50%" fill="#fff" font-family="sans-serif" font-size="64" font-weight="800" text-anchor="middle">${title}</text></svg>`,
  )}`;

@Component({
  selector: 'show-displays',
  imports: [
    AeActions,
    AeAlertCard,
    AeAlertColorPicker,
    AeAlertScreen,
    AeBanner,
    AeButton,
    AeCard,
    AeChangeRow,
    AeCountdownDate,
    AeCoverRow,
    AeDayMenu,
    AeDeliveryReport,
    AeDepartureRow,
    AeDeviceRow,
    AeDisplayFrame,
    AeDisplayHeader,
    AeDisplayMessage,
    AeDisplayPanel,
    AeDisplayPreview,
    AeDoorScreen,
    AeEventList,
    AeField,
    AeFreeRoomList,
    AeHoldButton,
    AeIconPicker,
    AeInput,
    AeLayoutPicker,
    AeMessagePage,
    AeNewsItem,
    AeNextMenus,
    AeOpeningStatus,
    AePageHeader,
    AePageStrip,
    AePairingCode,
    AePanelPicker,
    AePanelSlot,
    AePoster,
    AeRoomBoard,
    AeSectionHeader,
    AeUrgentScreen,
    AeWeather,
  ],
  template: `
    <ae-page-header
      heading="Écrans"
      subtitle="Écrans d’information du hall et des étages, en aperçu"
    />
    <section class="show-block">
      <ae-section-header heading="Pages qui se suivent" />
      <ae-display-preview label="hall, trois pages de dix secondes">
        <ae-display-frame>
          <ae-display-header
            date="Mardi 9 mars"
            week="A"
            moment="break"
            next="10 h 05"
            short="MY"
            [time]="sequence.page() === 1 ? '9 h 58' : '9 h 59'"
            [page]="sequence.page()"
            [pages]="sequence.pages()"
            [pageSeconds]="sequence.current()?.seconds ?? 10"
            [messages]="[
              'Portes ouvertes samedi 13 mars, de 9 h à 13 h. Les élèves volontaires s’inscrivent à la vie scolaire avant jeudi midi.',
            ]"
            [school]="school"
          />
          @for (page of [sequence.current()]; track page?.id) {
            @switch (page?.id) {
              @case ('changes') {
                <ae-display-panel heading="Changements du jour">
                  @for (item of day; track item.id) {
                    <ae-change-row
                      [time]="item.time"
                      [classroom]="item.classroom"
                      [subject]="item.subject"
                      [change]="item.change"
                      [room]="item.room"
                      [text]="item.text"
                      [fresh]="$index === 1"
                    />
                  }
                </ae-display-panel>
              }
              @case ('events') {
                <ae-display-panel heading="Événements">
                  <ae-event-list [groups]="events" />
                </ae-display-panel>
              }
              @default {
                <ae-message-page
                  heading="Portes ouvertes"
                  text="Samedi 13 mars, de 9 h à 13 h. Venez nombreux."
                />
              }
            }
          }
        </ae-display-frame>
      </ae-display-preview>
    </section>
    <section class="show-block">
      <ae-section-header heading="Hall" />
      <ae-display-preview label="hall, changements du jour et messages">
        <ae-display-frame layout="two" [side]="468">
          <ae-display-header
            time="9 h 58"
            date="Mardi 9 mars"
            week="A"
            short="MY"
            [school]="school"
          />
          <ae-display-panel
            heading="Changements du jour"
            [page]="changes.page()"
            [pages]="changes.pages()"
          >
            @for (item of changes.shown(); track item.id) {
              <ae-change-row
                [time]="item.time"
                [classroom]="item.classroom"
                [subject]="item.subject"
                [change]="item.change"
                [room]="item.room"
                [text]="item.text"
                [fresh]="item.fresh ?? false"
              />
            }
          </ae-display-panel>
          <ae-display-panel heading="Messages">
            <ae-display-message
              heading="Photos de classe"
              text="Jeudi 11 mars, au gymnase. Les horaires sont dans Gadia."
            />
            <ae-display-message
              heading="Club échecs"
              text="Mardi à 12 h 15, salle A104. Ouvert à tous."
            />
          </ae-display-panel>
        </ae-display-frame>
      </ae-display-preview>
      <div>
        <button aeButton size="sm" (click)="addChange()">
          Ajouter un changement
        </button>
        <button aeButton size="sm" (click)="cancelFirst()">
          Annuler le premier cours
        </button>
      </div>
    </section>
    <section class="show-block">
      <ae-section-header heading="Étage" />
      <ae-display-preview
        data-theme="dark"
        label="étage, cours par salle, professeurs absents et salles libres"
      >
        <ae-display-frame layout="three">
          <ae-display-header
            time="9 h 58"
            date="Mardi 9 mars"
            week="A"
            place="Bâtiment B, 2e étage"
            staleSince="9 h 41"
            short="MY"
            [school]="school"
          />
          <ae-room-board
            label="Cours par salle, étage 2"
            [hours]="['10 h 05', '11 h 00']"
            [rooms]="rooms"
          />
          <ae-display-panel heading="Professeurs absents">
            <ae-display-message
              quiet
              heading="Marc Lemoine"
              text="Toute la journée"
            />
            <ae-display-message
              quiet
              heading="Isabelle Costa"
              text="De 13 h 00 à 16 h 55"
            />
          </ae-display-panel>
          <ae-display-panel heading="Salles libres">
            <ae-free-room-list [groups]="free" />
          </ae-display-panel>
        </ae-display-frame>
      </ae-display-preview>
    </section>
    <section class="show-block">
      <ae-section-header heading="Dates et messages" />
      <div class="ae-cols-2-even">
        <ae-display-preview label="prochaines dates">
          <ae-display-frame>
            <ae-display-header
              time="9 h 58"
              date="Mardi 9 mars"
              week="A"
              moment="break"
              next="10 h 05"
              short="MY"
              [school]="school"
            />
            <ae-display-panel heading="Prochaines dates">
              @for (date of dates; track date.name) {
                <ae-countdown-date
                  [date]="date.date"
                  [name]="date.name"
                  [detail]="date.detail"
                  [days]="date.days"
                />
              }
            </ae-display-panel>
          </ae-display-frame>
        </ae-display-preview>
        <ae-display-preview label="message long sur une page à part">
          <ae-display-frame>
            <ae-display-header
              time="9 h 58"
              date="Mardi 9 mars"
              week="A"
              short="MY"
              [page]="2"
              [pages]="2"
              [school]="school"
            />
            <ae-message-page
              heading="Portes ouvertes"
              text="Samedi 13 mars, de 9 h à 13 h, dans le hall et les salles du bâtiment A. Les élèves volontaires pour accueillir les familles s’inscrivent à la vie scolaire avant jeudi midi. Un repas froid est prévu pour eux. Les cours du samedi matin ont lieu normalement dans le bâtiment B."
            />
          </ae-display-frame>
        </ae-display-preview>
        <ae-display-preview label="aucun changement">
          <ae-display-frame>
            <ae-display-header
              time="17 h 10"
              date="Mardi 9 mars"
              week="A"
              moment="over"
              next="Demain, début à 8 h 00"
              short="MY"
              [school]="school"
            />
            <ae-display-panel
              heading="Changements du jour"
              empty="Aucun changement aujourd’hui"
              emptyDetail="Tous les cours ont lieu à l’heure et dans la salle prévues."
              emptyIcon="check-circle"
            />
          </ae-display-frame>
        </ae-display-preview>
        <ae-display-preview label="message urgent">
          <ae-urgent-screen
            heading="Les cours de l’après-midi sont annulés."
            text="Les bus partent à 13 h, devant le gymnase."
            time="Mardi 9 mars, 10 h 02"
          />
        </ae-display-preview>
        <ae-display-preview label="écran à relier">
          <ae-pairing-code code="K7MPX4RT" [minutesLeft]="9" />
        </ae-display-preview>
      </div>
    </section>
    <section class="show-block">
      <ae-section-header heading="Vie de l’école" />
      <div class="ae-cols-2-even">
        <ae-display-preview label="événements">
          <ae-display-frame>
            <ae-display-header
              time="9 h 58"
              date="Mardi 9 mars"
              week="A"
              short="MY"
              [school]="school"
            />
            <ae-display-panel heading="Événements">
              <ae-event-list [groups]="events" />
            </ae-display-panel>
          </ae-display-frame>
        </ae-display-preview>
        <ae-display-preview label="menu de la cantine">
          <ae-display-frame layout="two" [side]="682">
            <ae-display-header
              time="9 h 58"
              date="Mardi 9 mars"
              week="A"
              short="MY"
              [school]="school"
            />
            <ae-display-panel
              heading="Menu du mardi 9 mars"
              foot="Allergènes : demandez la liste à la restauration."
              footIcon="info"
            >
              <ae-day-menu [courses]="courses" />
            </ae-display-panel>
            <ae-display-panel heading="Les jours suivants">
              <ae-next-menus [menus]="nextMenus" />
            </ae-display-panel>
          </ae-display-frame>
        </ae-display-preview>
        <ae-display-preview label="CDI et permanence">
          <ae-display-frame layout="two" [side]="906">
            <ae-display-header
              time="9 h 58"
              date="Mardi 9 mars"
              week="A"
              short="MY"
              [school]="school"
            />
            <ae-display-panel heading="CDI">
              <ae-opening-status
                state="open"
                detail="Jusqu’à 17 h 30"
                [seats]="12"
              />
            </ae-display-panel>
            <ae-display-panel heading="Permanence">
              <ae-opening-status
                state="full"
                detail="Bâtiment A, rez-de-chaussée. Repassez dans un moment."
                [seats]="0"
              />
            </ae-display-panel>
          </ae-display-frame>
        </ae-display-preview>
        <ae-display-preview
          data-theme="dark"
          label="réfectoire : menu, événements et bus"
        >
          <ae-display-frame layout="three" [side]="732">
            <ae-display-header
              time="12 h 20"
              date="Mardi 9 mars"
              week="A"
              moment="meal"
              next="13 h 00"
              short="MY"
              [school]="school"
            />
            <ae-display-panel
              heading="Menu du jour"
              foot="Allergènes : demandez la liste à la restauration."
              footIcon="info"
            >
              <ae-day-menu [courses]="courses" />
            </ae-display-panel>
            <ae-display-panel heading="Événements">
              <ae-event-list compact [groups]="nextEvents" />
            </ae-display-panel>
            <ae-display-panel heading="Bus, arrêt Lycée">
              @for (bus of buses.slice(0, 3); track $index) {
                <ae-departure-row
                  [line]="bus.line"
                  [icon]="bus.icon"
                  [color]="bus.color"
                  [textColor]="bus.textColor"
                  [round]="bus.round"
                  [destination]="bus.destination"
                  [minutes]="bus.minutes"
                  [time]="bus.time"
                  [notice]="bus.notice"
                />
              }
            </ae-display-panel>
          </ae-display-frame>
        </ae-display-preview>
        <ae-display-preview label="salle des professeurs">
          <ae-display-frame layout="two" [side]="612">
            <ae-display-header
              time="9 h 58"
              date="Mardi 9 mars"
              week="A"
              place="Salle des professeurs"
              short="MY"
              [school]="school"
            />
            <ae-display-panel
              heading="Remplacements à prendre"
              foot="Pour en prendre un, ouvrez Gadia, puis « Aujourd’hui »."
            >
              @for (cover of covers; track cover.time) {
                <ae-cover-row
                  [time]="cover.time"
                  [classroom]="cover.classroom"
                  [subject]="cover.subject"
                  [room]="cover.room"
                />
              }
            </ae-display-panel>
            <ae-display-panel heading="Messages">
              <ae-display-message
                heading="Conseil pédagogique"
                text="Mardi à 17 h 15, salle A104."
              />
              <ae-display-message
                heading="Machine à café"
                text="Réparée ce matin."
              />
            </ae-display-panel>
          </ae-display-frame>
        </ae-display-preview>
        <ae-display-preview label="actualités, météo et CDI">
          <ae-display-frame layout="three">
            <ae-display-header
              time="9 h 58"
              date="Mardi 9 mars"
              week="A"
              short="MY"
              [school]="school"
            />
            <ae-display-panel heading="Actualités">
              @for (item of news; track item.heading) {
                <ae-news-item [heading]="item.heading" [source]="item.source" />
              }
            </ae-display-panel>
            <ae-display-panel heading="Météo">
              <ae-weather [moments]="weather" />
            </ae-display-panel>
            <ae-display-panel heading="CDI">
              <ae-opening-status
                state="closed"
                text="Fermé aujourd’hui"
                detail="Il rouvre mercredi 10 mars à 8 h 00."
              />
            </ae-display-panel>
          </ae-display-frame>
        </ae-display-preview>
      </div>
    </section>
    <section class="show-block">
      <ae-section-header heading="Informations extérieures" />
      <div class="ae-cols-2-even">
        <ae-display-preview label="météo">
          <ae-display-frame>
            <ae-display-header
              time="9 h 58"
              date="Mardi 9 mars"
              week="A"
              short="MY"
              [school]="school"
            />
            <ae-display-panel heading="Météo" note="Relevé à 9 h 45">
              <ae-weather [moments]="weather" />
            </ae-display-panel>
          </ae-display-frame>
        </ae-display-preview>
        <ae-display-preview label="transports">
          <ae-display-frame>
            <ae-display-header
              time="9 h 58"
              date="Mardi 9 mars"
              week="A"
              short="MY"
              [school]="school"
            />
            <ae-display-panel
              heading="Prochains départs, arrêt Lycée"
              note="En direct, 9 h 58"
            >
              @for (bus of buses; track $index) {
                <ae-departure-row
                  [line]="bus.line"
                  [icon]="bus.icon"
                  [color]="bus.color"
                  [textColor]="bus.textColor"
                  [round]="bus.round"
                  [destination]="bus.destination"
                  [minutes]="bus.minutes"
                  [time]="bus.time"
                  [notice]="bus.notice"
                />
              }
            </ae-display-panel>
          </ae-display-frame>
        </ae-display-preview>
        <ae-display-preview data-theme="dark" label="actualités">
          <ae-display-frame>
            <ae-display-header
              time="9 h 58"
              date="Mardi 9 mars"
              week="A"
              short="MY"
              [school]="school"
            />
            <ae-display-panel heading="Actualités">
              @for (item of news; track item.heading) {
                <ae-news-item [heading]="item.heading" [source]="item.source" />
              }
            </ae-display-panel>
          </ae-display-frame>
        </ae-display-preview>
        <ae-display-preview label="météo indisponible">
          <ae-display-frame>
            <ae-display-header
              time="9 h 58"
              date="Mardi 9 mars"
              week="A"
              short="MY"
              [school]="school"
            />
            <ae-display-panel
              heading="Météo"
              note="Relevé à 8 h 10"
              empty="Informations indisponibles"
              emptyDetail="La météo n’arrive plus depuis 8 h 10. Elle reviendra dès que possible."
              emptyIcon="cloud-slash"
            />
          </ae-display-frame>
        </ae-display-preview>
      </div>
    </section>
    <section class="show-block">
      <ae-section-header heading="Affiches" />
      <div class="ae-cols-2-even">
        <ae-display-preview label="affiche en portrait">
          <ae-display-frame>
            <ae-display-header
              time="9 h 58"
              date="Mardi 9 mars"
              week="A"
              short="MY"
              [school]="school"
            />
            <ae-poster
              alt="Affiche : portes ouvertes, samedi 13 mars, 9 h"
              heading="Portes ouvertes"
              text="Samedi 13 mars, de 9 h 00 à 13 h 00, dans le hall."
              until="13 mars"
              [src]="posters.tall"
            />
          </ae-display-frame>
        </ae-display-preview>
        <ae-display-preview label="affiche en paysage">
          <ae-display-frame>
            <ae-display-header
              time="9 h 58"
              date="Mardi 9 mars"
              week="A"
              short="MY"
              [school]="school"
            />
            <ae-poster
              alt="Affiche : semaine des arts, du 22 au 26 mars"
              heading="Semaine des arts"
              text="Les travaux des élèves, tous les midis."
              until="26 mars"
              [src]="posters.wide"
            />
          </ae-display-frame>
        </ae-display-preview>
        <ae-display-preview label="affiche à côté des changements">
          <ae-display-frame layout="two" sideFirst [side]="600">
            <ae-display-header
              time="9 h 58"
              date="Mardi 9 mars"
              week="A"
              short="MY"
              [school]="school"
            />
            <ae-poster
              alt="Affiche : portes ouvertes, samedi 13 mars, 9 h"
              [src]="posters.tall"
            />
            <ae-display-panel heading="Changements du jour">
              @for (item of day; track item.id) {
                <ae-change-row
                  [time]="item.time"
                  [classroom]="item.classroom"
                  [subject]="item.subject"
                  [change]="item.change"
                  [room]="item.room"
                />
              }
            </ae-display-panel>
          </ae-display-frame>
        </ae-display-preview>
      </div>
    </section>
    <section class="show-block">
      <ae-section-header heading="Portes de salle" />
      <div class="ae-cols-3">
        @for (door of doors; track door.label) {
          <ae-display-preview [label]="door.label">
            <ae-door-screen
              [room]="door.room"
              [time]="door.time"
              date="Mercredi 10 mars"
              [state]="door.state"
              [next]="door.next"
              [rest]="door.rest ?? []"
              [staleSince]="door.stale"
            />
          </ae-display-preview>
        }
      </div>
      <div class="ae-cols-2-even">
        @for (door of doors.slice(0, 2); track door.label) {
          <ae-display-preview
            data-theme="dark"
            [label]="door.label + ', en paysage'"
          >
            <ae-door-screen
              orientation="landscape"
              [room]="door.room"
              [time]="door.time"
              date="Mercredi 10 mars"
              [state]="door.state"
              [next]="door.next"
              [rest]="door.rest ?? []"
            />
          </ae-display-preview>
        }
      </div>
    </section>
    <section class="show-block">
      <ae-section-header heading="Portrait" />
      <div class="ae-cols-3">
        <ae-display-preview label="hall en portrait">
          <ae-display-frame orientation="portrait" layout="two">
            <ae-display-header
              time="9 h 58"
              date="Mardi 9 mars"
              week="A"
              short="MY"
              [school]="school"
            />
            <ae-display-panel heading="Changements du jour">
              @for (item of day; track item.id) {
                <ae-change-row
                  [time]="item.time"
                  [classroom]="item.classroom"
                  [subject]="item.subject"
                  [change]="item.change"
                  [room]="item.room"
                  [text]="item.text"
                />
              }
            </ae-display-panel>
            <ae-display-panel heading="Messages">
              <ae-display-message
                heading="Club échecs"
                text="Mardi à 12 h 15, salle A104. Ouvert à tous."
              />
            </ae-display-panel>
          </ae-display-frame>
        </ae-display-preview>
      </div>
    </section>
    <section class="show-block">
      <ae-section-header heading="Alerte de sécurité" />
      <ae-banner
        heading="Cela complète les moyens officiels du lycée, sans les remplacer"
      >
        Un écran éteint ou sans réseau ne reçoit rien. La sirène et les
        consignes de sécurité restent la règle.
      </ae-banner>
      <div class="ae-cols-2-even">
        @for (alert of alerts; track alert.heading) {
          <ae-alert-card
            [heading]="alert.heading"
            [reach]="alert.reach"
            [detail]="alert.detail"
          >
            <ae-display-preview thin [label]="alert.heading">
              <ae-alert-screen
                [heading]="alert.order"
                [text]="alert.text"
                [icon]="alert.icon"
                [color]="alert.color"
                [drill]="alert.drill ?? false"
              />
            </ae-display-preview>
            <button aeActions aeButton>Préparer</button>
          </ae-alert-card>
        }
      </div>
      <ae-hold-button action="déclencher" (held)="sent.set(true)" />
      @if (sent()) {
        <ae-delivery-report
          heading="9 écrans sur 11 ont reçu l’alerte"
          [unreached]="unreached"
        >
          <strong>Prévenez ces deux endroits autrement.</strong> Leur écran
          n’affiche rien de nouveau.
        </ae-delivery-report>
      }
      <div class="ae-cols-3">
        <ae-display-preview label="fin de l’alerte">
          <ae-alert-screen
            heading="Fin de l’alerte"
            text="Suivez les adultes du lycée."
            icon="check-circle"
            color="green"
          />
        </ae-display-preview>
        <ae-display-preview label="évacuation, en portrait">
          <ae-alert-screen
            heading="Évacuez par la sortie la plus proche"
            icon="person-simple-run"
            orientation="portrait"
          />
        </ae-display-preview>
        <ae-display-preview label="exercice, en portrait">
          <ae-alert-screen
            heading="Mettez-vous à l’abri"
            drill
            orientation="portrait"
          />
        </ae-display-preview>
      </div>
      <ae-section-header heading="Régler une alerte" />
      <div class="ae-cols-2-even">
        <ae-card>
          <ae-field
            label="Consigne"
            [help]="
              order().length +
              ' caractères. ' +
              readable +
              ' au plus pour être lu à 10 mètres.'
            "
          >
            <textarea
              aeInput
              rows="2"
              [value]="order()"
              (input)="order.set($any($event.target).value)"
            ></textarea>
          </ae-field>
          <ae-icon-picker [options]="icons" [(value)]="icon" />
          <ae-alert-color-picker [(value)]="color" />
        </ae-card>
        <ae-card>
          <ae-display-preview thin label="alerte en cours de réglage">
            <ae-alert-screen
              [heading]="order()"
              [icon]="icon() ?? 'warning'"
              [color]="color()"
            />
          </ae-display-preview>
          @if (order().length > readable) {
            <ae-banner tone="warning" heading="Consigne trop longue">
              Le texte devient trop petit pour être lu à 10 mètres.
            </ae-banner>
          }
        </ae-card>
      </div>
    </section>
    <section class="show-block">
      <ae-section-header heading="Gestion des écrans" />
      <ae-card variant="flush">
        <ae-device-row
          online
          name="Hall d’entrée"
          detail="Bâtiment A, rez-de-chaussée. 2 panneaux : changements, messages"
          lastSeen="En ce moment"
        >
          <button aeActions aeButton size="sm">Composer</button>
        </ae-device-row>
        <ae-device-row
          name="Annexe des sports"
          detail="Annexe. 1 panneau : cours"
          lastSeen="Lundi 8 mars à 17 h 42"
        >
          <button aeActions aeButton size="sm">Composer</button>
        </ae-device-row>
      </ae-card>
      <ae-layout-picker [(value)]="layout" />
      <ae-page-strip
        [(pages)]="strip"
        [(selected)]="page"
        (added)="addPage()"
      />
      <ae-panel-slot label="Panneau 1" [value]="panelName()">
        <button aeButton size="sm">Changer</button>
      </ae-panel-slot>
      <ae-panel-picker [groups]="panels()" [(value)]="panel" />
      <ng-template #eventsPreview>
        <ae-display-frame>
          <ae-display-header
            time="9 h 58"
            date="Mardi 9 mars"
            short="MY"
            [school]="school"
          />
          <ae-display-panel heading="Événements">
            <ae-event-list [groups]="events" />
          </ae-display-panel>
        </ae-display-frame>
      </ng-template>
      <ng-template #weatherPreview>
        <ae-display-frame>
          <ae-display-header
            time="9 h 58"
            date="Mardi 9 mars"
            short="MY"
            [school]="school"
          />
          <ae-display-panel heading="Météo">
            <ae-weather [moments]="weather" />
          </ae-display-panel>
        </ae-display-frame>
      </ng-template>
    </section>
  `,
  host: { class: 'ae-page' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DisplaysPage {
  protected readonly school =
    'Lycée général et technologique Marguerite-Yourcenar';
  protected readonly layout = signal<DisplayLayout>('two');
  protected readonly day: Change[] = CHANGES.map((change, index) => ({
    ...change,
    id: String(index),
  }));
  protected readonly today = signal<(Change & { fresh?: boolean })[]>(
    this.day.slice(0, 5),
  );
  protected readonly changes = displayPages(this.today, 7);
  protected readonly rooms: BoardRoom[] = [
    {
      room: 'B201',
      lessons: [
        { classroom: '1re F', subject: 'SES', color: 12 },
        { classroom: '1re C', subject: 'Français', color: 2 },
      ],
    },
    {
      room: 'Laboratoire 2',
      lessons: [
        [
          {
            classroom: '1re A',
            subject: 'SVT',
            color: 9,
            time: '10 h 05',
          },
          {
            classroom: 'Tle C',
            subject: 'Physique-chimie',
            color: 5,
            time: '10 h 35',
          },
        ],
        null,
      ],
    },
    {
      room: 'B203',
      lessons: [
        {
          classroom: '2de G',
          subject: 'Espagnol',
          color: 7,
          time: 'Jusqu’à 10 h 30',
        },
        null,
      ],
    },
    {
      room: 'B204',
      lessons: [
        {
          classroom: '2de B',
          subject: 'Histoire-géographie',
          color: 4,
          substitute: 'Hélène Faure',
        },
        {
          classroom: '2de B',
          subject: 'Histoire-géographie',
          color: 4,
          cancelled: true,
        },
      ],
    },
    {
      room: 'B205',
      lessons: [
        { classroom: '2de A', subject: 'Français', color: 2 },
        { classroom: 'Tle A', subject: 'Philosophie', color: 9 },
      ],
    },
  ];
  protected readonly free = [
    {
      label: 'À cet étage',
      rooms: [
        { room: 'B202', until: '11 h 55' },
        { room: 'B206', until: '10 h 55' },
      ],
    },
  ];
  protected readonly dates = [
    {
      date: 'Lundi 29 mars',
      name: 'Lundi de Pâques',
      detail: 'Férié, pas de cours',
      days: 20,
    },
    {
      date: 'Samedi 3 avril',
      name: 'Vacances de printemps',
      detail: 'Reprise lundi 19 avril',
      days: 25,
    },
    {
      date: 'Jeudi 6 mai',
      name: 'Ascension',
      detail: 'Férié, pas de cours',
      days: 58,
    },
    { date: 'Vendredi 2 juillet', name: 'Fin du 3e trimestre', days: 115 },
  ];
  protected readonly events: DisplayEventGroup[] = [
    {
      label: 'Aujourd’hui',
      events: [
        {
          day: '12 h 15',
          title: 'Club échecs',
          place: 'salle A104',
          audience: 'Ouvert à tous',
        },
      ],
    },
    {
      label: 'Cette semaine',
      events: [
        {
          day: 'Jeudi 11 mars',
          hour: 'La journée',
          title: 'Photos de classe',
          place: 'gymnase',
          audience: 'Toutes les classes',
        },
        {
          day: 'Samedi 13 mars',
          hour: '9 h 00',
          title: 'Portes ouvertes',
          place: 'hall',
          audience: 'Familles et futurs élèves',
        },
      ],
    },
    {
      label: 'Plus tard',
      events: [
        {
          day: 'Jeudi 18 mars',
          hour: '18 h 00',
          title: 'Réunion d’orientation',
          place: 'réfectoire',
          audience: 'Secondes et familles',
        },
        {
          day: 'Lundi 22 mars',
          hour: '12 h 00',
          title: 'Semaine des arts',
          place: 'hall',
          audience: 'Ouvert à tous',
        },
      ],
    },
  ];
  protected readonly nextEvents: DisplayEventGroup[] = [
    {
      label: 'À venir',
      events: this.events.flatMap(({ events }) => events).slice(1, 4),
    },
  ];
  protected readonly courses: MenuCourse[] = [
    {
      label: 'Entrée',
      dishes: [{ name: 'Carottes râpées' }, { name: 'Velouté de potiron' }],
    },
    {
      label: 'Plat',
      dishes: [
        { name: 'Poulet rôti' },
        { name: 'Curry de pois chiches', vegetarian: true },
      ],
    },
    { label: 'Garniture', dishes: [{ name: 'Riz, haricots verts' }] },
    { label: 'Fromage', dishes: [{ name: 'Yaourt ou comté' }] },
    {
      label: 'Dessert',
      dishes: [{ name: 'Pomme' }, { name: 'Compote de poires' }],
    },
  ];
  protected readonly nextMenus: NextMenu[] = [
    {
      day: 'Mercredi 10',
      dishes: [
        { name: 'Lasagnes de bœuf' },
        { name: 'Lasagnes d’épinards', vegetarian: true },
      ],
    },
    {
      day: 'Jeudi 11',
      dishes: [{ name: 'Omelette, pommes de terre', vegetarian: true }],
    },
    {
      day: 'Vendredi 12',
      dishes: [
        { name: 'Poisson pané, brocolis' },
        { name: 'Galette de lentilles', vegetarian: true },
      ],
    },
  ];
  protected readonly covers = [
    { time: '13 h 00', classroom: '2de A', subject: 'Anglais', room: 'B207' },
    { time: '13 h 55', classroom: '2de E', subject: 'Anglais', room: 'A105' },
    { time: '15 h 05', classroom: '1re F', subject: 'Anglais', room: 'A105' },
  ];
  protected readonly weather: WeatherMoment[] = [
    { label: 'Maintenant', sky: 'cloud', temperature: 11 },
    { label: '12 h 00', sky: 'bright', temperature: 14 },
    { label: '17 h 00', sky: 'rain', temperature: 12 },
  ];
  protected readonly news = [
    {
      heading:
        'L’équipe de volley du lycée est qualifiée pour la finale régionale',
      source: 'Journal du lycée, aujourd’hui à 8 h 30',
    },
    {
      heading: 'La médiathèque ouvre aussi le dimanche après-midi',
      source: 'Site de la ville, hier à 17 h 00',
    },
    {
      heading: 'Le concours de nouvelles est ouvert jusqu’au 26 mars',
      source: 'CDI, hier à 9 h 15',
    },
  ];
  protected readonly buses: {
    line: string;
    icon?: IconName;
    color?: string;
    textColor?: string;
    round?: boolean;
    destination: string;
    minutes: number;
    time?: string;
    notice?: string;
  }[] = [
    {
      line: 'B',
      color: '#e50040',
      textColor: '#ffffff',
      round: true,
      destination: 'Gare',
      minutes: 3,
    },
    {
      line: '2',
      color: '#2da3dd',
      textColor: '#ffffff',
      destination: 'Centre-ville',
      minutes: 8,
    },
    {
      line: 'Train',
<<<<<<< HEAD
      icon: 'train',
=======
>>>>>>> origin/main
      destination: 'Bordeaux Saint-Jean',
      minutes: 49,
      time: '10 h 47',
    },
    {
      line: 'EXP',
      color: '#ede33d',
      textColor: '#ffffff',
      destination: 'Les Tilleuls',
      minutes: 15,
      notice: 'Arrêt déplacé place de la Mairie',
    },
    {
      line: 'T3a',
      color: '#831f82',
      textColor: '#ffffff',
      round: true,
      destination: 'Université',
      minutes: 19,
    },
  ];
  protected readonly posters = {
    tall: poster(600, 888, 'Portes ouvertes'),
    wide: poster(1300, 731, 'Semaine des arts'),
  };
  protected readonly doors: {
    label: string;
    room: string;
    time: string;
    state: DoorState;
    next?: DoorLesson;
    rest?: DoorLesson[];
    stale?: string;
  }[] = [
    {
      label: 'salle occupée',
      room: 'B204',
      time: '10 h 20',
      state: {
        kind: 'lesson',
        classroom: '2de B',
        subject: 'Histoire-géographie',
        color: 4,
        from: '10 h 05',
        to: '11 h 00',
        substitute: 'Hélène Faure',
      },
      next: AFTERNOON[1],
      rest: AFTERNOON,
    },
    {
      label: 'cours déplacé',
      room: 'B204',
      time: '10 h 02',
      state: {
        kind: 'moved',
        lesson: '2de B, Français, 10 h 05',
        room: 'A112',
      },
      next: AFTERNOON[1],
      rest: [
        {
          time: '10 h 05',
          classroom: '2de B',
          subject: 'Français',
          change: 'room',
          room: 'A112',
        },
        ...AFTERNOON.slice(1),
      ],
    },
    {
      label: 'salle libre, sans réseau',
      room: 'B204',
      time: '11 h 10',
      state: { kind: 'free', until: '13 h 00' },
      next: AFTERNOON[1],
      rest: AFTERNOON,
      stale: '10 h 41',
    },
    {
      label: 'salle fermée',
      room: 'Gymnase',
      time: '9 h 58',
      state: {
        kind: 'closed',
        detail: 'Les cours ont lieu ailleurs. Votre salle est dans Gadia.',
      },
    },
    {
      label: 'fin des cours',
      room: 'B204',
      time: '17 h 05',
      state: {
        kind: 'over',
        detail: 'Demain, premier cours à 8 h 00\n2de F, Mathématiques',
      },
    },
  ];
  protected readonly panel = signal<string | null>('events');
  private readonly eventsPreview =
    viewChild<TemplateRef<unknown>>('eventsPreview');
  private readonly weatherPreview =
    viewChild<TemplateRef<unknown>>('weatherPreview');
  protected readonly panels = computed<PanelGroup[]>(() => [
    {
      label: 'Vie du lycée',
      options: [
        {
          value: 'events',
          label: 'Événements',
          preview: this.eventsPreview(),
        },
      ],
    },
    {
      label: 'Informations extérieures',
      options: [
        { value: 'weather', label: 'Météo', preview: this.weatherPreview() },
      ],
    },
  ]);
  protected readonly panelName = computed(
    () =>
      this.panels()
        .flatMap(({ options }) => options)
        .find(({ value }) => value === this.panel())?.label ?? 'Aucun',
  );
  protected readonly sent = signal(false);
  protected readonly alerts: {
    heading: string;
    order: string;
    text?: string;
    icon: IconName;
    color: AlertColor;
    drill?: boolean;
    reach: string;
    detail: string;
  }[] = [
    {
      heading: 'Évacuer',
      order: 'Évacuez par la sortie la plus proche',
      icon: 'person-simple-run',
      color: 'red',
      reach: '11 écrans.',
      detail: 'Tous les écrans du lycée',
    },
    {
      heading: 'Se mettre à l’abri',
      order: 'Mettez-vous à l’abri',
      text: 'Rentrez, puis fermez portes et fenêtres.',
      icon: 'house',
      color: 'blue',
      reach: '11 écrans.',
      detail: 'Tous les écrans du lycée',
    },
    {
      heading: 'Intrusion',
      order: 'Alerte intrusion',
      text: 'Appliquez la consigne de sûreté du lycée.',
      icon: 'warning',
      color: 'black',
      reach: '1 écran.',
      detail:
        'Salle des professeurs seulement. Les écrans publics ne changent pas.',
    },
    {
      heading: 'Exercice',
      order: 'Évacuez par la sortie la plus proche',
      icon: 'person-simple-run',
      color: 'red',
      drill: true,
      reach: '11 écrans.',
      detail: 'Tous les écrans du lycée',
    },
  ];
  protected readonly readable = ALERT_READABLE_LENGTH;
  protected readonly icons = ALERT_ICONS;
  protected readonly order = signal(
    'Rejoignez la salle la plus proche et restez-y',
  );
  protected readonly icon = signal<IconName | null>('door-open');
  protected readonly color = signal<AlertColor>('purple');
  protected readonly sequence = displaySequence(
    signal([
      { id: 'changes', seconds: 10 },
      { id: 'events', seconds: 10 },
      { id: 'message', seconds: 15 },
    ]),
  );
  protected readonly strip = signal<StripPage[]>([
    { id: 'events', label: 'Événements', detail: '10 s, tout le temps' },
    { id: 'poster', label: 'Image ou affiche', detail: '15 s, le matin' },
    { id: 'changes', label: 'Changements du jour', detail: '20 s' },
  ]);
  protected readonly page = signal<string | undefined>('poster');
  protected readonly unreached = [
    {
      name: 'Annexe des sports',
      detail: 'Hors ligne depuis lundi 8 mars à 17 h 42',
    },
    { name: 'CDI', detail: 'Hors ligne depuis 8 h 10' },
  ];

  protected addChange() {
    this.today.update(([first, ...others]) => [
      first,
      {
        id: `new-${others.length}`,
        time: '10 h 05',
        classroom: '1re C',
        subject: 'Anglais',
        change: 'room',
        room: 'A108',
        fresh: true,
      },
      ...others,
    ]);
  }

  protected cancelFirst() {
    this.today.update(([first, ...others]) => [
      { ...first, change: 'cancelled', room: undefined },
      ...others,
    ]);
  }

  protected addPage() {
    const id = `page-${Date.now()}`;
    this.strip.update((pages) => [
      ...pages,
      { id, label: 'Messages', detail: '10 s, tout le temps' },
    ]);
    this.page.set(id);
  }
}
