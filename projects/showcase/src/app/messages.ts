import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import {
  AeActions,
  AeBanner,
  AeButton,
  AeCard,
  AeDivider,
  AeEmptyState,
  AeField,
  AeFooter,
  AeInput,
  AeLockedState,
  AeMenu,
  AeMenuItem,
  AeMenuLabel,
  AeModal,
  AePageHeader,
  AePanelTrigger,
  AePopover,
  AeSheet,
  AeSidePanel,
  AeStrip,
  AeToaster,
  AeTooltip,
} from '@gadia/aether-ui';

@Component({
  selector: 'show-messages',
  imports: [
    AeActions,
    AeBanner,
    AeButton,
    AeCard,
    AeDivider,
    AeEmptyState,
    AeField,
    AeFooter,
    AeInput,
    AeLockedState,
    AeMenu,
    AeMenuItem,
    AeMenuLabel,
    AeModal,
    AePageHeader,
    AePanelTrigger,
    AePopover,
    AeSheet,
    AeSidePanel,
    AeStrip,
    AeTooltip,
  ],
  template: `
    <ae-page-header
      heading="Messages"
      subtitle="Bandeaux, états, fenêtres et menus"
    />
    <section class="show-line" aria-label="Fenêtres et menus">
      <button aeButton (click)="modal.set(true)">Ouvrir une fenêtre</button>
      <button aeButton (click)="side.set(true)">
        Ouvrir une fenêtre sur le côté
      </button>
      <button aeButton (click)="panel.set(true)">Ouvrir un panneau</button>
      <button aeButton (click)="sheet.set(true)">Ouvrir une feuille</button>
      <button aeButton trailingIcon="caret-down" [aePanelTrigger]="menu">
        Ouvrir un menu
      </button>
      <button aeButton icon="funnel" [aePanelTrigger]="filters">
        Filtrer la liste
      </button>
      <button aeButton (click)="save()">Afficher un message</button>
      <button aeButton variant="quiet" aeTooltip="Moyenne des 28 élèves">
        Survoler ce bouton
      </button>
    </section>
    <ae-menu #menu label="Actions sur l’évaluation">
      <div aeMenuLabel>Évaluation</div>
      <button aeMenuItem icon="copy" shortcut="⌘D">Dupliquer</button>
      <button aeMenuItem icon="printer" disabled>Imprimer</button>
      <hr aeDivider />
      <button aeMenuItem icon="trash" danger>Supprimer</button>
    </ae-menu>
    <ae-popover #filters heading="Filtrer la liste">
      <ae-field label="Matière"><input aeInput /></ae-field>
      <button
        aeFooter
        aeButton
        size="sm"
        variant="primary"
        (click)="filters.close()"
      >
        Appliquer les filtres
      </button>
    </ae-popover>
    <ae-modal
      heading="Supprimer l’évaluation"
      description="Les 28 notes seront aussi supprimées."
      [(open)]="modal"
    >
      <p>
        Les élèves et les familles ne la verront plus. Cette action ne peut pas
        être annulée.
      </p>
      <ng-container aeFooter>
        <button aeButton (click)="modal.set(false)">Annuler</button>
        <button aeButton variant="danger" (click)="modal.set(false)">
          Supprimer l’évaluation
        </button>
      </ng-container>
    </ae-modal>
    <ae-modal
      heading="Modifier la salle"
      description="Bâtiment A"
      placement="side"
      [(open)]="side"
    >
      <ae-field label="Nom"><input aeInput value="A 101" /></ae-field>
      <button aeFooter aeButton variant="primary" (click)="side.set(false)">
        Enregistrer
      </button>
    </ae-modal>
    <ae-side-panel heading="Léa Martin" subtitle="4e B" [(open)]="panel">
      <p>La liste reste utilisable pendant que ce panneau est ouvert.</p>
      <button aeFooter aeButton variant="primary" (click)="panel.set(false)">
        Fermer le dossier
      </button>
    </ae-side-panel>
    <ae-sheet heading="Trier les messages" [(open)]="sheet">
      <button aeButton block (click)="sheet.set(false)">
        Du plus récent au plus ancien
      </button>
    </ae-sheet>

    <section class="show-block" aria-label="Bandeaux">
      <ae-strip icon="wifi-slash"
        >Hors connexion. Vos saisies seront envoyées au retour du
        réseau.</ae-strip
      >
      <ae-strip tone="info">Votre session se termine dans 5 minutes.</ae-strip>
      <ae-banner heading="Nouvelle période"
        >Le 2e trimestre commence lundi.</ae-banner
      >
      <ae-banner tone="success" heading="Bulletins envoyés"
        >Les 28 familles de la 4e B les ont reçus.</ae-banner
      >
      <ae-banner tone="warning" heading="Appel non fait" dismissible>
        L’appel de 10 h n’a pas été saisi.
        <button aeActions aeButton size="sm">Faire l’appel</button>
      </ae-banner>
      <ae-banner tone="danger" heading="Import refusé"
        >Trois lignes n’ont pas de date de naissance.</ae-banner
      >
    </section>
    <div class="ae-cols-3">
      <ae-card>
        <ae-empty-state
          inline
          heading="Aucun devoir pour demain"
          icon="confetti"
        >
          Profitez de votre soirée.
        </ae-empty-state>
      </ae-card>
      <ae-card>
        <ae-empty-state
          inline
          tone="neutral"
          heading="Aucun résultat"
          icon="magnifying-glass"
        >
          Essayez avec un autre nom.
          <button aeActions aeButton size="sm">Effacer la recherche</button>
        </ae-empty-state>
      </ae-card>
      <ae-locked-state heading="Dossier réservé à la direction">
        Demandez l’accès au chef d’établissement.
      </ae-locked-state>
    </div>
  `,
  host: { class: 'ae-page' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MessagesPage {
  private readonly toaster = inject(AeToaster);
  readonly modal = signal(false);
  readonly side = signal(false);
  readonly panel = signal(false);
  readonly sheet = signal(false);

  save() {
    this.toaster.show('Note enregistrée');
    this.toaster.show('Évaluation supprimée', {
      tone: 'info',
      action: {
        label: 'Annuler',
        run: () => this.toaster.show('Évaluation rétablie'),
      },
    });
  }
}
