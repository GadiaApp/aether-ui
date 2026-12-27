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
  AeCheckboxGroup,
  AeChecklist,
  AeChecklistItem,
  AeCodeInput,
  AeCopyField,
  AeField,
  AeInlineQuestion,
  AeMenuDrawer,
  AeNamePreview,
  AePageHeader,
  AePageSection,
  AeResultPicker,
  AeRowEditor,
  AeSectionHeader,
  AeSortableList,
  AeSteps,
  AeSubjectColorPicker,
  AeThemeButton,
  AeTimeline,
  EditedColumn,
  EditedRow,
  TimelineRow,
} from '@gadia/aether-ui';

const NAMES = [
  { id: '1', label: 'Benali Nadia', detail: 'Mathématiques' },
  { id: '2', label: 'Benali Sofia', detail: 'Anglais' },
  { id: '3', label: 'Faure Hélène', detail: 'Français' },
];

@Component({
  selector: 'show-generic',
  imports: [
    AeActions,
    AeButton,
    AeCard,
    AeCheckboxGroup,
    AeChecklist,
    AeChecklistItem,
    AeCodeInput,
    AeCopyField,
    AeField,
    AeInlineQuestion,
    AeMenuDrawer,
    AeNamePreview,
    AePageHeader,
    AePageSection,
    AeResultPicker,
    AeRowEditor,
    AeSectionHeader,
    AeSortableList,
    AeSteps,
    AeSubjectColorPicker,
    AeThemeButton,
    AeTimeline,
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
}
