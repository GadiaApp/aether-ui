import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  AeActions,
  AeButton,
  AeCard,
  AeChildPicker,
  AeChoiceList,
  AeIconButton,
  AePageHeader,
  AeSectionHeader,
  AeStepForm,
} from '@gadia/aether-ui';
import {
  AeAbsenceFileChip,
  AeChangeLog,
  AeConflictingFacts,
  AeContactRow,
  AeFreshness,
  AeRecipientsSummary,
  AeRequestCard,
  AeRollCall,
  AeRollCallGroup,
  AeRollCallRow,
  AeSummaryBar,
  AeSyncStatus,
  AeTaskLine,
  AeTaskTile,
  AttendanceStatus,
  Fact,
} from '@gadia/aether-ui/attendance';
import {
  AeChangeList,
  AeDayNav,
  AeDayPicker,
  AeLessonPause,
  AeLessonRow,
  AeLessonToFix,
  AeNotifyBlock,
  AeOverviewTable,
  AePrintSheet,
  AeTimetable,
  LessonChange,
  OverviewRow,
  TimetableCourse,
} from '@gadia/aether-ui/timetable';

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
    AeDayPicker,
    AeLessonPause,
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
          @for (pupil of pupils; track pupil.name) {
            <ae-roll-call-row
              withMenu
              [excludable]="false"
              [student]="pupil.name"
              [detail]="pupil.detail"
              [status]="pupil.status"
              [minutes]="pupil.minutes"
            />
          }
        </ae-roll-call>
      </ae-card>
      <ae-summary-bar summary="2 absents, 1 retard">
        <ae-sync-status state="unfinished" />
        <button aeActions aeButton variant="primary">Terminer l’appel</button>
      </ae-summary-bar>
      <ae-card variant="flush" class="show-phone">
        <ae-roll-call label="Appel de la 2de B, sur un téléphone">
          <ae-roll-call-group heading="À vérifier d’abord">
            @for (pupil of pupils.slice(0, 4); track pupil.name) {
              <ae-roll-call-row
                compact
                withMenu
                arrival="10 h 13"
                [student]="pupil.name"
                [detail]="pupil.detail"
                [status]="pupil.status"
                [minutes]="pupil.minutes"
              />
            }
          </ae-roll-call-group>
          <ae-roll-call-group heading="Les autres élèves">
            <ae-roll-call-row
              compact
              withMenu
              student="Fontaine Jade"
              left="Infirmerie depuis 10 h 20"
            >
              <button aeActions aeButton>Noter le retour</button>
            </ae-roll-call-row>
            <ae-roll-call-row
              compact
              withMenu
              student="Garnier Adam"
              status="exempt"
            />
          </ae-roll-call-group>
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
        <ae-task-tile heading="2 justificatifs à traiter">
          <li
            aeTaskLine
            heading="Colin Émile, 2de B"
            detail="Jeudi 4 mars, de 10 h 05 à 11 h 55"
          >
            <button aeActions aeButton size="sm">Ouvrir</button>
          </li>
          <li
            aeTaskLine
            heading="Ferrand Lina, Tle A"
            detail="Lundi 8 mars, le matin"
          >
            <button aeActions aeButton size="sm">Ouvrir</button>
          </li>
        </ae-task-tile>
        <ae-task-tile
          heading="Tous les appels sont faits"
          done="Pour le cours de 10 h 05."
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
            access="accès complet"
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
        <ae-request-card heading="Jeudi 4 mars, de 10 h 05 à 11 h 55">
          Émile a manqué Français et Anglais.
          <button aeActions aeButton block size="lg" variant="primary">
            Justifier cette absence
          </button>
        </ae-request-card>
        <ae-step-form
          class="show-step"
          heading="Justifier une absence"
          about="Émile, jeudi 4 mars, de 10 h 05 à 11 h 55"
          question="Quel est le motif ?"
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
        <ae-change-list [changes]="changes" [(open)]="changesOpen" />
        <ae-day-nav
          [first]="day() === 0"
          [last]="day() === 4"
          (moved)="day.set(day() + $event)"
        >
          <ae-day-picker [days]="week" [today]="1" [(chosen)]="day" />
        </ae-day-nav>
        <ae-lesson-row
          subject="Mathématiques"
          room="B204"
          moment="now"
          change="substitute"
          changeText="Remplacé par Enzo Rey"
          [from]="8.9167"
          [to]="9.8334"
        />
        <ae-lesson-row
          subject="Histoire-géographie, géopolitique et sciences politiques"
          room="B204"
          moment="next"
          startsIn="55 minutes"
          change="substitute"
          changeText="Remplacé par Hélène Faure"
          [from]="10.0834"
          [to]="11"
        />
        <ae-lesson-row
          subject="Histoire-géographie"
          teacher="Marc Lemoine"
          room="B204"
          change="cancelled"
          [from]="11"
          [to]="11.9167"
        />
        <ae-lesson-pause meal [from]="11.9167" [to]="13.9167" />
        <ae-lesson-row
          subject="EPS"
          teacher="Thomas Girard"
          room="Gymnase"
          [from]="13.9167"
          [to]="16"
        />
      </div>
    </section>
    <section class="show-block">
      <ae-section-header heading="Vue d’ensemble" />
      <ae-overview-table
        label="Classes, mardi 9 mars"
        rowLabel="Classe"
        [hours]="hours"
        [rows]="rows"
        [(freeAt)]="freeAt"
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
          end="11 h"
          classroom="2de B"
          subject="Histoire-géographie"
          detail="B204, 30 élèves"
          urgency="Dans 2 heures"
        >
          <button aeActions aeButton size="sm">Remplacer</button>
          <button aeActions aeButton size="sm">Annuler</button>
        </ae-lesson-to-fix>
        <ae-lesson-to-fix
          time="8 h 55"
          classroom="2de B"
          subject="Mathématiques"
          decision="Remplacé par Enzo Rey"
          detail="Jusqu’au 21 mars. Fait par Jade Brun le 2 mars"
        />
      </ae-card>
      <div class="ae-cols-2-even">
        <ae-choice-list
          cards
          label="Professeurs de la classe, libres"
          [options]="candidates"
          [(value)]="candidate"
        />
        <ae-notify-block
          people="30 élèves et 51 responsables"
          seenAt="lundi à 7 h"
          [(urgent)]="urgent"
        />
      </div>
    </section>
  `,
  host: { class: 'ae-page' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SchoolDayPage {
  protected readonly pupils: {
    name: string;
    detail?: string;
    status: AttendanceStatus;
    minutes: number | null;
  }[] = [
    {
      name: 'Barbier Maël',
      detail: 'Absence annoncée par la famille',
      status: 'absent',
      minutes: null,
    },
    {
      name: 'Haddad Chloé',
      detail: 'Absente au cours de 8 h 55',
      status: 'absent',
      minutes: null,
    },
    { name: 'Colin Émile', status: 'late', minutes: 8 },
    {
      name: 'de Montalembert-Lacroix Anne-Charlotte',
      status: 'present',
      minutes: null,
    },
    { name: 'Benoît Sacha', status: 'present', minutes: null },
    { name: 'Vidal Nino', status: 'present', minutes: null },
  ];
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
  protected readonly day = signal(1);
  protected readonly week = [
    { label: 'Lundi', date: '8' },
    { label: 'Mardi', date: '9' },
    { label: 'Mercredi', date: '10' },
    { label: 'Jeudi', date: '11' },
    { label: 'Vendredi', date: '12' },
  ];
  protected readonly changesOpen = signal(true);
  protected readonly changes: LessonChange[] = [
    {
      id: 'cancelled',
      when: 'Aujourd’hui, 11 h',
      subject: 'Histoire-géographie',
      change: 'cancelled',
      text: 'Annulé',
    },
    {
      id: 'room',
      when: 'Jeudi 11 mars, 10 h 05',
      subject: 'Français',
      change: 'room',
      text: 'Salle changée : A112',
    },
  ];
  protected readonly freeAt = signal<number | null>(3);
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
      hint: 'Français',
      aside: '3 h aujourd’hui',
    },
    {
      value: 'petit',
      label: 'Claire Petit',
      hint: 'Anglais',
      aside: '5 h aujourd’hui',
    },
  ];
  protected readonly candidate = signal<string | null>(null);
  protected readonly urgent = signal(false);
}
