import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { AeButton } from '@gadia/aether-ui';

/**
 * One version of what happened.
 */
export interface Fact {
  id: string;
  text: string;
  /** Who said it, for example "Appel de 10 h 05" */
  source: string;
  time: string;
  /** Verb and object, for example "Garder l’absence" */
  keep: string;
}

/**
 * Two pieces of information that contradict each other, side by side. None is chosen beforehand.
 */
@Component({
  selector: 'ae-conflicting-facts',
  imports: [AeButton],
  template: `
    @for (fact of facts(); track fact.id) {
      <div class="ae-facts__one">
        <span class="ae-ui ae-strong">{{ fact.text }}</span>
        <span class="ae-small ae-muted"
          >{{ fact.source }}, {{ fact.time }}</span
        >
        <button aeButton size="sm" (click)="kept.emit(fact)">
          {{ fact.keep }}
        </button>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-facts',
    role: 'group',
    '[attr.aria-label]': 'label()',
  },
})
export class AeConflictingFacts {
  readonly label = input('Deux informations se contredisent');
  readonly facts = input.required<[Fact, Fact]>();
  readonly kept = output<Fact>();
}

/**
 * Change made to a file. Without a former value, something was added.
 */
export interface ChangeLogEntry {
  who: string;
  when: string;
  /** For example "Fin corrigée" */
  what: string;
  before?: string;
  after?: string;
}

/**
 * Who changed what, and when, in the order they are given.
 */
@Component({
  selector: 'ae-change-log',
  template: `
    <ol class="ae-changelog__list">
      @for (entry of entries(); track $index) {
        <li class="ae-changelog__entry">
          <span class="ae-ui">
            <span>{{ entry.what }}@if (entry.after) {&nbsp;:}</span>
            @if (entry.after) {
              &ngsp;<strong>{{ entry.after }}</strong>
            }
            @if (entry.before) {
              &ngsp;<span>au lieu de {{ entry.before }}</span>
            }
          </span>
          &ngsp;<span class="ae-small ae-subtle"
            >{{ entry.who }}, {{ entry.when }}</span
          >
        </li>
      }
    </ol>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-changelog' },
})
export class AeChangeLog {
  readonly entries = input.required<ChangeLogEntry[]>();
}

/**
 * Person to reach about a pupil. What is placed inside is the way to write to them.
 */
@Component({
  selector: 'ae-contact-row',
  template: `
    <div class="ae-contact__who">
      <strong class="ae-ui">{{ name() }}</strong>
      &ngsp;<span class="ae-small ae-muted">{{
        access() ? link() + ', ' + access() : link()
      }}</span>
      @if (phone(); as number) {
        &ngsp;<a
          class="ae-contact__phone"
          [href]="'tel:' + number.replaceAll(' ', '')"
          >{{ number }}</a
        >
      } @else {
        &ngsp;<span class="ae-small ae-muted">Pas de téléphone</span>
      }
    </div>
    <ng-content />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-contact' },
})
export class AeContactRow {
  readonly name = input.required<string>();
  /** Link with the pupil, for example "Mère" */
  readonly link = input.required<string>();
  /** What this person may see, for example "accès complet" */
  readonly access = input<string>();
  readonly phone = input<string>();
}

/**
 * What waits for an answer, above everything else. It has one action only.
 */
@Component({
  selector: 'ae-request-card',
  template: `
    <div class="ae-request__text">
      <span class="ae-request__notice">{{ notice() }}</span>
      <strong class="ae-body" role="heading" [attr.aria-level]="level()">{{
        heading()
      }}</strong>
      <span class="ae-ui ae-muted"><ng-content /></span>
    </div>
    <ng-content select="[aeActions]" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-request' },
})
export class AeRequestCard {
  readonly notice = input('Une réponse est attendue');
  /** For example "Jeudi 4 mars, de 10 h 05 à 11 h 55" */
  readonly heading = input.required<string>();
  readonly level = input(3);
}
