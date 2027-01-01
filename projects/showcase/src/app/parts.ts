import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  AeAccordion,
  AeAccordionItem,
  AeAvatar,
  AeBadge,
  AeButton,
  AeCard,
  AeCheckbox,
  AeChoiceCard,
  AeChoiceList,
  AeCounts,
  AeEffects,
  AeGaps,
  AeIcon,
  AeInlineQuestion,
  AeInput,
  AeLine,
  AeLines,
  AeLineText,
  AeLink,
  AeMenuColumn,
  AeMissing,
  AeNavGroup,
  AeNavItem,
  AeNote,
  AePageHeader,
  AePageLinks,
  AePaper,
  AePaperFacts,
  AePeriodBars,
  AePersonButton,
  AePick,
  AePickBox,
  AePicks,
  AeSectionHeader,
  AeSkipLink,
  AeStickyBar,
  AeStrip,
  AeStripLink,
  AeSubjectMark,
  AeSubjectPreview,
  AeToggleTiles,
  AeWarning,
  Count,
  IconName,
  NamedPeriod,
} from '@gadia/aether-ui';

@Component({
  selector: 'show-parts',
  imports: [
    AeAccordion,
    AeAccordionItem,
    AeAvatar,
    AeBadge,
    AeButton,
    AeCard,
    AeCheckbox,
    AeChoiceCard,
    AeChoiceList,
    AeCounts,
    AeEffects,
    AeGaps,
    AeIcon,
    AeInlineQuestion,
    AeInput,
    AeLine,
    AeLines,
    AeLineText,
    AeLink,
    AeMenuColumn,
    AeMissing,
    AeNavGroup,
    AeNavItem,
    AeNote,
    AePageHeader,
    AePageLinks,
    AePaper,
    AePaperFacts,
    AePeriodBars,
    AePersonButton,
    AePick,
    AePickBox,
    AePicks,
    AeSectionHeader,
    AeSkipLink,
    AeStickyBar,
    AeStrip,
    AeStripLink,
    AeSubjectMark,
    AeSubjectPreview,
    AeToggleTiles,
    AeWarning,
  ],
  template: `
    <ae-page-header
      heading="Éléments"
      subtitle="Lignes, notes, choix et cadre d’une page"
    />

    <ae-page-links label="Préparer les groupes" [links]="links" />

    <section class="show-block">
      <ae-section-header heading="Lignes" />
      <div class="show-line">
        <select aeInput filter aria-label="Niveau">
          <option>Tous</option>
        </select>
        <select aeInput filter="whole" aria-label="Professeurs">
          <option>Avec ou sans professeur</option>
        </select>
      </div>
      <div class="ae-cols-2-even">
        <ul aeLines aria-label="Classes">
          <li>
            <a aeLine href="elements"
              ><span aeLineText
                ><strong>4e B</strong
                ><span class="ae-small ae-muted">28 élèves</span></span
              ><ae-icon name="caret-right" size="sm"
            /></a>
          </li>
          <li>
            <button aeLine>
              <ae-subject-mark shape="block" [color]="1" />
              <span aeLineText
                ><strong>Mathématiques</strong
                ><ae-warning iconSize="sm" class="ae-small"
                  >Aucun professeur</ae-warning
                ></span
              ><ae-icon name="caret-right" size="sm" />
            </button>
          </li>
          <li>
            <button aeLine aria-expanded="true">
              <ae-subject-mark [color]="3" />
              <span aeLineText
                ><strong>SVT 1A</strong
                ><span class="ae-small ae-muted">2 places libres</span></span
              ><strong class="ae-ui ae-num">33 élèves</strong>
            </button>
          </li>
          <li aeLine>
            <ae-subject-mark [color]="5" />
            <span aeLineText
              ><a aeLink asTitle href="elements">Anglais</a
              ><span class="ae-small ae-muted">Mme Costa</span></span
            >
            <button aeButton size="sm">Modifier</button>
          </li>
        </ul>
        <ul aeLines layout="roomy" tone="danger" aria-label="Fichiers refusés">
          <li aeLine>
            <ae-icon name="x-circle" weight="fill" size="lg" />
            <div aeLineText>
              <strong class="ae-ui">Ce fichier est vide</strong>
              <span class="ae-small ae-muted">eleves.csv</span>
            </div>
            <button aeButton size="sm">Ignorer</button>
          </li>
        </ul>
      </div>
      <ae-counts [counts]="counts" (chosen)="$event.event.preventDefault()" />
      <ae-counts heading="Cette année" layout="list" [counts]="year" />
      <ae-accordion arrow="start">
        <ae-accordion-item heading="12 élèves ajoutés">
          Awa Traoré, Zoé Garcia…
        </ae-accordion-item>
        <ae-accordion-item heading="2 classes ajoutées" [open]="true">
          4e A et 4e B
        </ae-accordion-item>
      </ae-accordion>
    </section>

    <section class="show-block">
      <ae-section-header heading="Notes" />
      <ae-gaps heading="À compléter" label="Ce qui manque">
        <button aeButton size="sm" icon="warning" aria-pressed="true">
          3 élèves sans classe
        </button>
        <button aeButton size="sm" icon="warning" aria-pressed="false">
          2 enseignements sans professeur
        </button>
      </ae-gaps>
      <div class="ae-cols-2-even">
        <ae-note class="ae-ui" icon="users-three"
          >Les élèves et les professeurs ne sont pas recopiés.</ae-note
        >
        <ae-missing heading="Sans professeur"
          ><span class="ae-small"
            >Vous pouvez enregistrer ainsi et choisir plus tard.</span
          ></ae-missing
        >
        <ae-effects heading="Ce qui va changer" [effects]="effects" />
        <ae-inline-question
          tone="warning"
          question="Mettre « Latin » hors service ?"
          detail="Les cours déjà placés restent."
          action="Mettre hors service"
          keep="Garder en service"
        />
      </div>
      <ae-strip tone="neutral" icon="lock-simple" iconWeight="regular">
        <span
          >L’année 2026-2027 est terminée.
          <a aeStripLink href="elements">Revenir à l’année en cours</a></span
        >
      </ae-strip>
    </section>

    <section class="show-block">
      <ae-section-header heading="Choix" />
      <fieldset class="show-choices">
        <legend class="ae-sr">D’où viennent les fichiers</legend>
        <ae-choice-card
          name="source"
          value="official"
          heading="SIECLE et STS-Web"
          [(chosen)]="source"
        >
          <ae-badge tone="accent">Recommandé</ae-badge>
          <p class="ae-ui ae-muted">Les fichiers de l’Éducation nationale.</p>
        </ae-choice-card>
        <ae-choice-card
          name="source"
          value="csv"
          heading="Fichiers CSV"
          folded
          [(chosen)]="source"
        >
          <p class="ae-ui ae-muted">Un tableur, ou un autre logiciel.</p>
        </ae-choice-card>
      </fieldset>
      <div class="ae-cols-2-even">
        <ul aePicks aria-label="Professeurs">
          <li aePick name="Hélène Faure"></li>
          <li aePick name="Karim Benali" fixed></li>
        </ul>
        <div aePickBox active>
          <div class="ae-row">
            <ae-avatar decorative name="Ada Martin" />
            <strong class="ae-ui">Ada Martin</strong>
          </div>
          <button aeButton layout="line">
            Nadia Costa
            <span class="ae-small ae-muted">Anglais, 4e A et 4e B</span>
          </button>
        </div>
        <ae-card spacing="roomy">
          <ae-toggle-tiles
            label="Leurs trois spécialités"
            [most]="3"
            [tiles]="specialties"
            [(value)]="chosenSpecialties"
          />
          <ae-toggle-tiles
            label="Options"
            [tiles]="options"
            [mixed]="['latin']"
          />
        </ae-card>
        <ae-choice-list
          cards
          label="Classe de la rentrée"
          [options]="moves"
          [(value)]="move"
        />
        <ae-card spacing="tight" tone="warning">
          <ae-checkbox tall label="Zoé Garcia" hint="À placer" />
          <ae-checkbox tall label="Awa Traoré" hint="4e B" />
        </ae-card>
        <ae-card spacing="roomy">
          <ae-period-bars
            heading="Qui enseigne, et quand"
            from="2027-09-01"
            to="2028-07-05"
            [periods]="periods"
          />
          <ae-subject-preview heading="Latin" [color]="7"
            >LAT. Le nom est toujours écrit à côté de la
            couleur.</ae-subject-preview
          >
        </ae-card>
      </div>
    </section>

    <section class="show-block">
      <ae-section-header heading="Cadre d’une page" />
      <div class="show-frame" tabindex="0" role="group" aria-label="Exemple">
        <a [aeSkipLink]="content">Aller au contenu</a>
        <div aeMenuColumn>
          <ae-nav-group label="Établissement">
            <a
              aeNavItem
              href="elements"
              icon="chalkboard-teacher"
              label="Classes"
              active
            ></a>
          </ae-nav-group>
        </div>
        <div class="show-frame__page">
          <header aeStickyBar>
            <button aePersonButton name="Ada Martin"></button>
          </header>
          <div #content id="show-content" tabindex="-1">Contenu de la page</div>
        </div>
      </div>
      <article aePaper>
        <h3 class="ae-heading">Zoé Garcia</h3>
        <dl aePaperFacts>
          <dt>Identifiant</dt>
          <dd>zoe.garcia</dd>
          <dt>Code</dt>
          <dd>K7P4-29XD</dd>
        </dl>
      </article>
      <div class="ae-actionbar ae-actionbar--pair">
        <button aeButton>Créer une série</button>
        <button aeButton variant="primary">Créer une salle</button>
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-page' },
})
export class PartsPage {
  protected readonly links = [
    { label: 'Vœux', link: '/elements', current: true },
    { label: 'Groupes proposés', link: '/outils' },
  ];
  protected readonly specialties = ['Maths', 'SVT', 'SES', 'HGGSP'].map(
    (label) => ({ value: label, label }),
  );
  protected readonly chosenSpecialties = signal(['Maths', 'SVT', 'SES']);
  protected readonly options = [
    { value: 'latin', label: 'Latin, 2 sur 3' },
    { value: 'theatre', label: 'Théâtre', count: 12 },
  ];
  protected readonly move = signal<string | null>('a');
  protected readonly moves = [
    { value: 'a', label: '1re A', hint: '34 élèves sur 35' },
    {
      value: 'b',
      label: '1re B',
      hint: '35 élèves sur 35',
      warnings: ['Un élève de trop.', 'Elle ne propose pas le latin.'],
    },
  ];
  protected readonly source = signal<string | null>('official');
  protected readonly year = [
    { label: 'absences', count: 4 },
    { label: 'retard', count: 1 },
    { label: 'demi-journées sans motif valable', count: 2 },
  ];
  protected readonly counts: Count[] = [
    { label: 'ajouts', count: 14, href: 'elements' },
    { label: 'changements', count: 3, href: 'elements' },
    { label: 'erreurs', count: 0 },
  ];
  protected readonly effects: { icon: IconName; text: string }[] = [
    { icon: 'sign-out', text: 'Zoé quitte la 4e A le 9 mars.' },
    { icon: 'users-three', text: 'Ses groupes ne changent pas.' },
  ];
  protected readonly periods: NamedPeriod[] = [
    { name: 'Nadia Costa', detail: 'Toute l’année' },
    {
      name: 'Karim Benali',
      detail: 'Du 9 au 20 mars',
      from: '2028-03-09',
      to: '2028-03-20',
    },
  ];
}
