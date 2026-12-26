import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  AeCheckbox,
  AeField,
  AeFileDrop,
  AeInput,
  AeInputGroup,
  AePageHeader,
  AePassword,
  AeRadioGroup,
  AeSearchField,
  AeSegmentedControl,
  AeSwitch,
  ChoiceOption,
} from '@gadia/aether-ui';

@Component({
  selector: 'show-forms',
  imports: [
    AeCheckbox,
    AeField,
    AeFileDrop,
    AeInput,
    AeInputGroup,
    AePageHeader,
    AePassword,
    AeRadioGroup,
    AeSearchField,
    AeSegmentedControl,
    AeSwitch,
  ],
  template: `
    <ae-page-header
      heading="Formulaires"
      subtitle="Champs, choix et fichiers"
    />
    <div class="ae-cols-2-even">
      <section class="show-block" aria-label="Champs">
        <ae-field
          label="Identifiant"
          help="Il est écrit sur le courrier de l’établissement."
          required
        >
          <input aeInput autocomplete="username" />
        </ae-field>
        <ae-field
          label="Code d’activation"
          error="Ce code a expiré. Demandez-en un autre au secrétariat."
        >
          <ae-input-group icon="key"
            ><input aeInput value="K7P4-29XD"
          /></ae-input-group>
        </ae-field>
        <ae-field label="Mot de passe"><ae-password /></ae-field>
        <ae-field label="Classe">
          <select aeInput>
            <option>4e A</option>
            <option>4e B</option>
          </select>
        </ae-field>
        <ae-field label="Appréciation">
          <textarea aeInput rows="3">
Trimestre sérieux, participation en progrès.</textarea>
        </ae-field>
        <ae-field label="Matricule"
          ><input aeInput disabled value="2026-0418"
        /></ae-field>
        <ae-search-field label="Rechercher un élève" [(value)]="search" />
      </section>
      <section class="show-block" aria-label="Choix">
        <ae-field label="Rôle"
          ><ae-radio-group [options]="roles" [(value)]="role"
        /></ae-field>
        <ae-radio-group
          label="Que voulez-vous créer ?"
          layout="cards"
          [options]="kinds"
          [(value)]="kind"
        />
        <div>
          <ae-checkbox
            label="Prévenir les responsables"
            hint="Un courriel part ce soir."
            [(value)]="warn"
          />
        </div>
        <div><ae-checkbox label="Une partie des classes" indeterminate /></div>
        <div><ae-checkbox label="Choix fermé" disabled /></div>
        <div>
          <ae-switch label="Recevoir les notifications" [(value)]="notify" />
        </div>
        <div>
          <ae-segmented-control
            label="Vue"
            [options]="views"
            [(value)]="view"
          />
        </div>
        <ae-file-drop
          hint="PDF, JPEG ou PNG, 10 Mo au plus"
          accept=".pdf,image/*"
        />
      </section>
    </div>
  `,
  host: { class: 'ae-page' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormsPage {
  protected readonly search = signal<string | null>('Martin');
  protected readonly role = signal<string | null>('teacher');
  protected readonly warn = signal(true);
  protected readonly notify = signal(true);
  protected readonly view = signal<string | null>('week');
  protected readonly kind = signal<string | null>('class');
  protected readonly kinds: ChoiceOption[] = [
    { value: 'class', label: 'Une classe', hint: 'Un élève n’en a qu’une' },
    {
      value: 'group',
      label: 'Un groupe',
      hint: 'Un élève peut en avoir trois',
    },
  ];
  protected readonly roles: ChoiceOption[] = [
    {
      value: 'teacher',
      label: 'Enseignant',
      hint: 'Notes, appel et cahier de textes',
    },
    { value: 'office', label: 'Secrétariat', hint: 'Dossiers et inscriptions' },
    { value: 'head', label: 'Direction', disabled: true },
  ];
  protected readonly views: ChoiceOption[] = [
    { value: 'day', label: 'Jour' },
    { value: 'week', label: 'Semaine', icon: 'calendar-dots' },
    { value: 'list', label: 'Liste', icon: 'list' },
  ];
}
