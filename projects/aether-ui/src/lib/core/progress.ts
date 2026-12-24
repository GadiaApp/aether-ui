import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

const percent = (value: number) => Math.min(100, Math.max(0, value));

/**
 * Progress of a long task, from 0 to 100.
 */
@Component({
  selector: 'ae-progress',
  template: `
    <div class="ae-progress__label" aria-hidden="true">{{ label() }}</div>
    <div
      class="ae-progress"
      role="progressbar"
      aria-valuemin="0"
      aria-valuemax="100"
      [class.is-indeterminate]="indeterminate()"
      [attr.aria-label]="label()"
      [attr.aria-valuenow]="indeterminate() ? null : value()"
    >
      <div
        class="ae-progress__fill"
        [style.width.%]="indeterminate() ? null : value()"
      ></div>
    </div>
  `,
  styles: `
    :host {
      display: block;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AeProgress {
  readonly label = input.required<string>();
  readonly value = input(0, { transform: percent });
  readonly indeterminate = input(false, { transform: booleanAttribute });
}

/**
 * Progress drawn as a ring, with a short text in the middle.
 */
@Component({
  selector: 'ae-progress-ring',
  template: `
    <svg
      class="ae-ring"
      role="progressbar"
      aria-valuemin="0"
      aria-valuemax="100"
      [attr.aria-label]="label()"
      [attr.aria-valuenow]="value()"
      [attr.width]="size()"
      [attr.height]="size()"
    >
      <circle
        class="ae-ring__track"
        fill="none"
        [attr.cx]="size() / 2"
        [attr.cy]="size() / 2"
        [attr.r]="radius()"
        [attr.stroke-width]="thickness()"
      />
      <circle
        class="ae-ring__fill"
        fill="none"
        [attr.cx]="size() / 2"
        [attr.cy]="size() / 2"
        [attr.r]="radius()"
        [attr.stroke-width]="thickness()"
        [attr.stroke-dasharray]="length()"
        [attr.stroke-dashoffset]="length() * (1 - value() / 100)"
      />
    </svg>
    <span class="ae-ring__text"><ng-content /></span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-ringbox' },
})
export class AeProgressRing {
  readonly label = input.required<string>();
  readonly value = input(0, { transform: percent });
  readonly size = input(48);
  readonly thickness = input(5);

  protected readonly radius = computed(
    () => (this.size() - this.thickness()) / 2,
  );
  protected readonly length = computed(() => 2 * Math.PI * this.radius());
}
