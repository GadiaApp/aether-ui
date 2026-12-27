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
  AePageHeader,
  AeSectionHeader,
  AeSegmentedControl,
} from '@gadia/aether-ui';
import {
  AeAfter,
  AeAvailabilityGrid,
  AeBefore,
  AeCheckStep,
  AeGridCompare,
  AeHoursLeft,
  AeImportanceScale,
  AeOutcome,
  AeRankedPlaces,
  AeRunSteps,
  AeTimetable,
  AeWeekCalendar,
  AeWeekOutline,
  Importance,
  OutlineDay,
  RankedPlace,
  SchoolWeek,
  TimetableCourse,
  TimetablePlace,
  Unavailability,
  WeekKind,
} from '@gadia/aether-ui/timetable';

const WEEKS: SchoolWeek[] = [
  {
    id: '2027-09-06',
    month: 'Septembre',
    short: '6 au 10',
    full: 'Du 6 au 10 septembre',
    kind: 'A',
  },
  {
    id: '2027-09-13',
    month: 'Septembre',
    short: '13 au 17',
    full: 'Du 13 au 17 septembre',
    kind: 'B',
  },
  {
    id: '2027-10-11',
    month: 'Octobre',
    short: '11 au 15',
    full: 'Du 11 au 15 octobre',
    kind: 'A',
  },
  {
    id: '2027-10-25',
    month: 'Octobre',
    short: '25 au 29',
    full: 'Du 25 au 29 octobre',
    kind: null,
  },
];

@Component({
  selector: 'show-building',
  imports: [
    AeActions,
    AeAfter,
    AeAvailabilityGrid,
    AeBefore,
    AeButton,
    AeCard,
    AeCheckStep,
    AeGridCompare,
    AeHoursLeft,
    AeImportanceScale,
    AeOutcome,
    AePageHeader,
    AeRankedPlaces,
    AeRunSteps,
    AeSectionHeader,
    AeSegmentedControl,
    AeTimetable,
    AeWeekCalendar,
    AeWeekOutline,
  ],
  template: `
    <ae-page-header
      heading="Construction"
      subtitle="Construire, vérifier et publier l’emploi du temps"
    />
    <section class="show-block">
      <ae-section-header heading="Placer une séance" />
      <div class="ae-cols-2">
        <div
          class="show-timetable"
          role="region"
          tabindex="0"
          aria-label="Semaine à construire, à faire défiler"
        >
          <ae-timetable
            label="Semaine de la 2de B"
            [days]="days"
            [slots]="slots"
            [closures]="closures"
            [courses]="courses"
            [places]="places"
            [conflictsOpen]="true"
            [startHour]="8"
            [endHour]="12"
          />
        </div>
        <ae-card heading="Meilleures places">
          <ae-ranked-places [places]="ranked" [first]="3" />
        </ae-card>
      </div>
      <div class="show-line">
        <ae-hours-left [shared]="4" [total]="4" />
        <ae-hours-left [shared]="2.5" [total]="4" />
        <ae-hours-left [shared]="5" [total]="4" />
      </div>
    </section>
    <section class="show-block">
      <ae-section-header heading="Indisponibilités" />
      <ae-card>
        <ae-availability-grid
          label="Quand Claire Martin n’est pas disponible"
          [days]="openDays"
          [hours]="hours"
          [(value)]="unavailable"
        />
      </ae-card>
    </section>
    <section class="show-block">
      <ae-section-header heading="Semaines A et B" />
      <ae-card>
        <ae-segmented-control
          label="Affichage"
          [options]="views"
          [(value)]="view"
        />
        <ae-week-calendar
          [weeks]="weeks()"
          [view]="view() ?? 'calendar'"
          (changed)="change($event.week, $event.kind)"
        />
      </ae-card>
    </section>
    <section class="show-block">
      <ae-section-header heading="Heures d’une semaine" />
      <ae-card>
        <ae-week-outline label="Jour à modifier" [days]="outline" />
      </ae-card>
    </section>
    <section class="show-block">
      <ae-section-header heading="Vérifier avant de publier" />
      <ae-check-step heading="Conflits" state="blocking" status="2 à régler">
        <p class="ae-ui ae-muted">Un conflit bloque la publication.</p>
      </ae-check-step>
      <ae-check-step
        heading="Séances à placer"
        state="review"
        status="À confirmer"
      >
        <p class="ae-ui">
          3 séances ne sont pas placées. Les élèves ne les verront pas.
        </p>
      </ae-check-step>
      <ae-check-step
        heading="Changements déjà faits à la main"
        state="good"
        status="Rien à revoir"
      />
    </section>
    <section class="show-block">
      <ae-section-header heading="Calcul automatique" />
      <div class="ae-cols-2-even">
        <ae-card heading="Étapes">
          <ae-run-steps [steps]="steps" [current]="1" />
        </ae-card>
        <ae-card heading="Vos préférences">
          <ae-importance-scale
            label="Peu d’heures vides pour les élèves"
            [(value)]="importance"
          />
          <ae-importance-scale
            optional
            label="Journées regroupées pour les professeurs"
          />
        </ae-card>
      </div>
      <ae-outcome
        outcome="complete"
        heading="Une grille complète est trouvée"
        text="C’est une proposition : votre brouillon n’a pas changé."
      >
        <button aeActions aeButton variant="primary">
          Comparer avec la grille actuelle
        </button>
        <button aeActions aeButton variant="quiet">Abandonner</button>
      </ae-outcome>
      <ae-outcome
        outcome="partial"
        heading="Le temps est écoulé, la grille n’est pas complète"
        text="Une grille complète existe peut-être : le calcul ne l’a pas trouvée, il n’a pas prouvé le contraire."
      />
      <ae-outcome
        outcome="impossible"
        heading="Aucune grille complète n’existe"
        text="Avec ces séances et ces règles, c’est prouvé : chercher plus longtemps ne changera rien."
      />
      <ae-outcome
        outcome="failed"
        heading="Le calcul s’est arrêté avant la fin"
        text="Ce n’est pas un résultat : on ne sait pas si une grille existe."
      />
      <ae-card>
        <ae-grid-compare>
          <ae-timetable
            aeBefore
            label="Grille actuelle de la 2de B"
            [days]="twoDays"
            readOnly
            [courses]="before"
            [startHour]="8"
            [endHour]="11"
          />
          <ae-timetable
            aeAfter
            label="Proposition pour la 2de B"
            [days]="twoDays"
            readOnly
            [courses]="after"
            [startHour]="8"
            [endHour]="11"
          />
        </ae-grid-compare>
      </ae-card>
    </section>
  `,
  host: { class: 'ae-page' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BuildingPage {
  protected readonly days = [
    { label: 'Lundi', date: '' },
    { label: 'Mardi', date: '' },
    { label: 'Mercredi', date: '' },
    { label: 'Jeudi', date: '' },
    { label: 'Vendredi', date: '' },
  ];
  protected readonly twoDays = this.days.slice(0, 2);
  protected readonly courses: TimetableCourse[] = [
    {
      day: 0,
      from: 8,
      to: 9,
      subject: 'Français',
      room: 'B204',
      marks: ['locked'],
    },
    {
      day: 1,
      from: 9,
      to: 10,
      subject: 'Espagnol',
      room: '4 salles',
      marks: ['linked'],
    },
    {
      day: 2,
      from: 8,
      to: 9,
      subject: 'Physique-chimie',
      room: 'Labo 3',
      week: 'A',
    },
    { day: 2, from: 8, to: 9, subject: 'SVT', room: 'Labo 1', week: 'B' },
    {
      day: 3,
      from: 9,
      to: 10,
      subject: 'Anglais',
      room: 'A112',
      marks: ['conflict'],
    },
    {
      day: 0,
      from: 9,
      to: 10,
      subject: 'Mathématiques',
      room: 'B204',
      selected: true,
    },
    {
      day: 1,
      from: 8,
      to: 9,
      subject: 'Histoire-géographie',
      room: 'B204',
      aim: { state: 'free', reason: 'Aucune gêne des deux côtés.' },
    },
    {
      day: 3,
      from: 8,
      to: 9,
      subject: 'EPS',
      room: 'Gymnase',
      aim: { state: 'discouraged', reason: 'Laisse une heure vide.' },
    },
    {
      day: 4,
      from: 8,
      to: 9,
      subject: 'Français',
      room: 'B204',
      aim: { state: 'impossible', reason: 'Cette séance est verrouillée.' },
    },
    { day: 4, from: 9, to: 10, subject: 'SVT', room: 'Labo 1', week: 'A' },
  ];
  protected readonly outline: OutlineDay[] = [
    {
      label: 'Lundi',
      summary: '2 cours, de 8 h à 10 h 10',
      blocks: [
        { from: 8, to: 9, text: '8 h à 9 h' },
        { from: 9, to: 9.25, text: 'Récréation', rest: true },
        { from: 9.25, to: 10.17, text: '9 h 15 à 10 h 10' },
      ],
    },
    {
      label: 'Mardi',
      summary: '1 cours, de 8 h à 9 h',
      blocks: [{ from: 8, to: 9, text: '8 h à 9 h' }],
      problem: true,
    },
    {
      label: 'Mercredi',
      summary: '1 cours, de 8 h à 9 h',
      blocks: [{ from: 8, to: 9, text: '8 h à 9 h' }],
      note: 'Après-midi fermé',
    },
  ];
  protected readonly slots = [
    { from: 8, to: 9 },
    { from: 9, to: 10 },
    { from: 10, to: 11 },
    { from: 11, to: 12 },
  ];
  protected readonly closures = [
    { day: 2, from: 11, to: 12, label: 'Pas de cours' },
  ];
  protected readonly places: TimetablePlace[] = [
    { day: 0, from: 10, to: 11, room: 'Salle B204' },
    { day: 1, from: 10, to: 11, discouraged: 'Deuxième heure ce jour-là' },
    { day: 2, from: 10, to: 11, conflict: 'Claire Martin a cours en 1re C' },
    { day: 4, from: 9, to: 10, room: 'Labo 3', week: 'B' },
  ];
  protected readonly ranked: RankedPlace[] = [
    {
      id: '1',
      when: 'Lundi 10 h',
      state: 'free',
      reason: 'Aucune heure vide pour la classe',
      room: 'B204',
    },
    {
      id: '2',
      when: 'Mardi 10 h',
      state: 'discouraged',
      reason: 'Deuxième heure ce jour-là',
      room: 'B204',
    },
    {
      id: '3',
      when: 'Mercredi 10 h',
      state: 'impossible',
      reason: 'Claire Martin a cours en 1re C',
    },
    {
      id: '4',
      when: 'Jeudi 11 h',
      state: 'impossible',
      reason: 'Aucune salle libre',
    },
  ];
  protected readonly openDays = this.days.map(({ label }, day) => ({
    label,
    slots: day === 2 ? 2 : 4,
    closed: day === 4 ? [0] : [],
  }));
  protected readonly hours = ['8 h', '8 h 55', '10 h 05', '11 h'];
  protected readonly unavailable = signal<Unavailability[]>([
    { day: 2, slot: 0, degree: 'required' },
    { day: 2, slot: 1, degree: 'required', week: 'A' },
    { day: 4, slot: 3, degree: 'wished' },
  ]);
  protected readonly views = [
    { value: 'calendar' as const, label: 'Calendrier' },
    { value: 'list' as const, label: 'Liste' },
  ];
  protected readonly view = signal<'calendar' | 'list' | null>('calendar');
  private readonly corrections = signal<Record<string, WeekKind>>({});
  protected readonly weeks = computed(() =>
    WEEKS.map((week) => {
      const kind = this.corrections()[week.id];
      return kind ? { ...week, kind, corrected: true } : week;
    }),
  );
  protected readonly steps = [
    { title: 'Préparer les séances', detail: '476 séances' },
    { title: 'Chercher une grille complète', detail: '45 séances à placer' },
    { title: 'Vérifier les règles de l’école' },
  ];
  protected readonly importance = signal<Importance>('high');
  protected readonly before: TimetableCourse[] = [
    {
      day: 0,
      from: 8,
      to: 9,
      subject: 'Anglais',
      room: 'A112',
      marks: ['moving'],
    },
    { day: 1, from: 9, to: 10, subject: 'Français', room: 'B204' },
  ];
  protected readonly after: TimetableCourse[] = [
    {
      day: 1,
      from: 8,
      to: 9,
      subject: 'Anglais',
      room: 'A112',
      marks: ['moving'],
    },
    { day: 1, from: 9, to: 10, subject: 'Français', room: 'B204' },
    {
      day: 0,
      from: 9,
      to: 10,
      subject: 'Mathématiques',
      room: 'B204',
      marks: ['added'],
    },
  ];

  protected change({ id }: SchoolWeek, kind: WeekKind) {
    this.corrections.update((all) => ({ ...all, [id]: kind }));
  }
}
