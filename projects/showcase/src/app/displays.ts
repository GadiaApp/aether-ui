import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  AeActions,
  AeButton,
  AeCard,
  AeChangeRow,
  AeCountdownDate,
  AeDeviceRow,
  AeDisplayFrame,
  AeDisplayHeader,
  AeDisplayMessage,
  AeDisplayPanel,
  AeDisplayPreview,
  AeFreeRoomList,
  AeLayoutPicker,
  AePageHeader,
  AePairingCode,
  AeRoomBoard,
  AeSectionHeader,
  AeUrgentScreen,
  BoardRoom,
  CourseChange,
  DisplayLayout,
  displayPages,
} from '@gadia/aether-ui';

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
    classroom: 'Tle D',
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

@Component({
  selector: 'show-displays',
  imports: [
    AeActions,
    AeButton,
    AeCard,
    AeChangeRow,
    AeCountdownDate,
    AeDeviceRow,
    AeDisplayFrame,
    AeDisplayHeader,
    AeDisplayMessage,
    AeDisplayPanel,
    AeDisplayPreview,
    AeFreeRoomList,
    AeLayoutPicker,
    AePageHeader,
    AePairingCode,
    AeRoomBoard,
    AeSectionHeader,
    AeUrgentScreen,
  ],
  template: `
    <ae-page-header
      heading="Écrans"
      subtitle="Écrans d’information du hall et des étages, en aperçu"
    />
    <section class="show-block">
      <ae-section-header heading="Hall" />
      <ae-display-preview label="hall, changements du jour et messages">
        <ae-display-frame layout="two" [side]="468">
          <ae-display-header
            time="9 h 58"
            date="Mardi 9 mars"
            week="A"
            next="10 h 05"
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
            next="10 h 05"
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
      <ae-section-header heading="Portrait" />
      <div class="ae-cols-3">
        <ae-display-preview label="hall en portrait">
          <ae-display-frame orientation="portrait" layout="two">
            <ae-display-header
              time="9 h 58"
              date="Mardi 9 mars"
              week="A"
              next="10 h 05"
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
    </section>
  `,
  host: { class: 'ae-page' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DisplaysPage {
  protected readonly school = 'Lycée Marguerite-Yourcenar';
  protected readonly layout = signal<DisplayLayout>('two');
  protected readonly day: Change[] = CHANGES.map((change, index) => ({
    ...change,
    id: String(index),
  }));
  protected readonly changes = displayPages(signal(this.day), 7);
  protected readonly rooms: BoardRoom[] = [
    {
      room: 'B201',
      lessons: [
        { classroom: '1re F', subject: 'SES', color: 12 },
        { classroom: '1re C', subject: 'Français', color: 2 },
      ],
    },
    { room: 'B202', lessons: [null, null] },
    {
      room: 'B203',
      lessons: [{ classroom: '2de G', subject: 'Espagnol', color: 7 }, null],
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
}
