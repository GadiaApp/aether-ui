import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';

import { AeAvatar } from '../core/avatar';
import { AeBadge, BadgeTone } from '../core/badge';
import { AeIcon } from '../core/icon';
import { AeCheckbox } from '../forms/choices';
import { plural } from '../shared/french';
import { nextId } from '../shared/ids';
import { subjectClass } from './subject';

const attachmentsText = (count: number) =>
  plural(count, 'pièce jointe', 'pièces jointes');

/**
 * Homework to do, that the pupil ticks once done.
 */
@Component({
  selector: 'ae-homework-row',
  imports: [AeCheckbox, AeIcon],
  template: `
    <ae-checkbox
      [aria-label]="'Fait : ' + subject() + ', ' + text()"
      [(value)]="done"
    />
    <div class="ae-homework__main">
      <span class="ae-homework__subject">{{ subject() }}</span>
      <span class="ae-homework__text">{{ text() }}</span>
      @if (attachments() > 0) {
        <span class="ae-homework__attach">
          <ae-icon name="paperclip" size="sm" />{{ files() }}
        </span>
      }
    </div>
    <span class="ae-homework__due" [class.is-soon]="dueSoon() && !done()">
      {{ due() }}
    </span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'classes()', '[class.is-done]': 'done()' },
})
export class AeHomeworkRow {
  readonly subject = input.required<string>();
  readonly subjectCode = input<string>();
  /** Number of the colour, from 1 to 14, when the school has chosen one */
  readonly color = input<number>();
  readonly text = input.required<string>();
  readonly due = input<string>();
  readonly dueSoon = input(false, { transform: booleanAttribute });
  readonly attachments = input(0);
  readonly done = model(false);

  protected readonly files = computed(() =>
    attachmentsText(this.attachments()),
  );
  protected readonly classes = computed(
    () =>
      `ae-homework ${subjectClass(this.subjectCode() ?? this.subject(), this.color())}`,
  );
}

/**
 * Message in a list, as a button or a link.
 */
@Component({
  selector: 'button[aeMessageRow], a[aeMessageRow]',
  imports: [AeAvatar, AeIcon],
  template: `
    <ae-avatar decorative size="sm" [name]="from()" />
    <span class="ae-msg__main">
      <span class="ae-msg__from">
        @if (unread()) {
          <span class="ae-sr">Non lu. </span>
        }
        <span class="ae-strong">{{ from() }}</span>
        @if (recipients()) {
          <span class="ae-caption ae-subtle">à {{ recipients() }}</span>
        }
      </span>
      <span class="ae-msg__subject">{{ subject() }}</span>
      <span class="ae-msg__excerpt">{{ excerpt() }}</span>
    </span>
    <span class="ae-msg__side">
      <span class="ae-msg__date">{{ date() }}</span>
      @if (attachments() > 0) {
        <ae-icon name="paperclip" size="sm" />
        <span class="ae-sr">{{ files() }}</span>
      }
    </span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-msg', '[class.is-unread]': 'unread()' },
})
export class AeMessageRow {
  readonly from = input.required<string>();
  readonly subject = input.required<string>();
  readonly excerpt = input<string>();
  readonly date = input<string>();
  readonly recipients = input<string>();
  readonly attachments = input(0);
  readonly unread = input(false, { transform: booleanAttribute });

  protected readonly files = computed(() =>
    attachmentsText(this.attachments()),
  );
}

/**
 * Message in a conversation.
 */
@Component({
  selector: 'ae-message-bubble',
  template: `
    <div
      class="ae-bubble"
      [class.ae-bubble--own]="own()"
      [class.ae-bubble--other]="!own()"
    >
      <ng-content />
    </div>
    <span class="ae-bubble__meta">
      <span [class.ae-sr]="own()">{{ own() ? 'Vous' : author() }}</span>
      <span>{{ time() }}</span>
    </span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-exchange', '[class.is-own]': 'own()' },
})
export class AeMessageBubble {
  readonly author = input<string>();
  readonly time = input<string>();
  readonly own = input(false, { transform: booleanAttribute });
}

export interface PollOption {
  label: string;
  votes: number;
}

/**
 * Question with one answer. The results only appear after answering, or once it is closed.
 */
@Component({
  selector: 'ae-poll',
  template: `
    <div class="ae-card__title" [id]="name">{{ question() }}</div>
    @for (option of results(); track $index) {
      <label
        class="ae-poll__opt"
        [class.is-chosen]="chosen() === $index"
        [class.is-closed]="closed()"
      >
        <input
          type="radio"
          class="ae-sr"
          [name]="name"
          [checked]="chosen() === $index"
          [disabled]="closed()"
          (change)="chosen.set($index)"
        />
        @if (showResults()) {
          <span class="ae-poll__bar" [style.width.%]="option.percent"></span>
        }
        <span class="ae-poll__row">
          <span>{{ option.label }}</span>
          @if (showResults()) {
            <span class="ae-poll__pct ae-num"
              >{{ option.percent }}&#8239;%</span
            >
          }
        </span>
      </label>
    }
    <span class="ae-poll__total ae-num">
      {{ answers() }}
      @if (closed()) {
        <span>Sondage clos</span>
      }
    </span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-poll',
    role: 'radiogroup',
    '[attr.aria-labelledby]': 'name',
  },
})
export class AePoll {
  readonly question = input.required<string>();
  readonly options = input.required<PollOption[]>();
  readonly closed = input(false, { transform: booleanAttribute });
  readonly chosen = model<number | null>(null);

  protected readonly name = nextId('ae-poll');
  private readonly total = computed(() =>
    this.options().reduce((sum, { votes }) => sum + votes, 0),
  );
  protected readonly answers = computed(() => plural(this.total(), 'réponse'));
  protected readonly showResults = computed(
    () => this.closed() || this.chosen() !== null,
  );
  protected readonly results = computed(() =>
    this.options().map(({ label, votes }) => ({
      label,
      percent: Math.round((100 * votes) / (this.total() || 1)),
    })),
  );
}

export interface MealCourse {
  label: string;
  items: string[];
}

/**
 * Menu of a day. What is placed inside are the badges.
 */
@Component({
  selector: 'ae-meal-card',
  imports: [AeIcon],
  template: `
    <div class="ae-row-between">
      <span class="ae-meal__date">{{ date() }}</span>
      <ae-icon name="fork-knife" weight="duotone" size="lg" />
    </div>
    @for (course of courses(); track $index) {
      <div class="ae-meal__course">
        <b>{{ course.label }}</b><span>{{ course.items.join(', ') }}</span>
      </div>
    }
    <div class="ae-meal__badges"><ng-content /></div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-meal' },
})
export class AeMealCard {
  readonly date = input.required<string>();
  readonly courses = input.required<MealCourse[]>();
}

const INTERNSHIP_STEPS = [
  'Entreprise trouvée',
  'Convention déposée',
  'Convention signée',
  'Stage effectué',
];

const AGREEMENTS = {
  draft: { label: 'Convention à déposer', tone: 'neutral' },
  pending: { label: 'Convention en attente de signature', tone: 'warning' },
  signed: { label: 'Convention signée', tone: 'success' },
  refused: { label: 'Convention refusée', tone: 'danger' },
} satisfies Record<string, { label: string; tone: BadgeTone }>;

export type InternshipStatus = keyof typeof AGREEMENTS;

/**
 * Internship of a pupil, and how far its agreement is.
 */
@Component({
  selector: 'ae-internship-card',
  imports: [AeBadge],
  template: `
    <div class="ae-internship__head">
      <div>
        <div class="ae-card__title">{{ company() }}</div>
        @if (job()) {
          <div class="ae-small ae-subtle">{{ job() }}</div>
        }
      </div>
      <ae-badge [tone]="agreement().tone">{{ agreement().label }}</ae-badge>
    </div>
    <div class="ae-internship__meta ae-small ae-muted">
      @if (dates()) {
        <span>{{ dates() }}</span>
      }
      @if (tutor()) {
        <span>Tuteur : {{ tutor() }}</span>
      }
    </div>
    <div class="ae-internship__steps" role="img" [attr.aria-label]="progress()">
      @for (name of steps; track name) {
        <span
          class="ae-internship__step"
          [class.is-done]="$index < step()"
        ></span>
      }
    </div>
    <span class="ae-caption ae-subtle" aria-hidden="true">
      {{ steps[step() - 1] }}
    </span>
    <ng-content select="[aeActions]" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-internship' },
})
export class AeInternshipCard {
  readonly company = input.required<string>();
  readonly job = input<string>();
  readonly dates = input<string>();
  readonly tutor = input<string>();
  readonly status = input<InternshipStatus>('draft');
  readonly step = input<1 | 2 | 3 | 4>(1);

  protected readonly steps = INTERNSHIP_STEPS;
  protected readonly agreement = computed(() => AGREEMENTS[this.status()]);
  protected readonly progress = computed(
    () =>
      `Étape ${this.step()} sur ${INTERNSHIP_STEPS.length} : ${INTERNSHIP_STEPS[this.step() - 1]}`,
  );
}

/**
 * Setting: what it changes, then its control.
 */
@Component({
  selector: 'ae-setting-row',
  template: `
    <div>
      <div class="ae-setting__label">{{ label() }}</div>
      @if (description()) {
        <div class="ae-setting__desc">{{ description() }}</div>
      }
    </div>
    <ng-content />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-setting', '[class.ae-setting--stacked]': 'stacked()' },
})
export class AeSettingRow {
  readonly label = input.required<string>();
  readonly description = input<string>();
  readonly stacked = input(false, { transform: booleanAttribute });
}
