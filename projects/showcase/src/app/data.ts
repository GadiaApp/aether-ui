import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import {
  AeAccordion,
  AeAccordionItem,
  AeBulkActionBar,
  AeButton,
  AeCell,
  AeDataTable,
  AePageHeader,
  formatNumber,
  TableColumn,
  TableSort,
} from '@gadia/aether-ui';
import { AeAttendanceChip } from '@gadia/aether-ui/attendance';
import { AeGrade } from '@gadia/aether-ui/school';

interface Pupil {
  id: string;
  name: string;
  classroom: string;
  average: number | null;
  late: number;
}

@Component({
  selector: 'show-data',
  imports: [
    AeAccordion,
    AeAccordionItem,
    AeAttendanceChip,
    AeBulkActionBar,
    AeButton,
    AeCell,
    AeDataTable,
    AeGrade,
    AePageHeader,
  ],
  template: `
    <ae-page-header
      heading="Données"
      subtitle="Tableaux et parties qui se replient"
    />
    <ae-data-table
      label="Élèves de 4e"
      selectable
      [columns]="columns"
      [rows]="rows()"
      [rowName]="nameOf"
      [footer]="{ name: 'Moyenne', average: average }"
      [(selected)]="selected"
      [(sort)]="sort"
    >
      <ng-template aeCell="average" let-row
        ><ae-grade [value]="row.average"
      /></ng-template>
      <ng-template aeCell="late" let-row>
        @if (row.late) {
          <ae-attendance-chip kind="late" [duration]="row.late + ' min'" />
        }
      </ng-template>
    </ae-data-table>
    <ae-bulk-action-bar
      [count]="selected().length"
      (cleared)="selected.set([])"
    >
      <button aeButton size="sm" icon="paper-plane-tilt">
        Écrire aux familles
      </button>
    </ae-bulk-action-bar>
    <div class="ae-cols-2-even">
      <ae-data-table
        label="Chargement"
        loading
        [columns]="columns"
        [rows]="[]"
      />
      <table class="ae-table">
        <caption class="ae-sr">
          Choix à faire
        </caption>
        <thead>
          <tr>
            <th scope="col">Information</th>
            <th scope="col">Valeur</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Nom</th>
            <td>Martin Léa</td>
          </tr>
          <tr>
            <th scope="row">Née le</th>
            <td>12 mars 2012</td>
          </tr>
        </tbody>
      </table>
      <ae-accordion single>
        <ae-accordion-item
          [level]="2"
          heading="Responsables"
          meta="2 personnes"
          icon="users"
          [open]="true"
        >
          Claire Martin et Paul Martin
        </ae-accordion-item>
        <ae-accordion-item [level]="2" heading="Santé" icon="first-aid"
          >Aucune information</ae-accordion-item
        >
      </ae-accordion>
    </div>
  `,
  host: { class: 'ae-page' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataPage {
  private readonly pupils: Pupil[] = [
    { id: '1', name: 'Bernard Hugo', classroom: '4e A', average: 9.5, late: 0 },
    { id: '2', name: 'Garcia Zoé', classroom: '4e B', average: 16.25, late: 0 },
    { id: '3', name: 'Leroy Tom', classroom: '4e B', average: null, late: 12 },
    { id: '4', name: 'Martin Léa', classroom: '4e A', average: 13.4, late: 0 },
    { id: '5', name: 'Petit Inès', classroom: '4e B', average: 6.75, late: 5 },
  ];
  protected readonly average = formatNumber(11.48);
  protected readonly columns: TableColumn[] = [
    { key: 'name', label: 'Élève', sortable: true, pinned: true },
    { key: 'classroom', label: 'Classe', sortable: true },
    { key: 'average', label: 'Moyenne', numeric: true, sortable: true },
    { key: 'late', label: 'Retards' },
  ];
  protected readonly selected = signal<string[]>(['2']);
  protected readonly sort = signal<TableSort | null>({
    key: 'name',
    direction: 'asc',
  });
  protected readonly nameOf = ({ name }: Pupil) => name;
  protected readonly rows = computed(() => {
    const { key, direction } = this.sort()!;
    const side = direction === 'asc' ? 1 : -1;
    const read = (pupil: Pupil) => pupil[key as keyof Pupil] ?? '';
    return [...this.pupils].sort(
      (first, second) =>
        side *
        String(read(first)).localeCompare(String(read(second)), 'fr', {
          numeric: true,
        }),
    );
  });
}
