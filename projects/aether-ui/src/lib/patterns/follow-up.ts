import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

import { AeIcon } from '../core/icon';
import { IconName } from '../core/icon-name';
import { plural } from '../shared/french';

/**
 * Bottom of a page being filled in: what has been noted, where the data is, then the main action.
 * It stays visible. What is placed inside is the state of the sending.
 */
@Component({
  selector: 'ae-summary-bar',
  template: `
    <div class="ae-summarybar__text">
      <strong role="status">{{ summary() }}</strong>
      <ng-content />
    </div>
    <ng-content select="[aeActions]" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-summarybar' },
})
export class AeSummaryBar {
  /** Written as it is read, for example "2 absents, 1 retard" */
  readonly summary = input.required<string>();
}

const SYNC: Record<SyncState, { icon: IconName; tone: string }> = {
  unfinished: { icon: 'circle-dashed', tone: 'neutral' },
  sending: { icon: 'arrow-clockwise', tone: 'neutral' },
  received: { icon: 'check-circle', tone: 'success' },
  kept: { icon: 'device-mobile', tone: 'warning' },
  failed: { icon: 'cloud-warning', tone: 'danger' },
};

export type SyncState =
  | 'unfinished'
  | 'sending'
  | 'received'
  | 'kept'
  | 'failed';

/**
 * Where the data is. "Kept" is on this device only: the school has not received it.
 */
@Component({
  selector: 'ae-sync-status',
  imports: [AeIcon],
  template: `
    <ae-icon size="sm" weight="fill" [name]="shown().icon" />
    <span>{{ text() }}</span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'status', '[class]': "'ae-sync ae-sync--' + shown().tone" },
})
export class AeSyncStatus {
  readonly state = input.required<SyncState>();
  /** Hour of the reception, for example "10 h 14" */
  readonly time = input<string>();
  readonly device = input('cet appareil');

  protected readonly shown = computed(() => SYNC[this.state()]);
  protected readonly text = computed(() => {
    const time = this.time();
    const texts: Record<SyncState, string> = {
      unfinished: 'Pas encore terminé',
      sending: 'Envoi en cours…',
      received: time ? `Reçu à ${time}` : 'Reçu',
      kept: `Gardé sur ${this.device()}, pas encore reçu`,
      failed: 'Envoi impossible',
    };
    return texts[this.state()];
  });
}

/**
 * Age of what is shown. When the server no longer answers, old data says that it is old.
 */
@Component({
  selector: 'ae-freshness',
  imports: [AeIcon],
  template: `
    @if (stale()) {
      <ae-icon size="sm" weight="fill" name="cloud-slash" />
      <span>Gadia ne répond plus. Informations de {{ time() }}.</span>
    } @else {
      <ae-icon size="sm" weight="fill" name="check-circle" />
      <span>Mis à jour à {{ time() }}</span>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'status',
    class: 'ae-sync',
    '[class.ae-sync--warning]': 'stale()',
  },
})
export class AeFreshness {
  /** Hour of the last answer, for example "10 h 21" */
  readonly time = input.required<string>();
  readonly stale = input(false, { transform: booleanAttribute });
}

/**
 * Something to do today, with its lines. Once done, it only says so.
 */
@Component({
  selector: 'ae-task-tile',
  template: `
    <div class="ae-task__title" role="heading" [attr.aria-level]="level()">
      {{ heading() }}
    </div>
    @if (done()) {
      <p class="ae-ui ae-muted">{{ done() }}</p>
    } @else {
      <ul class="ae-task__lines">
        <ng-content />
      </ul>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-task' },
})
export class AeTaskTile {
  /** With the number, for example "2 appels pas faits" */
  readonly heading = input.required<string>();
  readonly level = input(3);
  /** What to write once nothing is left, instead of the lines */
  readonly done = input<string>();
}

/**
 * Line of a task, with one action at most.
 */
@Component({
  selector: 'li[aeTaskLine]',
  template: `
    <span class="ae-task__text">
      <strong class="ae-ui">{{ heading() }}</strong>
      @if (detail()) {
        &ngsp;<span class="ae-small ae-muted">{{ detail() }}</span>
      }
    </span>
    <ng-content select="[aeActions]" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-task__line' },
})
export class AeTaskLine {
  readonly heading = input.required<string>();
  readonly detail = input<string>();
}

/**
 * Person who receives a message.
 */
export interface Recipient {
  id: string;
  name: string;
  /** Why this person receives it, for example "Mère de Zoé Garcia" */
  detail?: string;
}

const RECIPIENTS_SHOWN = 5;

/**
 * Who receives a message, before it is sent. It counts people: a pupil with two guardians is two.
 */
@Component({
  selector: 'ae-recipients-summary',
  template: `
    <p class="ae-ui ae-strong">{{ title() }}</p>
    @if (people().length > 0) {
      <ul class="ae-recipients__list">
        @for (person of first(); track person.id) {
          <li>
            {{ person.name }}
            @if (person.detail) {
              &ngsp;<span class="ae-small ae-subtle">{{ person.detail }}</span>
            }
          </li>
        }
      </ul>
    }
    @if (others().length > 0) {
      <details>
        <summary class="ae-small">
          Voir les {{ others().length }} autres
        </summary>
        <ul class="ae-recipients__list">
          @for (person of others(); track person.id) {
            <li>
              {{ person.name }}
              @if (person.detail) {
                &ngsp;<span class="ae-small ae-subtle">{{
                  person.detail
                }}</span>
              }
            </li>
          }
        </ul>
      </details>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-recipients' },
})
export class AeRecipientsSummary {
  readonly people = input.required<Recipient[]>();
  /** What these people are, in the singular */
  readonly noun = input('responsable');

  protected readonly title = computed(() => {
    const count = this.people().length;
    if (count === 0) return 'Personne ne recevra ce message';
    const verb = count > 1 ? 'recevront' : 'recevra';
    return `${plural(count, this.noun())} ${verb} ce message`;
  });
  protected readonly first = computed(() => {
    const people = this.people();
    const oneLeft = people.length === RECIPIENTS_SHOWN + 1;
    return people.slice(0, oneLeft ? undefined : RECIPIENTS_SHOWN);
  });
  protected readonly others = computed(() =>
    this.people().slice(this.first().length),
  );
}
