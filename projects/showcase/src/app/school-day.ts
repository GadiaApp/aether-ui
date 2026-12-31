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
  AeChildPicker,
  AeChoiceList,
  AeField,
  AeIconButton,
  AeInput,
  AePageHeader,
  AeSectionHeader,
  AeStepForm,
  subjectClass,
  AeSegmentedControl,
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
  AeOverviewSheet,
  AeOverviewTable,
  AeOverviewWeek,
  AePrintSheet,
  AeScheduleWeek,
  AeTimetable,
  LessonChange,
  OverviewRow,
  ScheduleLesson,
  TimetableCourse,
  AeDetailActions,
  AeDetailBody,
  AeDetailLayout,
  DetailKind,
  AePickMany,
  AeFactList,
  DetailFact,
  ItemPreview,
  ItemStatus,
} from '@gadia/aether-ui/timetable';

@Component({
  selector: 'show-school-day',
  imports: [
    AeSegmentedControl,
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
    AeDetailActions,
    AeDetailBody,
    AeDetailLayout,
    AePickMany,
    AeFactList,
    AeFreshness,
    AeField,
    AeIconButton,
    AeInput,
    AeDayPicker,
    AeLessonPause,
    AeLessonRow,
    AeLessonToFix,
    AeNotifyBlock,
    AeOverviewSheet,
    AeOverviewTable,
    AeOverviewWeek,
    AePageHeader,
    AePrintSheet,
    AeScheduleWeek,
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
        <ae-step-form
          class="show-step"
          heading="Annoncer une absence"
          action="Prévenir le lycée"
        >
          <ae-field label="Jour">
            <input aeInput type="date" value="2027-03-11" />
          </ae-field>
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
        <ae-change-list foldable [changes]="changes" [(open)]="changesOpen" />
        <ae-change-list [changes]="changes" />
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
          change="added"
          note="Apporter des chaussures propres"
          [from]="13.9167"
          [to]="16"
        />
      </div>
    </section>
    <section class="show-block">
      <ae-section-header heading="Semaine qui s’ouvre" />
      <ae-segmented-control
        label="Ce qui s’ouvre"
        [options]="detailKinds"
        [value]="detailKind()"
        (valueChange)="detailKind.set($event ?? 'drawer')"
      />
      <ae-detail-layout
        [kind]="detailKind()"
        [open]="openLesson() !== null"
        [heading]="openLesson()?.subject ?? ''"
        subtitle="Semaine A, du 8 au 12 mars"
        [colorClass]="openColor()"
        [statuses]="openLesson()?.change === 'room' ? [roomChanged] : []"
        [step]="step()"
        (back)="step.set(undefined)"
        (closed)="chosen.set(null)"
      >
        <ae-schedule-week
          pressable
          label="Emploi du temps à ouvrir"
          [days]="scheduleDays"
          [lessons]="lessons"
          [slots]="slots"
          [today]="1"
          [preview]="previewOf"
          [(chosen)]="chosen"
        />
        <ng-template aeDetail>
          @if (step()) {
            <p class="ae-ui">La suite de l’action, au même endroit.</p>
          } @else {
            <ae-fact-list [facts]="openFacts()" />
          }
        </ng-template>
        @if (detailKind() === 'drawer' && !step()) {
          <ng-template aeDetailActions>
            <button
              aeButton
              variant="primary"
              (click)="step.set('Changer de salle')"
            >
              Changer de salle
            </button>
            <button aeButton>Annuler ce cours</button>
          </ng-template>
        }
      </ae-detail-layout>
    </section>
    <section class="show-block">
      <ae-section-header heading="Semaine à lire" />
      <ae-schedule-week
        label="Emploi du temps d’Émile Colin"
        [days]="scheduleDays"
        [lessons]="lessons"
        [slots]="slots"
        [breaks]="[{ from: 9.8333, to: 10.0833 }]"
        [closed]="[
          { day: 2, from: 10.0833, to: 11.9167, label: 'Pas de cours' },
        ]"
        [today]="1"
      />
    </section>
    <section class="show-block">
      <ae-section-header heading="Plusieurs éléments parmi beaucoup" />
      <ae-pick-many
        label="Professeurs"
        searchLabel="Chercher un professeur"
        [items]="teachers"
        [(chosen)]="pickedPeople"
      />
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
      <ae-overview-week
        opensRows
        label="Classes, semaine A"
        rowLabel="Classe"
        pressable
        [preview]="overviewPreview"
        [chosenId]="openCourse()"
        (chosen)="openCourse.set($event.id ?? null)"
        [days]="overviewDays"
        [rows]="weekRows"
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
      <ae-print-sheet
        landscape
        heading="Mardi 9 mars 2027, semaine A"
        subtitle="Lycée Marguerite-Yourcenar"
        printedOn="9 mars 2027 à 7 h 40"
      >
        <ae-overview-sheet
          label="Les classes, mardi 9 mars"
          rowLabel="Classe"
          [hours]="['8 h', '8 h 55', '10 h 05', '11 h']"
          [rows]="sheetRows"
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
  protected readonly slots = [
    { from: 8, to: 8.9167 },
    { from: 8.9167, to: 9.8333 },
    { from: 10.0833, to: 11 },
    { from: 11, to: 11.9167 },
  ];
  protected readonly scheduleDays = [
    { label: 'Lundi', date: '8 mars' },
    { label: 'Mardi', date: '9 mars' },
    { label: 'Mercredi', date: '10 mars' },
    { label: 'Jeudi', date: '11 mars' },
    { label: 'Vendredi', date: '12 mars' },
  ];
  protected readonly detailKinds: { value: DetailKind; label: string }[] = [
    { value: 'drawer', label: 'Tiroir, pour changer' },
    { value: 'popover', label: 'Bulle, pour lire' },
  ];
  protected readonly detailKind = signal<DetailKind>('drawer');
  protected readonly chosen = signal<string | null>(null);
  protected readonly step = signal<string | undefined>(undefined);
  protected readonly openCourse = signal<string | null>(null);
  protected readonly roomChanged = {
    label: 'Salle changée',
    icon: 'map-pin',
    tone: 'info',
  } satisfies ItemStatus;
  protected readonly openLesson = computed(
    () => this.lessons.find(({ id }) => id === this.chosen()) ?? null,
  );
  protected readonly openColor = computed(() =>
    subjectClass(this.openLesson()?.subject ?? ''),
  );
  protected readonly openFacts = computed((): DetailFact[] => {
    const lesson = this.openLesson();
    if (!lesson) return [];
    const was = lesson.change === 'room' ? 'B204' : undefined;
    return [
      { label: 'Salle', value: lesson.room ?? '', was, icon: 'map-pin' },
      { label: 'Professeur', value: lesson.detail ?? '', icon: 'user' },
    ];
  });
  protected readonly previewOf = (lesson: ScheduleLesson): ItemPreview => ({
    title: lesson.subject,
    lines: [
      { icon: 'map-pin', text: lesson.room ?? '' },
      { icon: 'user', text: lesson.detail ?? '' },
    ],
    statuses: lesson.change === 'room' ? [this.roomChanged] : [],
  });
  protected readonly overviewPreview = (): ItemPreview => ({
    title: 'Histoire-géographie, géopolitique et sciences politiques',
    lines: [{ icon: 'map-pin', text: 'B204' }],
  });
  protected readonly lessons: ScheduleLesson[] = [
    {
      id: '1',
      day: 0,
      ...this.slots[0],
      subject: 'Français',
      room: 'B204',
      detail: 'Hélène Faure',
      note: 'Apporter le manuel',
    },
    {
      id: '2',
      day: 1,
      ...this.slots[1],
      subject: 'Mathématiques',
      room: 'B204',
      moment: 'now',
      change: 'substitute',
      changeText: 'Remplacé par Enzo Rey',
    },
    {
      id: '3',
      day: 1,
      ...this.slots[2],
      subject: 'Histoire-géographie, géopolitique et sciences politiques',
      room: 'B204',
      detail: 'Marc Lemoine',
      moment: 'next',
    },
    {
      id: '4',
      day: 1,
      ...this.slots[3],
      subject: 'Histoire-géographie',
      room: 'B204',
      detail: 'Marc Lemoine',
      change: 'cancelled',
    },
    {
      id: '5',
      day: 3,
      ...this.slots[2],
      subject: 'Français',
      room: 'A112',
      detail: 'Hélène Faure',
      change: 'room',
    },
    {
      id: '6',
      day: 4,
      ...this.slots[0],
      subject: 'Espagnol',
      room: 'A112',
      detail: 'Ana Ruiz',
    },
    {
      id: '7',
      day: 4,
      ...this.slots[0],
      subject: 'Allemand',
      room: 'A104',
      detail: 'Eva Klein',
    },
  ];
  protected readonly overviewDays = [
    { label: 'Lundi', hours: ['8 h', '8 h 55', '10 h 05', '11 h'] },
    { label: 'Mardi', hours: ['8 h', '8 h 55', '10 h 05', '11 h'] },
  ];
  protected readonly sheetRows: OverviewRow[] = [
    {
      id: '2b',
      label: '2de B',
      slots: [
        { courses: [] },
        {
          courses: [
            {
              subject: 'Mathématiques',
              room: 'B204',
              teacher: 'E. Rey',
              variant: 'substitute',
            },
          ],
        },
        { courses: [{ subject: 'Histoire', variant: 'cancelled' }] },
        {
          courses: [
            { subject: 'Espagnol', room: 'A112', teacher: 'A. Ruiz' },
            { subject: 'Allemand', room: 'A104', teacher: 'E. Klein' },
          ],
        },
      ],
    },
  ];
  protected readonly weekRows: OverviewRow[] = [
    {
      id: '2b',
      label: '2de B',
      slots: [
        {
          courses: [
            { id: 'w1', subject: 'Français', code: 'FR', room: 'B204' },
          ],
        },
        {
          courses: [
            {
              id: 'w2',
              subject: 'Français',
              code: 'FR',
              room: 'B204',
              to: 0.75,
            },
          ],
        },
        { courses: [{ id: 'w3', subject: 'Mathématiques', code: 'MA' }] },
        {
          courses: [
            {
              id: 'w4',
              subject: 'Anglais',
              code: 'AN',
              room: 'A112',
              teacher: 'Hélène Faure',
              detail: '2de B, groupe 1',
            },
            {
              id: 'w5',
              subject: 'Espagnol',
              code: 'ESP',
              room: 'A104',
              teacher: 'Enzo Rey',
              detail: '2de B, groupe 2',
            },
            {
              id: 'w6x',
              subject: 'Allemand',
              code: 'ALL',
              room: 'B201',
              teacher: 'Zoé Leroy',
              detail: '2de B, groupe 3',
            },
          ],
        },
        { courses: [] },
        { courses: [{ id: 'w6', subject: 'Mathématiques', code: 'MA' }] },
        {
          courses: [
            {
              id: 'w7',
              subject: 'Histoire-géographie',
              code: 'HG',
              variant: 'cancelled',
            },
          ],
          columns: 2,
        },
      ],
    },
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
  protected readonly teachers = [
    { id: '1', name: 'Hélène Faure', hint: 'Français' },
    { id: '2', name: 'Marc Lemoine', hint: 'Histoire-géographie' },
    { id: '3', name: 'Enzo Rey', hint: 'Mathématiques' },
  ];
  protected readonly pickedPeople = signal(['1']);
  protected readonly changesOpen = signal(true);
  protected readonly changes: LessonChange[] = [
    {
      id: '1',
      day: 'Jeudi 11 mars',
      weekday: 'Jeu',
      date: '11',
      month: 'mars',
      hour: '10 h 05',
      subject: 'Anglais',
      changes: [
        { kind: 'substitute', text: 'Remplacé par Hélène Faure' },
        { kind: 'room', text: 'Salle changée : A112' },
      ],
    },
    {
      id: '2',
      day: 'Vendredi 12 mars',
      weekday: 'Ven',
      date: '12',
      month: 'mars',
      hour: '8 h',
      subject: 'Histoire-géographie',
      changes: [{ kind: 'cancelled', text: 'Annulé' }],
    },
    {
      id: '3',
      day: 'Lundi 15 mars',
      weekday: 'Lun',
      date: '15',
      month: 'mars',
      hour: '13 h 55',
      subject: 'EPS',
      changes: [{ kind: 'moved', text: 'Déplacé, prévu mardi 16 mars à 8 h' }],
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
        {
          courses: [
            { subject: 'Latin', room: 'A104', to: 0.5 },
            { subject: 'Grec', room: 'A104', from: 0.5 },
          ],
        },
        { courses: [{ subject: 'EPS', room: 'Gymnase', to: 0.75 }] },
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
