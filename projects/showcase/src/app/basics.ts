import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  AeActions,
  AeAvatar,
  AeAvatarStack,
  AeBadge,
  AeButton,
  AeButtonGroup,
  AeCard,
  AeDivider,
  AeFooter,
  AeIcon,
  AeIconButton,
  AeLink,
  AePageHeader,
  AeProgress,
  AeProgressRing,
  AeSectionHeader,
  AeSkeletonRows,
  AeTag,
} from '@gadia/aether-ui';

@Component({
  selector: 'show-basics',
  imports: [
    AeActions,
    AeAvatar,
    AeAvatarStack,
    AeBadge,
    AeButton,
    AeButtonGroup,
    AeCard,
    AeDivider,
    AeFooter,
    AeIcon,
    AeIconButton,
    AeLink,
    AePageHeader,
    AeProgress,
    AeProgressRing,
    AeSectionHeader,
    AeSkeletonRows,
    AeTag,
  ],
  template: `
    <ae-page-header
      heading="Bases"
      subtitle="Boutons, badges, avatars, cartes et chargement"
    />
    <section class="show-block">
      <ae-section-header heading="Boutons" />
      @for (size of sizes; track size) {
        <div class="show-line">
          <button aeButton variant="primary" icon="check" [size]="size">
            Enregistrer la note
          </button>
          <button aeButton [size]="size">Annuler</button>
          <button aeButton variant="quiet" [size]="size">Voir le détail</button>
          <button aeButton variant="danger" icon="trash" [size]="size">
            Supprimer la note
          </button>
          <button aeButton variant="danger-quiet" [size]="size">
            Retirer l’élève
          </button>
        </div>
      }
      <div class="show-line">
        <button aeButton variant="primary" loading>Enregistrer la note</button>
        <button aeButton loading>Importer les élèves</button>
        <button aeButton variant="primary" disabled>Envoyer le message</button>
        <a aeButton href="#" trailingIcon="arrow-right">Ouvrir le dossier</a>
        <div aeButtonGroup aria-label="Période">
          <button aeButton>Jour</button><button aeButton>Semaine</button
          ><button aeButton>Mois</button>
        </div>
        <button aeIconButton icon="pencil-simple" label="Modifier"></button>
        <button aeIconButton icon="funnel" label="Filtrer" outlined></button>
        <a aeLink href="#">Mot de passe oublié</a>
        <a aeLink quiet href="#">Mentions légales</a>
        <button aeLink>Utiliser un code de secours</button>
      </div>
    </section>
    <section class="show-block">
      <ae-section-header heading="Badges et personnes" />
      <div class="show-line">
        <ae-badge>Brouillon</ae-badge>
        <ae-badge tone="accent">4e B</ae-badge>
        <ae-badge tone="success" icon="check-circle">Signé</ae-badge>
        <ae-badge tone="warning" icon="warning">En attente</ae-badge>
        <ae-badge tone="danger" icon="warning-octagon">Refusé</ae-badge>
        <ae-badge tone="info" icon="info">Nouveau</ae-badge>
        <ae-badge tone="solid">Principal</ae-badge>
        <ae-badge [count]="12" />
        <ae-tag removable removeLabel="Retirer 4e B">4e B</ae-tag>
      </div>
      <div class="show-line">
        <ae-avatar name="Léa Martin" size="sm" />
        <ae-avatar name="Hugo Bernard" status="success" />
        <ae-avatar name="Inès Petit" size="lg" />
        <ae-avatar name="Tom Leroy" size="xl" square />
        <ae-avatar-stack [people]="people" [max]="3" />
      </div>
    </section>
    <section class="ae-cols-3">
      <ae-card heading="Conseil de classe">
        <button
          aeActions
          aeIconButton
          size="sm"
          icon="dots-three-vertical"
          label="Actions"
        ></button>
        <p>Le conseil de la 4e B a lieu jeudi à 17 h, en salle 204.</p>
        <button aeFooter aeButton size="sm">Voir l’ordre du jour</button>
      </ae-card>
      <ae-card heading="Import des élèves" variant="sunken">
        <ae-progress label="312 élèves sur 480" [value]="65" />
        <ae-progress label="Vérification en cours" indeterminate />
        <hr aeDivider />
        <ae-progress-ring label="Compétences validées" [value]="72"
          >72&#8239;%</ae-progress-ring
        >
      </ae-card>
      <ae-card heading="Chargement"><ae-skeleton-rows [rows]="4" /></ae-card>
    </section>
    <section class="show-line" aria-label="Poids des icônes">
      <ae-icon name="calendar-blank" size="lg" />
      <ae-icon name="calendar-blank" size="lg" weight="bold" />
      <ae-icon name="calendar-blank" size="lg" weight="fill" />
      <ae-icon name="calendar-blank" size="lg" weight="duotone" />
    </section>
  `,
  host: { class: 'ae-page' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BasicsPage {
  protected readonly sizes = ['lg', 'md', 'sm'] as const;
  protected readonly people = [
    { name: 'Léa Martin' },
    { name: 'Hugo Bernard' },
    { name: 'Inès Petit' },
    { name: 'Tom Leroy' },
    { name: 'Zoé Garcia' },
  ];
}
