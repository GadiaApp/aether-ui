import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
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
  formerRoom?: string;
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
    time: '10 h 05',
    classroom: '1re C',
    subject: 'Anglais',
    change: 'room',
    room: 'A112',
    formerRoom: 'B201',
  },
  {
    time: '11 h',
    classroom: '2de B',
    subject: 'Histoire-géographie',
    change: 'cancelled',
  },
  {
    time: '14 h',
    classroom: 'Tle A',
    subject: 'Histoire-géographie, géopolitique et sciences politiques',
    change: 'moved',
    room: 'B105',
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
        <ae-display-frame layout="wide-first">
          <ae-display-header
            time="9 h 58"
            date="Mardi 9 mars"
            week="A"
            next="10 h 05"
            moment="break"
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
                [formerRoom]="item.formerRoom"
              />
            }
          </ae-display-panel>
          <ae-display-panel heading="Messages">
            <ae-display-message
              text="Photos de classe jeudi matin, dans le gymnase."
            />
            <ae-display-message text="Le CDI ferme à 16 h aujourd’hui." />
          </ae-display-panel>
        </ae-display-frame>
      </ae-display-preview>
    </section>
    <section class="show-block">
      <ae-section-header heading="Étage" />
      <ae-display-preview
        data-theme="dark"
        label="étage, cours par salle et salles libres"
      >
        <ae-display-frame layout="wide-first">
          <ae-display-header
            time="9 h 58"
            date="Mardi 9 mars"
            week="A"
            staleSince="9 h 41"
            [school]="school"
          />
          <ae-display-panel heading="Cours par salle">
            <ae-room-board [rooms]="rooms" />
          </ae-display-panel>
          <ae-display-panel heading="Salles libres">
            <ae-free-room-list [groups]="free" />
          </ae-display-panel>
        </ae-display-frame>
      </ae-display-preview>
    </section>
    <section class="show-block">
      <ae-section-header heading="Autres écrans" />
      <div class="ae-cols-3">
        <ae-display-preview label="hall en portrait">
          <ae-display-frame orientation="portrait" layout="two">
            <ae-display-header
              time="9 h 58"
              date="Mardi 9 mars"
              next="10 h 05"
              [school]="school"
            />
            <ae-display-panel
              heading="Changements du jour"
              empty="Aucun changement aujourd’hui"
            />
            <ae-display-panel heading="Prochaines dates">
              <ae-countdown-date
                name="Fin du trimestre"
                date="Mercredi 10 mars"
                [days]="1"
              />
              <ae-countdown-date
                name="Vacances de printemps"
                date="Samedi 10 avril"
                [days]="32"
              />
            </ae-display-panel>
          </ae-display-frame>
        </ae-display-preview>
        <ae-display-preview label="message urgent">
          <ae-urgent-screen
            text="Les cours de l’après-midi sont annulés. Les bus partent à 13 h."
            [school]="school"
          />
        </ae-display-preview>
        <ae-display-preview label="écran à relier">
          <ae-pairing-code code="K7MPX4RT" />
        </ae-display-preview>
      </div>
    </section>
    <section class="show-block">
      <ae-section-header heading="Gestion des écrans" />
      <ae-card variant="flush">
        <ae-device-row
          online
          name="Hall"
          place="Bâtiment A, entrée"
          lastSeen="à 9 h 57"
        >
          <button aeActions aeButton size="sm">Composer</button>
        </ae-device-row>
        <ae-device-row
          name="Étage 2"
          place="Bâtiment B, escalier"
          lastSeen="hier à 18 h"
        />
      </ae-card>
      <ae-layout-picker [(value)]="layout" />
    </section>
  `,
  host: { class: 'ae-page' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DisplaysPage {
  protected readonly school = 'Lycée Marguerite-Yourcenar';
  protected readonly layout = signal<DisplayLayout>('wide-first');
  private readonly all = computed(() =>
    [0, 1, 2].flatMap((day) =>
      CHANGES.map((change, index) => ({ ...change, id: `${day}-${index}` })),
    ),
  );
  protected readonly changes = displayPages<Change>(this.all, 5);
  protected readonly rooms: BoardRoom[] = [
    {
      room: 'B204',
      now: { time: '9 h', classroom: '2de B', subject: 'Mathématiques' },
      next: [
        {
          time: '10 h 05',
          classroom: '2de B',
          subject: 'Histoire-géographie',
          change: 'substitute',
        },
        {
          time: '11 h',
          classroom: '2de B',
          subject: 'Histoire-géographie',
          change: 'cancelled',
        },
      ],
    },
    {
      room: 'B205',
      next: [{ time: '10 h 05', classroom: 'Groupe', subject: 'Espagnol' }],
    },
  ];
  protected readonly free = [
    {
      label: 'Bâtiment A',
      rooms: [
        { room: 'A108', until: '11 h 55' },
        { room: 'A110', until: '11 h' },
      ],
    },
    { label: 'Bâtiment B', rooms: [{ room: 'B101', until: '14 h' }] },
  ];
}
