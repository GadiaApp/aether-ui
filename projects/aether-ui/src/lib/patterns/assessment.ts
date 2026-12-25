import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';

import { AeIcon } from '../core/icon';
import { IconName } from '../core/icon-name';
import { provideValueAccessor, ValueControl } from '../forms/value-control';
import { formatNumber } from '../shared/french';
import { nextId } from '../shared/ids';
import { digitOf } from '../shared/keyboard';
import { subjectClass } from './subject';

export type GradeBand = 'excellent' | 'good' | 'fair' | 'weak';
export type GradeStatus = 'missing' | 'ungraded';

function bandOf(value: number, scale: number): GradeBand {
  const outOfTwenty = (value / scale) * 20;
  if (outOfTwenty >= 16) return 'excellent';
  if (outOfTwenty >= 12) return 'good';
  return outOfTwenty >= 8 ? 'fair' : 'weak';
}

/**
 * Grade with its scale, or why there is none.
 */
@Component({
  selector: 'ae-grade',
  template: `
    @if (outcome() === 'missing') {
      Abs.
    } @else if (outcome() === 'ungraded') {
      Non noté
    } @else {
      {{ text() }}
      @if (showScale()) {
        <span class="ae-grade__scale">/{{ scale() }}</span>
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
    '[class.ae-grade--big]': "size() === 'big'",
  },
})
export class AeGrade {
  readonly value = input<number | null>();
  readonly scale = input(20);
  readonly band = input<GradeBand>();
  readonly status = input<GradeStatus>();
  readonly size = input<'md' | 'big'>('md');
  readonly showScale = input(true);

  protected readonly text = computed(() => formatNumber(this.value() ?? 0));
  protected readonly outcome = computed(() => {
    const value = this.value();
    if (this.status()) return this.status();
    if (value === null || value === undefined) return 'ungraded';
    return this.band() ?? bandOf(value, this.scale());
  });
  protected readonly classes = computed(
    () => `ae-grade ae-grade--${this.outcome()}`,
  );
}

export type MasteryLevel = 1 | 2 | 3 | 4;

/**
 * The four official levels of the common base.
 */
export const MASTERY_LABELS: Record<MasteryLevel, string> = {
  1: 'Maîtrise insuffisante',
  2: 'Maîtrise fragile',
  3: 'Maîtrise satisfaisante',
  4: 'Très bonne maîtrise',
};
const NOT_POSITIONED = 'Non positionné';
const LEVELS: MasteryLevel[] = [1, 2, 3, 4];

/**
 * Level reached in a skill. Square, to never be read as a grade.
 */
@Component({
  selector: 'ae-mastery-pip',
  template: "{{ size() === 'tiny' ? '' : (level() ?? '–') }}",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'img',
    '[class]': 'classes()',
    '[attr.aria-label]': 'label()',
    '[attr.title]': 'label()',
  },
})
export class AeMasteryPip {
  readonly level = input<MasteryLevel | null>(null);
  readonly size = input<'md' | 'compact' | 'tiny'>('md');

  protected readonly label = computed(() => {
    const level = this.level();
    return level ? MASTERY_LABELS[level] : NOT_POSITIONED;
  });
  protected readonly classes = computed(
    () =>
      `ae-mastery ae-mastery--${this.level() ?? 'none'} ae-mastery--${this.size()}`,
  );
}

/**
 * Levels of several skills, side by side.
 */
@Component({
  selector: 'ae-mastery-set',
  imports: [AeMasteryPip],
  template: `
    @for (level of levels(); track $index) {
      <ae-mastery-pip [level]="level" [size]="size()" />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-masteryset' },
})
export class AeMasterySet {
  readonly levels = input.required<(MasteryLevel | null)[]>();
  readonly size = input<'md' | 'compact' | 'tiny'>('compact');
}

/**
 * Positions a pupil on a skill: keys 1 to 4, and 0 to clear.
 */
@Component({
  selector: 'ae-mastery-picker',
  template: `
    @for (level of levels; track level) {
      <label
        class="ae-masterypick__opt"
        [class.is-selected]="value() === level"
        [attr.data-level]="level"
        [attr.title]="labels[level]"
      >
        <input
          #control
          type="radio"
          class="ae-sr"
          [name]="name"
          [checked]="value() === level"
          [disabled]="isDisabled()"
          [attr.aria-label]="labels[level]"
          (change)="change(level)"
        />
        {{ level }}
      </label>
    }
    <label
      class="ae-masterypick__opt ae-masterypick__opt--none"
      title="Non positionné"
      [class.is-selected]="value() === null"
    >
      <input
        #control
        type="radio"
        class="ae-sr"
        aria-label="Non positionné"
        [name]="name"
        [checked]="value() === null"
        [disabled]="isDisabled()"
        (change)="change(null)"
      />
      –
      @if (showKeys()) {
        <span class="ae-masterypick__key" aria-hidden="true">0</span>
      }
    </label>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(() => AeMasteryPicker)],
  host: {
    class: 'ae-masterypick',
    role: 'radiogroup',
    '[attr.aria-label]': 'label()',
    '(keydown)': 'type($event)',
  },
})
export class AeMasteryPicker extends ValueControl<MasteryLevel | null> {
  readonly value = model<MasteryLevel | null>(null);
  readonly label = input('Positionnement');
  readonly showKeys = input(true);

  protected readonly name = nextId('ae-mastery');
  protected readonly levels = LEVELS;
  protected readonly labels = MASTERY_LABELS;

  constructor() {
    super();
    this.mirror((control, index) => {
      control.checked = (LEVELS[index] ?? null) === this.value();
    });
  }

  protected type(event: KeyboardEvent) {
    if (this.isDisabled() || event.ctrlKey || event.metaKey || event.altKey)
      return;
    const digit = digitOf(event);
    const clears = digit === 0 || event.key === 'Backspace';
    const level = LEVELS.find((candidate) => candidate === digit);
    if (!clears && !level) return;
    event.preventDefault();
    this.change(level ?? null);
  }
}

/**
 * Level in digital skills, from 1 to 5.
 */
@Component({
  selector: 'ae-crcn-meter',
  template: `
    <span
      class="ae-crcn"
      role="img"
      [attr.data-level]="level() || null"
      [attr.aria-label]="label()"
    >
      @for (step of steps; track step) {
        <span class="ae-crcn__seg"></span>
      }
    </span>
    @if (showText()) {
      <span class="ae-caption ae-subtle ae-num" aria-hidden="true">
        {{ level() ? level() + '/5' : '–' }}
      </span>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-row' },
})
export class AeCrcnMeter {
  readonly level = input<0 | 1 | 2 | 3 | 4 | 5>(0);
  readonly showText = input(true);

  protected readonly steps = [1, 2, 3, 4, 5];
  protected readonly label = computed(() =>
    this.level()
      ? `Compétences numériques, niveau ${this.level()} sur 5`
      : 'Compétences numériques, non positionné',
  );
}

/**
 * The eight parts of the common base, in the official order and words.
 */
export const COMMON_BASE = [
  {
    domain: 'Domaine 1',
    label:
      'Comprendre, s’exprimer en utilisant la langue française à l’oral et à l’écrit',
  },
  {
    domain: 'Domaine 1',
    label:
      'Comprendre, s’exprimer en utilisant une langue étrangère et, le cas échéant, une langue régionale',
  },
  {
    domain: 'Domaine 1',
    label:
      'Comprendre, s’exprimer en utilisant les langages mathématiques, scientifiques et informatiques',
  },
  {
    domain: 'Domaine 1',
    label:
      'Comprendre, s’exprimer en utilisant les langages des arts et du corps',
  },
  { domain: 'Domaine 2', label: 'Les méthodes et outils pour apprendre' },
  {
    domain: 'Domaine 3',
    label: 'La formation de la personne et du citoyen',
  },
  {
    domain: 'Domaine 4',
    label: 'Les systèmes naturels et les systèmes techniques',
  },
  {
    domain: 'Domaine 5',
    label: 'Les représentations du monde et l’activité humaine',
  },
];

/**
 * Review at the end of a cycle, on the eight parts of the common base.
 */
@Component({
  selector: 'ae-cycle-review',
  imports: [AeMasteryPicker, AeMasteryPip],
  template: `
    @for (part of parts; track part.label; let index = $index) {
      <div class="ae-socle__row">
        <div>
          <div class="ae-socle__domain">{{ part.domain }}</div>
          <div class="ae-socle__label">{{ part.label }}</div>
        </div>
        @if (editable()) {
          <ae-mastery-picker
            [label]="part.label"
            [showKeys]="false"
            [value]="levels()[index] ?? null"
            (valueChange)="set(index, $event)"
          />
        } @else {
          <ae-mastery-pip [level]="levels()[index] ?? null" />
        }
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-socle' },
})
export class AeCycleReview {
  readonly levels = model<(MasteryLevel | null)[]>([]);
  readonly editable = input(false, { transform: booleanAttribute });

  protected readonly parts = COMMON_BASE;

  protected set(changed: number, level: MasteryLevel | null) {
    this.levels.set(
      COMMON_BASE.map((_, index) =>
        index === changed ? level : (this.levels()[index] ?? null),
      ),
    );
  }
}

export interface AssessedSkill {
  label: string;
  level: MasteryLevel | null;
}

/**
 * One assessment: a grade, skills, or both.
 */
@Component({
  selector: 'ae-assessment-row',
  imports: [AeGrade, AeMasteryPip],
  template: `
    <span class="ae-assess__spine"></span>
    <div class="ae-assess__main">
      <span class="ae-assess__title">{{ heading() }}</span>
      <div class="ae-assess__meta">
        @if (date()) {
          <span>{{ date() }}</span>
        }
        @if (coefficient() !== undefined) {
          <span>Coefficient <b>{{ write(coefficient()!) }}</b></span>
        }
        @if (classAverage() !== undefined) {
          <span>Moyenne de classe <b>{{ write(classAverage()!) }}</b></span>
        }
        @if (delta() !== undefined) {
          <span
            class="ae-assess__delta"
            [class.ae-assess__delta--up]="delta()! > 0"
            [class.ae-assess__delta--down]="delta()! < 0"
          >
            {{ signed() }} par rapport à la classe
          </span>
        }
      </div>
      @if (skills().length > 0) {
        <div class="ae-assess__skills">
          @for (skill of skills(); track $index) {
            <div class="ae-assess__skill">
              <ae-mastery-pip size="compact" [level]="skill.level" />
              <span>{{ skill.label }}</span>
            </div>
          }
        </div>
      }
      @if (comment()) {
        <p class="ae-assess__comment">{{ comment() }}</p>
      }
    </div>
    @if (grade() !== undefined || status()) {
      <div class="ae-assess__value">
        <ae-grade [value]="grade()" [scale]="scale()" [status]="status()" />
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
    '[class.ae-assess--dual]': 'dual()',
  },
})
export class AeAssessmentRow {
  readonly heading = input.required<string>();
  readonly subjectCode = input('');
  /** Number of the colour, from 1 to 14, when the school has chosen one */
  readonly color = input<number>();
  readonly date = input<string>();
  readonly coefficient = input<number>();
  readonly grade = input<number | null>();
  readonly scale = input(20);
  readonly status = input<GradeStatus>();
  readonly classAverage = input<number>();
  /** Gap with the average of the class, in points */
  readonly delta = input<number>();
  readonly comment = input<string>();
  readonly skills = input<AssessedSkill[]>([]);

  protected readonly write = formatNumber;
  protected readonly signed = computed(() => {
    const delta = this.delta() ?? 0;
    const sign = delta > 0 ? '+' : '−';
    return delta === 0 ? '0' : sign + formatNumber(Math.abs(delta));
  });
  protected readonly dual = computed(
    () => typeof this.grade() === 'number' && this.skills().length > 0,
  );
  protected readonly classes = computed(
    () => `ae-assess ${subjectClass(this.subjectCode(), this.color())}`,
  );
}

const TRENDS: Record<
  'up' | 'down' | 'flat',
  { label: string; icon: IconName }
> = {
  up: { label: 'En progression', icon: 'trend-up' },
  down: { label: 'En baisse', icon: 'trend-down' },
  flat: { label: 'Stable', icon: 'minus' },
};

/**
 * Where a pupil stands in a subject.
 */
@Component({
  selector: 'ae-subject-summary',
  imports: [AeGrade, AeIcon],
  template: `
    <div class="ae-subjectcard__head">
      <div>
        <div class="ae-subjectcard__name">{{ subject() }}</div>
        @if (teacher()) {
          <div class="ae-subjectcard__teacher">{{ teacher() }}</div>
        }
      </div>
      @if (average() !== undefined) {
        <ae-grade size="big" [value]="average()" [scale]="scale()" />
      }
      <ng-content select="[aeActions]" />
    </div>
    @if (parts().length > 0) {
      <div class="ae-distribution" aria-hidden="true">
        @for (part of parts(); track part.level) {
          @if (part.count > 0) {
            <span
              class="ae-distribution__part"
              [style.flex-grow]="part.count"
              [style.background]="part.color"
            ></span>
          }
        }
      </div>
      <div class="ae-distribution__legend">
        @for (part of parts(); track part.level) {
          <span>
            <span
              class="ae-distribution__mark"
              [style.background]="part.color"
            ></span>
            Niveau {{ part.level }} <b class="ae-num">{{ part.count }}</b>
          </span>
        }
      </div>
    }
    @if (trend() || rank() !== undefined) {
      <div class="ae-subjectcard__foot">
        @if (trendText(); as shown) {
          <span class="ae-row ae-small ae-subjectcard__trend--{{ trend() }}">
            <ae-icon size="sm" [name]="shown.icon" />{{ shown.label }}
          </span>
        }
        @if (rank() !== undefined) {
          <span class="ae-subjectcard__rank"
            >{{ rank() }}<sup>{{ rank() === 1 ? 'er' : 'e' }}</sup>
            @if (cohort()) {
              sur {{ cohort() }}
            }
          </span>
        }
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'classes()' },
})
export class AeSubjectSummary {
  readonly subject = input.required<string>();
  readonly code = input<string>();
  /** Number of the colour, from 1 to 14, when the school has chosen one */
  readonly color = input<number>();
  readonly teacher = input<string>();
  readonly average = input<number | null>();
  readonly scale = input(20);
  readonly trend = input<'up' | 'down' | 'flat'>();
  readonly rank = input<number>();
  readonly cohort = input<number>();
  /** How many skills at each level, from 1 to 4 */
  readonly distribution = input<[number, number, number, number]>();

  protected readonly trendText = computed(() => {
    const trend = this.trend();
    return trend && TRENDS[trend];
  });
  protected readonly parts = computed(() =>
    (this.distribution() ?? []).map((count, index) => ({
      count,
      level: index + 1,
      color: `var(--color-mastery-${index + 1})`,
    })),
  );
  protected readonly classes = computed(
    () =>
      `ae-subjectcard ${subjectClass(this.code() ?? this.subject(), this.color())}`,
  );
}
