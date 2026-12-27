import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import {
  AeActions,
  AeBadge,
  AeButton,
  AeCard,
  AeChildPicker,
  AePageHeader,
  AeSectionHeader,
  AeSettingRow,
  AeSwitch,
} from '@gadia/aether-ui';
import {
  AeAttendanceChip,
  AeRollCall,
  AeRollCallRow,
  AeRollCallTouchRow,
  AeStudentCard,
  AttendanceStatus,
} from '@gadia/aether-ui/attendance';
import {
  AeAssessmentRow,
  AeCrcnMeter,
  AeCycleReview,
  AeGrade,
  AeHomeworkRow,
  AeInternshipCard,
  AeMasteryPicker,
  AeMasterySet,
  AeMealCard,
  AeMessageBubble,
  AeMessageRow,
  AePoll,
  AeSubjectSummary,
  MasteryLevel,
} from '@gadia/aether-ui/school';
import {
  AeCourse,
  AeCourseToPlace,
  AeDayPicker,
  AeTimetable,
  AeTimetableDay,
  TimetableCourse,
  TimetablePlace,
} from '@gadia/aether-ui/timetable';

@Component({
  selector: 'show-school',
  imports: [
    AeActions,
    AeAssessmentRow,
    AeAttendanceChip,
    AeBadge,
    AeButton,
    AeCard,
    AeChildPicker,
    AeCourse,
    AeCourseToPlace,
    AeCrcnMeter,
    AeCycleReview,
    AeDayPicker,
    AeGrade,
    AeHomeworkRow,
    AeInternshipCard,
    AeMasteryPicker,
    AeMasterySet,
    AeMealCard,
    AeMessageBubble,
    AeMessageRow,
    AePageHeader,
    AePoll,
    AeRollCall,
    AeRollCallRow,
    AeRollCallTouchRow,
    AeSectionHeader,
    AeSettingRow,
    AeStudentCard,
    AeSubjectSummary,
    AeSwitch,
    AeTimetable,
    AeTimetableDay,
  ],
  template: `
    <ae-page-header
      heading="École"
      subtitle="Emploi du temps, évaluation, appel et vie de l’établissement"
    />
    <section class="show-block">
      <ae-section-header heading="Emploi du temps" />
      <div
        class="show-timetable"
        role="region"
        tabindex="0"
        aria-label="Semaine, à faire défiler"
      >
        <ae-timetable
          label="Semaine du 11 janvier"
          [days]="days"
          [courses]="courses"
          [breaks]="breaks"
          [startHour]="8"
          [endHour]="14"
          [now]="10.7"
          [today]="1"
        />
      </div>
      <div class="ae-cols-2-even">
        <div class="show-block">
          <ae-child-picker [children]="children" [(chosen)]="child" />
          <ae-day-picker [days]="days" [today]="1" [(chosen)]="day" />
          <ae-timetable-day [courses]="dayCourses()" [breaks]="breaks" />
        </div>
        <div class="show-block">
          <ae-course
            subject="Mathématiques"
            code="MATH"
            room="Salle 204"
            teacher="M. Roux"
            start="8 h"
            end="9 h"
          />
          <ae-course
            subject="Anglais"
            code="ANG"
            size="compact"
            room="Salle 12"
          />
          <ae-course subject="Histoire" code="HIST" size="tiny" />
        </div>
      </div>
    </section>
    <section class="show-block">
      <ae-section-header heading="Construction de l’emploi du temps" />
      <div class="show-line">
        <button
          aeCourseToPlace
          subject="Anglais"
          teacher="Mme Costa"
          length="1 h"
          [held]="true"
        ></button>
        <button
          aeCourseToPlace
          subject="Espagnol"
          teacher="M. Gaillard"
          length="1 h"
        ></button>
      </div>
      <div
        class="show-timetable"
        role="region"
        tabindex="0"
        aria-label="Semaine à construire, à faire défiler"
      >
        <ae-timetable
          label="Semaine à construire"
          [days]="days"
          [courses]="courses"
          [breaks]="breaks"
          [places]="places"
          [held]="held()"
          [startHour]="8"
          [endHour]="14"
          (placed)="place($event)"
        />
      </div>
    </section>
    <section class="show-block">
      <ae-section-header heading="Évaluation" />
      <div class="show-line">
        <ae-grade [value]="17.5" /><ae-grade [value]="13" /><ae-grade
          [value]="9.25"
        /><ae-grade [value]="4" /> <ae-grade status="missing" /><ae-grade
          status="ungraded"
        />
        <ae-mastery-set size="md" [levels]="[1, 2, 3, 4, null]" />
        <ae-mastery-picker [(value)]="level" />
        <ae-crcn-meter [level]="3" />
      </div>
      <ae-card variant="flush">
        <ae-assessment-row
          heading="Contrôle sur les fractions"
          subjectCode="MATH"
          date="8 janvier"
          [coefficient]="2"
          [grade]="14.5"
          [classAverage]="11.8"
          [delta]="2.7"
          [skills]="[
            { label: 'Calculer', level: 3 },
            { label: 'Raisonner', level: 2 },
          ]"
          comment="Bon travail, soignez la rédaction."
        />
        <ae-assessment-row
          heading="Dictée"
          subjectCode="FRAN"
          date="6 janvier"
          status="missing"
        />
      </ae-card>
      <div class="ae-cols-2-even">
        <ae-subject-summary
          subject="Mathématiques"
          code="MATH"
          teacher="M. Roux"
          [average]="13.2"
          trend="up"
          [rank]="1"
          [cohort]="28"
        />
        <ae-subject-summary
          subject="Français"
          code="FRAN"
          teacher="Mme Petit"
          trend="down"
          [distribution]="[1, 3, 6, 2]"
        />
      </div>
      <ae-cycle-review editable [(levels)]="levels" />
    </section>
    <section class="show-block">
      <ae-section-header heading="Appel" />
      <ae-card variant="flush">
        <ae-roll-call label="Appel de la 4e B, 10 h">
          @for (pupil of pupils; track pupil.name) {
            <ae-roll-call-row
              showReason
              [student]="pupil.name"
              [status]="pupil.status"
              [minutes]="pupil.minutes"
            />
          }
        </ae-roll-call>
      </ae-card>
      <ae-card variant="flush" class="show-phone">
        <ae-roll-call label="Appel de la 4e B, sur un téléphone">
          @for (pupil of pupils; track pupil.name) {
            <ae-roll-call-touch-row
              [student]="pupil.name"
              [status]="pupil.status"
              [minutes]="pupil.minutes"
              [elapsed]="14"
            />
          }
        </ae-roll-call>
      </ae-card>
      <div class="show-line">
        <ae-attendance-chip kind="absence" duration="2 h" />
        <ae-attendance-chip kind="justified" reason="Rendez-vous médical" />
        <ae-attendance-chip kind="late" duration="8 min" />
        <ae-attendance-chip kind="excluded" />
        <ae-attendance-chip kind="present" />
        <ae-attendance-chip kind="left" duration="10 h 20" />
      </div>
      <ae-student-card name="Léa Martin" classroom="4e B" [age]="13">
        <ae-badge tone="info">Demi-pensionnaire</ae-badge
        ><ae-badge tone="warning">Aménagement</ae-badge>
      </ae-student-card>
    </section>
    <section class="show-block">
      <ae-section-header heading="Vie de l’établissement" />
      <div class="ae-cols-2-even">
        <ae-card variant="flush">
          <ae-homework-row
            subject="Mathématiques"
            subjectCode="MATH"
            text="Exercices 12 à 15, page 84"
            due="Demain"
            dueSoon
            [attachments]="1"
          />
          <ae-homework-row
            subject="Anglais"
            subjectCode="ANG"
            text="Apprendre le vocabulaire"
            due="Vendredi"
            [done]="true"
          />
          <button
            aeMessageRow
            from="Claire Petit"
            subject="Sortie au musée"
            date="8 h 12"
            unread
            [attachments]="2"
            excerpt="Bonjour, la sortie est confirmée pour jeudi."
          ></button>
          <button
            aeMessageRow
            from="Paul Roux"
            subject="Réunion"
            date="Hier"
            excerpt="Merci pour votre réponse."
          ></button>
        </ae-card>
        <ae-card>
          <ae-message-bubble author="Claire Petit" time="8 h 12"
            >La sortie est confirmée pour jeudi.</ae-message-bubble
          >
          <ae-message-bubble own time="8 h 20"
            >Merci, Léa sera présente.</ae-message-bubble
          >
          <ae-poll
            question="Quelle date pour la réunion ?"
            [options]="dates"
            [(chosen)]="date"
          />
        </ae-card>
        <ae-meal-card date="Lundi 11 janvier" [courses]="meal"
          ><ae-badge tone="success">Végétarien</ae-badge></ae-meal-card
        >
        <ae-internship-card
          company="Garage Lambert"
          job="Mécanique automobile"
          dates="Du 1er au 26 mars"
          tutor="Marc Lambert"
          status="pending"
          [step]="2"
        >
          <button aeActions aeButton size="sm">Relancer l’entreprise</button>
        </ae-internship-card>
      </div>
      <ae-card variant="flush">
        <ae-setting-row
          label="Prévenir en cas d’absence"
          description="Les responsables reçoivent un message dès l’appel."
        >
          <ae-switch aria-label="Prévenir en cas d’absence" [(value)]="warn" />
        </ae-setting-row>
      </ae-card>
    </section>
  `,
  host: { class: 'ae-page' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SchoolPage {
  protected readonly days = [
    { label: 'Lundi', date: '11' },
    { label: 'Mardi', date: '12' },
    { label: 'Mercredi', date: '13' },
    { label: 'Jeudi', date: '14' },
    { label: 'Vendredi', date: '15' },
  ];
  protected readonly breaks = [
    { from: 10, to: 10.25, label: 'Récréation' },
    { from: 12.25, to: 13, label: 'Déjeuner' },
  ];
  protected readonly courses: TimetableCourse[] = [
    {
      day: 0,
      from: 8,
      to: 9,
      subject: 'Mathématiques',
      code: 'MATH',
      room: '204',
      teacher: 'M. Roux',
    },
    {
      day: 0,
      from: 9,
      to: 10,
      subject: 'Français',
      code: 'FRAN',
      room: '112',
      teacher: 'Mme Petit',
      variant: 'substitute',
    },
    {
      day: 0,
      from: 10.25,
      to: 12.25,
      subject: 'EPS',
      code: 'EPS',
      room: 'Gymnase',
      teacher: 'Mme Faure',
    },
    {
      day: 1,
      from: 8,
      to: 10,
      subject: 'Physique-chimie',
      code: 'PHYS',
      room: 'Labo 2',
      variant: 'exam',
    },
    {
      day: 1,
      from: 10.25,
      to: 11.25,
      subject: 'Anglais',
      code: 'ANG',
      room: '12',
      teacher: 'M. Hall',
    },
    {
      day: 1,
      from: 13,
      to: 14,
      subject: 'Histoire',
      code: 'HIST',
      room: '110',
      variant: 'cancelled',
    },
    { day: 2, from: 9, to: 10, subject: 'Latin', code: 'LAT', room: '8' },
    { day: 2, from: 9, to: 10, subject: 'Espagnol', code: 'ESP', room: '14' },
    {
      day: 2,
      from: 10.25,
      to: 12.25,
      subject: 'Arts plastiques',
      code: 'ARTS',
      room: 'Atelier',
    },
    {
      day: 3,
      from: 8,
      to: 9,
      subject: 'SVT',
      code: 'SVT',
      room: 'Labo 1',
      variant: 'moved',
      marks: ['locked', 'linked'],
    },
    {
      day: 3,
      from: 10.25,
      to: 11.25,
      subject: 'Italien',
      room: 'A110',
      week: 'A',
    },
    {
      day: 3,
      from: 10.25,
      to: 11.25,
      subject: 'Chinois',
      room: 'A112',
      week: 'B',
    },
    {
      day: 3,
      from: 11.25,
      to: 12.25,
      subject: 'Philosophie',
      room: 'B204',
      marks: ['conflict', 'colleague'],
    },
    { day: 3, from: 13, to: 13.4, subject: 'Vie de classe', code: 'VDC' },
    {
      day: 4,
      from: 8,
      to: 10,
      subject: 'Technologie',
      code: 'TECH',
      room: '20',
      teacher: 'M. Blanc',
    },
    {
      day: 4,
      from: 11.25,
      to: 12.25,
      subject: 'Musique',
      code: 'MUS',
      room: '30',
    },
  ];
  protected readonly children = [
    { id: 'lea', name: 'Léa Martin' },
    { id: 'paul', name: 'Paul Martin' },
  ];
  protected readonly child = signal<string | null>(null);
  protected readonly day = signal(0);
  protected readonly dayCourses = computed(() =>
    this.courses.filter(({ day }) => day === this.day()),
  );
  protected readonly places: TimetablePlace[] = [
    { day: 3, from: 9, to: 10 },
    { day: 4, from: 10.25, to: 11.25 },
    { day: 0, from: 13, to: 14, conflict: 'Mme Costa a cours en 1re C' },
    { day: 2, from: 13, to: 14, conflict: 'Mercredi après-midi fermé' },
  ];
  protected readonly held = signal<TimetableCourse>({
    ...this.places[1],
    subject: 'Anglais',
    room: 'A108',
    teacher: 'Mme Costa',
  });
  protected readonly level = signal<MasteryLevel | null>(3);
  protected readonly levels = signal<(MasteryLevel | null)[]>([
    3, 2, 4, 3, 1, 3,
  ]);
  protected readonly pupils: {
    name: string;
    status: AttendanceStatus;
    minutes: number | null;
  }[] = [
    { name: 'Hugo Bernard', status: 'present', minutes: null },
    { name: 'Zoé Garcia', status: 'late', minutes: 8 },
    { name: 'Tom Leroy', status: 'absent', minutes: null },
    { name: 'Inès Petit', status: 'excluded', minutes: null },
    { name: 'Noé Diallo', status: 'exempt', minutes: null },
  ];
  protected readonly dates = [
    { label: 'Lundi 18 h', votes: 12 },
    { label: 'Mardi 18 h', votes: 7 },
  ];
  protected readonly date = signal<number | null>(0);
  protected readonly meal = [
    { label: 'Entrée', items: ['Carottes râpées'] },
    { label: 'Plat', items: ['Lasagnes aux légumes', 'Poisson pané'] },
    { label: 'Dessert', items: ['Yaourt', 'Pomme'] },
  ];
  protected readonly warn = signal(true);

  protected place({ day, from, to }: TimetablePlace) {
    this.held.update((course) => ({ ...course, day, from, to }));
  }
}
