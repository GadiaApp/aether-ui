import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import {
  AeAbsenceFileChip,
  AeActions,
  AeButton,
  AeCard,
  AeChangeList,
  AeChangeLog,
  AeChildPicker,
  AeChoiceList,
  AeConflictingFacts,
  AeContactRow,
  AeDayNav,
  AeFreshness,
  AeIconButton,
  AeLessonRow,
  AeLessonToFix,
  AeNotifyBlock,
  AeOverviewTable,
  AePageHeader,
  AePrintSheet,
  AeRecipientsSummary,
  AeRequestCard,
  AeRollCall,
  AeRollCallGroup,
  AeRollCallRow,
  AeSectionHeader,
  AeStepForm,
  AeSummaryBar,
  AeSyncStatus,
  AeTaskLine,
  AeTaskTile,
  AeTimetable,
  AttendanceStatus,
  Fact,
  LessonChangeDay,
  OverviewRow,
  TimetableCourse,
} from '@gadia/aether-ui';

@Component({
  selector: 'show-school-day',
  imports: [
    AeAbsenceFileChip,
    AeActions,
    AeButton,
    AeCard,
    AeChangeList,
    AeChangeLog,
    AeChildPicker,
    AeChoiceList,
    AeConflictingFacts,
    AeContactRow,
    AeDayNav,
    AeFreshness,
    AeIconButton,
    AeLessonRow,
    AeLessonToFix,
    AeNotifyBlock,
    AeOverviewTable,
    AePageHeader,
    AePrintSheet,
    AeRecipientsSummary,
    AeRequestCard,
    AeRollCall,
    AeRollCallGroup,
    AeRollCallRow,
    AeSectionHeader,
    AeStepForm,
    AeSummaryBar,
    AeSyncStatus,
    AeTaskLine,
    AeTaskTile,
    AeTimetable,
  ],
  template: `
    <ae-page-header
      heading="Journée"
      subtitle="Appel, absences et emploi du temps au quotidien"
    />
    <section class="show-block">
      <ae-section-header heading="Appel d’une classe" />
      <ae-card variant="flush">
        <ae-roll-call twoColumns label="Appel de la 2de B, 10 h 05">
          <ae-roll-call-group heading="À vérifier d’abord">
            @for (pupil of toCheck; track pupil.name) {
              <ae-roll-call-row
                [excludable]="false"
                [student]="pupil.name"
                [detail]="pupil.detail"
                [status]="pupil.status"
                [minutes]="pupil.minutes"
              />
            }
          </ae-roll-call-group>
          <ae-roll-call-group heading="Les autres élèves">
            @for (name of others; track name) {
              <ae-roll-call-row [excludable]="false" [student]="name" />
            }
          </ae-roll-call-group>
        </ae-roll-call>
        <ae-summary-bar summary="1 absent, 1 retard">
          <ae-sync-status state="unfinished" />
          <button aeActions aeButton variant="primary">Terminer l’appel</button>
        </ae-summary-bar>
      </ae-card>
      <ae-card variant="flush" class="show-phone">
        <ae-roll-call label="Appel de la 2de B, sur un téléphone">
          @for (pupil of toCheck; track pupil.name) {
            <ae-roll-call-row
              compact
              [student]="pupil.name"
              [detail]="pupil.detail"
              [status]="pupil.status"
              [minutes]="pupil.minutes"
            />
          }
        </ae-roll-call>
      </ae-card>
      <div class="show-line">
        <ae-sync-status state="sending" />
        <ae-sync-status state="received" time="10 h 14" />
        <ae-sync-status state="kept" />
        <ae-sync-status state="failed" />
        <ae-freshness time="10 h 21" />
        <ae-freshness stale time="9 h 41" />
      </div>
    </section>
    <section class="show-block">
      <ae-section-header heading="Suivi des absences" />
      <div class="show-line">
        <ae-absence-file-chip state="to-justify" />
        <ae-absence-file-chip state="sent" />
        <ae-absence-file-chip state="justified" />
        <ae-absence-file-chip state="accepted" />
        <ae-absence-file-chip state="refused" />
        <ae-absence-file-chip state="incomplete" />
        <ae-absence-file-chip state="announced" />
      </div>
      <div class="ae-cols-2-even">
        <ae-task-tile heading="Appels pas faits" [count]="2">
          <li aeTaskLine>
            2de B, 10 h 05<button aeActions aeButton size="sm">Relancer</button>
          </li>
          <li aeTaskLine>
            1re C, 10 h 05<button aeActions aeButton size="sm">Relancer</button>
          </li>
        </ae-task-tile>
        <ae-task-tile
          heading="Familles à prévenir"
          done="Toutes les familles sont prévenues"
          [count]="0"
        />
        <ae-card heading="Avant d’envoyer">
          <ae-recipients-summary [people]="people" />
        </ae-card>
        <ae-card heading="Historique">
          <ae-change-log [entries]="log" />
        </ae-card>
        <ae-card heading="À vérifier">
          <ae-conflicting-facts [facts]="facts" />
        </ae-card>
        <ae-card heading="Responsables">
          <ae-contact-row
            name="Sofia Garcia"
            link="Mère"
            access="Accès complet"
            phone="06 00 00 00 00"
          >
            <button
              aeIconButton
              icon="envelope-simple"
              label="Écrire à Sofia Garcia"
            ></button>
          </ae-contact-row>
          <ae-contact-row name="Luis Garcia" link="Père" />
        </ae-card>
      </div>
      <div class="show-phone show-block">
        <ae-request-card heading="Une absence attend votre réponse">
          Zoé était absente mardi 9 mars, de 8 h à 10 h.
          <button aeActions aeButton variant="primary">
            Justifier l’absence
          </button>
        </ae-request-card>
        <ae-step-form
          class="show-step"
          about="Absence du 9 mars, Zoé"
          heading="Pourquoi Zoé était-elle absente ?"
          [step]="1"
          [steps]="3"
          [ready]="motive() !== null"
        >
          <ae-choice-list
            label="Motif"
            [options]="motives"
            [(value)]="motive"
          />
        </ae-step-form>
      </div>
    </section>
    <section class="show-block">
      <ae-section-header heading="Emploi du temps du jour" />
      <div class="show-phone show-block">
        <ae-child-picker
          [withAll]="false"
          [children]="children"
          [(chosen)]="child"
        />
        <ae-day-nav
          [day]="day()"
          [isToday]="offset() === 0"
          (moved)="offset.set(offset() + $event)"
          (todayAsked)="offset.set(0)"
        />
        <ae-lesson-row
          subject="Mathématiques"
          room="A108"
          teacher="Nadia Benali"
          moment="past"
          [from]="8"
          [to]="8.92"
        />
        <ae-lesson-row
          subject="Histoire-géographie, géopolitique et sciences politiques"
          room="B204"
          teacher="Hélène Faure"
          moment="now"
          change="substitute"
          before="Marc Lemoine"
          [from]="10.0834"
          [to]="11"
        />
        <ae-lesson-row
          subject="Anglais"
          room="A112"
          moment="next"
          change="room"
          before="B201"
          [from]="11"
          [to]="11.92"
        />
        <ae-lesson-row
          subject="Histoire"
          room="B204"
          change="cancelled"
          [from]="14"
          [to]="15"
        />
        <ae-change-list [days]="changes" />
      </div>
    </section>
    <section class="show-block">
      <ae-section-header heading="Vue d’ensemble" />
      <ae-overview-table
        label="Classes, mardi 9 mars"
        rowLabel="Classe"
        [hours]="hours"
        [rows]="rows"
      />
      <ae-print-sheet
        heading="2de B"
        subtitle="Lycée Marguerite-Yourcenar, semaine A"
        printedOn="9 mars 2027 à 9 h 58"
      >
        <ae-timetable
          label="Emploi du temps de la 2de B, à imprimer"
          [days]="days"
          [courses]="courses"
          [startHour]="8"
          [endHour]="12"
        />
      </ae-print-sheet>
    </section>
    <section class="show-block">
      <ae-section-header heading="Remplacements" />
      <ae-card variant="flush">
        <ae-lesson-to-fix
          time="10 h 05"
          classroom="2de B"
          subject="Histoire-géographie"
          room="B204"
          teacher="Marc Lemoine"
          outcome="substitute"
          decision="Assuré par Hélène Faure"
        />
        <ae-lesson-to-fix
          time="11 h"
          classroom="2de B"
          subject="Histoire-géographie"
          room="B204"
          teacher="Marc Lemoine"
        >
          <button aeActions aeButton size="sm">Choisir une solution</button>
        </ae-lesson-to-fix>
      </ae-card>
      <div class="ae-cols-2-even">
        <ae-choice-list
          label="Qui remplace Marc Lemoine ?"
          [options]="candidates"
          [(value)]="candidate"
        />
        <ae-notify-block
          sentAt="demain à 7 h"
          [groups]="groups"
          [(urgent)]="urgent"
        />
      </div>
    </section>
  `,
  host: { class: 'ae-page' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SchoolDayPage {
  protected readonly toCheck: {
    name: string;
    detail: string;
    status: AttendanceStatus;
    minutes: number | null;
  }[] = [
    {
      name: 'Zoé Garcia',
      detail: 'Absente au cours précédent',
      status: 'absent',
      minutes: null,
    },
    {
      name: 'Émile Colin',
      detail: 'En retard ce matin',
      status: 'late',
      minutes: 8,
    },
  ];
  protected readonly others = ['Awa Traoré', 'Hugo Bernard', 'Tom Leroy'];
  protected readonly people = [
    { id: '1', name: 'Sofia Garcia', detail: 'Mère de Zoé Garcia' },
    { id: '2', name: 'Luis Garcia', detail: 'Père de Zoé Garcia' },
    { id: '3', name: 'Anne Colin', detail: 'Mère d’Émile Colin' },
    { id: '4', name: 'Paul Colin', detail: 'Père d’Émile Colin' },
    { id: '5', name: 'Fatou Traoré', detail: 'Mère d’Awa Traoré' },
    { id: '6', name: 'Issa Traoré', detail: 'Père d’Awa Traoré' },
    { id: '7', name: 'Julie Leroy', detail: 'Mère de Tom Leroy' },
  ];
  protected readonly log = [
    {
      who: 'Karim Haddad',
      when: '9 mars à 12 h 10',
      what: 'Fin corrigée',
      before: '11 h',
      after: '11 h 55',
    },
    {
      who: 'Marc Lemoine',
      when: '9 mars à 8 h 09',
      what: 'Absence notée pendant l’appel',
    },
  ];
  protected readonly facts: [Fact, Fact] = [
    {
      id: 'absent',
      text: 'Absente',
      source: 'Appel de Nadia Benali',
      time: '10 h 09',
      keep: 'Garder l’absence',
    },
    {
      id: 'nurse',
      text: 'À l’infirmerie',
      source: 'Vie scolaire',
      time: '10 h 02',
      keep: 'Garder le passage',
    },
  ];
  protected readonly motives = [
    { value: 'ill', label: 'Maladie' },
    { value: 'appointment', label: 'Rendez-vous médical' },
    { value: 'family', label: 'Raison familiale' },
    { value: 'other', label: 'Autre' },
  ];
  protected readonly motive = signal<string | null>('ill');
  protected readonly children = [
    { id: 'zoe', name: 'Zoé Garcia', classroom: '2de B' },
    { id: 'leo', name: 'Léo Garcia', classroom: '1re C' },
  ];
  protected readonly child = signal<string | null>('zoe');
  protected readonly offset = signal(1);
  protected readonly day = computed(() =>
    new Date(2027, 2, 9 + this.offset()).toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }),
  );
  protected readonly changes: LessonChangeDay[] = [
    {
      label: 'Mercredi 10 mars',
      changes: [
        {
          change: 'room',
          time: '9 h',
          subject: 'Anglais',
          before: 'B201',
          after: 'A112',
        },
        { change: 'cancelled', time: '11 h', subject: 'Histoire-géographie' },
      ],
    },
  ];
  protected readonly hours = ['8 h', '9 h', '10 h 05', '11 h'];
  protected readonly rows: OverviewRow[] = [
    {
      id: '2b',
      label: '2de B',
      detail: '30 élèves',
      slots: [
        { courses: [{ subject: 'Mathématiques', room: 'A108' }], columns: 2 },
        {
          courses: [
            { subject: 'Histoire', room: 'B204', variant: 'substitute' },
          ],
        },
        { courses: [] },
      ],
    },
    {
      id: '1c',
      label: '1re C',
      slots: [
        { courses: [] },
        {
          courses: [
            { subject: 'Espagnol', room: 'A110' },
            { subject: 'Italien', room: 'A112' },
          ],
        },
        { courses: [{ subject: 'Physique-chimie', room: 'Labo 2' }] },
        { courses: [{ subject: 'EPS', room: 'Gymnase' }] },
      ],
    },
  ];
  protected readonly days = [
    { label: 'Lundi', date: '8' },
    { label: 'Mardi', date: '9' },
  ];
  protected readonly courses: TimetableCourse[] = [
    { day: 0, from: 8, to: 10, subject: 'Mathématiques', room: 'A108' },
    {
      day: 1,
      from: 10,
      to: 11,
      subject: 'Histoire',
      room: 'B204',
      variant: 'cancelled',
    },
  ];
  protected readonly candidates = [
    {
      value: 'faure',
      label: 'Hélène Faure',
      hint: 'Libre à cette heure, a déjà la 2de B',
    },
    {
      value: 'petit',
      label: 'Claire Petit',
      hint: 'Libre à cette heure, même matière',
    },
  ];
  protected readonly candidate = signal<string | null>(null);
  protected readonly groups = [
    { label: 'Élèves de 2de B', count: 30 },
    { label: 'Responsables', count: 51 },
  ];
  protected readonly urgent = signal(false);
}
