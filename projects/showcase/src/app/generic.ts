import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import {
  AeActions,
  AeAnswerGrid,
  AeButton,
  AeCard,
  AeCheckboxGroup,
  AeChecklist,
  AeChecklistItem,
  AeCodeInput,
  AeCopyField,
  AeCountBars,
  AeField,
  AeInlineQuestion,
  AeMenuDrawer,
  AeNamePreview,
  AePageHeader,
  AePageSection,
  AePictureRegion,
  AeResultPicker,
  AeRowEditor,
  AeSectionHeader,
  AeShortcutBar,
  AeShortcutZone,
  AeSortableList,
  AeSteps,
  AeSubjectColorPicker,
  AeThemeButton,
  AeTimeline,
  AeTotalBreakdown,
  EditedColumn,
  EditedRow,
  Shortcut,
  TimelineRow,
} from '@gadia/aether-ui';

const NAMES = [
  { id: '1', label: 'Benali Nadia', detail: 'Mathématiques' },
  { id: '2', label: 'Benali Sofia', detail: 'Anglais' },
  { id: '3', label: 'Faure Hélène', detail: 'Français' },
];

/** A sheet of paper with one black box, and one that was badly erased */
const SHEET = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400" viewBox="0 0 800 400">' +
    '<rect width="800" height="400" fill="#f1f0ec"/>' +
    '<g fill="none" stroke="#222" stroke-width="3">' +
    '<rect x="40" y="120" width="48" height="48" fill="#222"/>' +
    '<rect x="40" y="230" width="48" height="48"/>' +
    '<rect x="440" y="120" width="48" height="48"/>' +
    '<rect x="440" y="230" width="48" height="48"/></g>' +
    '<path d="M446 130l36 8M446 144l36 8" stroke="#999" stroke-width="6"/>' +
    '<g font-family="sans-serif" font-size="26" fill="#222">' +
    '<text x="108" y="154">Maths</text><text x="108" y="264">Physique</text>' +
    '<text x="508" y="154">SVT</text><text x="508" y="264">Arts</text></g></svg>',
)}`;

@Component({
  selector: 'show-generic',
  imports: [
    AeActions,
    AeAnswerGrid,
    AeButton,
    AeCard,
    AeCheckboxGroup,
    AeChecklist,
    AeChecklistItem,
    AeCodeInput,
    AeCopyField,
    AeCountBars,
    AeField,
    AeInlineQuestion,
    AeMenuDrawer,
    AeNamePreview,
    AePageHeader,
    AePageSection,
    AePictureRegion,
    AeResultPicker,
    AeRowEditor,
    AeSectionHeader,
    AeShortcutBar,
    AeShortcutZone,
    AeSortableList,
    AeSteps,
    AeSubjectColorPicker,
    AeThemeButton,
    AeTimeline,
    AeTotalBreakdown,
  ],
  template: `
    <ae-page-header
      heading="Outils"
      subtitle="Composants utiles à n’importe quelle page"
    />
    <section class="show-block">
      <ae-section-header heading="Temps et étapes" />
      <ae-card heading="L’année en un coup d’œil">
        <ae-timeline from="2027-09-01" to="2028-07-05" [rows]="timeline" />
      </ae-card>
      <ae-steps label="Étapes de l’import" [steps]="steps" [current]="4" />
      <ae-checklist>
        <ae-checklist-item
          icon="chalkboard-teacher"
          heading="Classes et groupes"
          state="20 classes, 12 groupes"
        >
          <button aeActions aeButton>Voir les classes</button>
        </ae-checklist-item>
        <ae-checklist-item
          icon="book-open-text"
          heading="Enseignements avec professeur"
          state="180 sur 214"
          detail="34 n’ont pas encore de professeur."
          [progress]="84"
        >
          <button aeActions aeButton variant="primary">
            Choisir les professeurs
          </button>
        </ae-checklist-item>
      </ae-checklist>
    </section>
    <section class="show-block">
      <ae-section-header heading="Listes" />
      <div class="ae-cols-2-even">
        <ae-sortable-list label="Niveaux" [(items)]="levels" />
        <div class="show-block">
          <ae-inline-question
            question="Supprimer « Seconde » ?"
            detail="Seul un niveau sans classe se supprime."
          />
          <ae-name-preview
            label="Salles à créer"
            [names]="['B201', 'B202', 'B203', 'B204']"
            [taken]="['B202']"
          />
        </div>
      </div>
      <ae-card heading="Séances">
        <ae-row-editor
          label="Séances de mathématiques"
          rowName="Séance"
          addLabel="Ajouter une séance"
          [columns]="lessonColumns"
          [blank]="{ length: '1', weeks: 'all' }"
          [(rows)]="lessons"
        />
      </ae-card>
      <ae-card heading="Horaires du lundi">
        <ae-row-editor
          label="Horaires du lundi"
          rowName="Ligne"
          [columns]="hourColumns"
          [blank]="{ kind: 'lesson' }"
          [problems]="['', 'Cette ligne commence avant la fin de la première.']"
          [(rows)]="hours"
        />
      </ae-card>
    </section>
    <section class="show-block">
      <ae-section-header heading="Saisie" />
      <div class="ae-cols-2-even">
        <ae-card heading="Code">
          <ae-code-input label="Code à six chiffres" [(value)]="code" />
          <ae-copy-field
            label="Adresse de l’agenda"
            value="https://exemple.fr/calendrier/7f3a9c.ics"
            help="Gardez-la pour vous : elle suffit pour lire vos cours."
          />
          <ae-field label="Code reçu" error="Ce code n’est pas le bon.">
            <ae-code-input value="482913" />
          </ae-field>
        </ae-card>
        <ae-card heading="Chercher un nom">
          <ae-result-picker
            label="Professeur"
            [(text)]="search"
            [results]="found()"
          />
        </ae-card>
        <ae-card heading="Matière">
          <ae-subject-color-picker [(value)]="color" />
        </ae-card>
        <ae-card heading="Salle">
          <ae-checkbox-group
            label="Types, un ou plusieurs"
            [options]="types"
            [(value)]="chosen"
          />
        </ae-card>
      </div>
    </section>
    <section
      class="show-block"
      aria-label="Relire une feuille"
      [aeShortcutZone]="hasKeys()"
      (shortcut)="answers.press($event) && $event.preventDefault()"
    >
      <ae-section-header heading="Relire une feuille" />
      <div class="ae-cols-2-even">
        <div class="show-block">
          <ae-picture-region
            alt="Feuille de Léa Martin. Case noircie : Maths. Case douteuse : SVT."
            [src]="sheet"
            [region]="{ x: 0, y: 0.2, width: 1, height: 0.7 }"
            [marks]="[doubt]"
          />
          <ae-picture-region
            style="max-width: 200px"
            alt="La case SVT, agrandie. Il reste un trait gris."
            [src]="sheet"
            [region]="{ x: 0.5, y: 0.25, width: 0.25, height: 0.3 }"
          />
          <ae-picture-region
            alt="Feuille de Noé Petit"
            src="data:image/png;base64,"
          />
        </div>
        <ae-answer-grid
          #answers
          keys
          label="Spécialités de Léa Martin"
          [answers]="specialties"
          [doubtful]="['svt']"
          [(value)]="ticked"
        />
      </div>
      <ae-shortcut-bar [shortcuts]="shortcuts" [(active)]="hasKeys" />
    </section>
    <section class="show-block">
      <ae-section-header heading="Compter" />
      <div class="ae-cols-2-even">
        <ae-total-breakdown
          label="pages reçues, c’est-à-dire :"
          [total]="201"
          [parts]="pages"
          [(value)]="openPart"
        />
        <ae-card heading="Les réponses" [step]="2">
          <ae-count-bars
            label="Spécialités choisies"
            unit="élève"
            [bars]="[
              { label: 'Mathématiques', count: 132 },
              { label: 'Physique-chimie', count: 97 },
              { label: 'Arts plastiques', count: 1 },
            ]"
          />
        </ae-card>
        <ae-total-breakdown
          label="pages reçues"
          problem="Il manque une page dans ce compte."
          [total]="3"
          [parts]="[{ id: 'read', count: 2, label: 'lues' }]"
        />
      </div>
    </section>
    <section class="show-block">
      <ae-section-header heading="Page" />
      <div class="show-line">
        <ae-menu-drawer>
          <a href="outils">Accueil</a>
        </ae-menu-drawer>
        <ae-theme-button />
      </div>
      <ae-page-section
        heading="Double authentification"
        detail="Un code en plus du mot de passe."
      >
        Elle est active.
      </ae-page-section>
    </section>
  `,
  host: { class: 'ae-page' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GenericPage {
  protected readonly timeline: TimelineRow[] = [
    {
      label: 'Seconde, Première',
      detail: 'Trimestres',
      bars: [
        {
          name: '1er trimestre',
          short: '1er',
          from: '2027-09-01',
          to: '2027-11-30',
        },
        {
          name: '2e trimestre',
          short: '2e',
          from: '2027-11-25',
          to: '2028-03-10',
        },
        {
          name: 'Dates communes',
          from: '2027-11-25',
          to: '2027-11-30',
          tone: 'conflict',
        },
      ],
    },
    { label: 'Terminale', bars: [], missing: 'Sans découpage' },
    {
      label: 'Fermetures',
      namesBelow: true,
      bars: [
        {
          name: 'Toussaint',
          from: '2027-10-23',
          to: '2027-11-07',
          tone: 'closed',
        },
        { name: 'Noël', from: '2027-12-18', to: '2028-01-02', tone: 'closed' },
      ],
    },
  ];
  protected readonly steps = [
    { name: 'Choisir la source' },
    { name: 'Déposer les fichiers' },
    { name: 'Associer les colonnes', skipped: 'Pour les fichiers CSV' },
    { name: 'Vérifier' },
    { name: 'Résultat' },
  ];
  protected readonly levels = signal([
    { id: '2', label: 'Seconde' },
    { id: '1', label: 'Première' },
    { id: 't', label: 'Terminale' },
  ]);
  protected readonly lessonColumns: EditedColumn[] = [
    {
      key: 'length',
      label: 'Durée',
      options: [
        { value: '1', label: '1 h' },
        { value: '2', label: '2 h' },
      ],
    },
    {
      key: 'weeks',
      label: 'Semaines',
      options: [
        { value: 'all', label: 'Toutes' },
        { value: 'a', label: 'Semaine A' },
        { value: 'b', label: 'Semaine B' },
      ],
    },
  ];
  protected readonly lessons = signal<EditedRow[]>([
    { length: '1', weeks: 'all' },
    { length: '2', weeks: 'a' },
  ]);
  protected readonly hourColumns: EditedColumn[] = [
    {
      key: 'kind',
      label: 'Type',
      options: [
        { value: 'lesson', label: 'Cours' },
        { value: 'break', label: 'Récréation' },
        { value: 'meal', label: 'Repas' },
      ],
    },
    { key: 'from', label: 'Début', type: 'time' },
    { key: 'to', label: 'Fin', type: 'time' },
  ];
  protected readonly hours = signal<EditedRow[]>([
    { kind: 'lesson', from: '08:00', to: '08:55' },
    { kind: 'lesson', from: '08:50', to: '09:45' },
  ]);
  protected readonly code = signal('123');
  protected readonly search = signal('ben');
  protected readonly found = computed(() => {
    const text = this.search().trim().toLowerCase();
    if (text.length < 2) return null;
    return NAMES.filter(({ label }) => label.toLowerCase().includes(text));
  });
  protected readonly color = signal(4);
  protected readonly types = [
    { value: 'plain', label: 'Ordinaire' },
    { value: 'science', label: 'Sciences' },
    { value: 'computers', label: 'Informatique' },
  ];
  protected readonly chosen = signal(['plain']);
  protected readonly sheet = SHEET;
  protected readonly doubt = {
    x: 0.55,
    y: 0.3,
    width: 0.06,
    height: 0.12,
    label: 'Douteuse',
  };
  protected readonly pages = [
    { id: 'read', count: 193, label: 'lues' },
    {
      id: 'doubt',
      count: 8,
      label: 'à relire',
      hint: 'Une case est douteuse, ou le nombre ne va pas.',
      needsAction: true,
    },
    { id: 'blank', count: 0, label: 'blanches' },
  ];
  protected readonly openPart = signal<string | null>('doubt');
  protected readonly hasKeys = signal(true);
  protected readonly ticked = signal(['maths']);
  protected readonly specialties = [
    { value: 'maths', label: 'Mathématiques' },
    { value: 'physics', label: 'Physique-chimie' },
    { value: 'svt', label: 'Sciences de la vie et de la Terre' },
    { value: 'arts', label: 'Arts plastiques' },
  ];
  protected readonly shortcuts: Shortcut[] = [
    { keys: ['1', '4'], range: true, label: 'Cocher ou vider' },
    { keys: ['Entrée'], label: 'Valider, suivante' },
  ];
}
