import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  input,
} from '@angular/core';

import { AeIcon } from '../core/icon';
import { IconName } from '../core/icon-name';
import { AeProgress } from '../core/progress';

/**
 * What is ready, and what is left to do.
 */
@Directive({
  selector: 'ae-checklist',
  host: { class: 'ae-card ae-card--flush ae-checklist', role: 'list' },
})
export class AeChecklist {}

/**
 * Part of a checklist: where it stands, in words, and where to go on. The action goes in aeActions.
 */
@Component({
  selector: 'ae-checklist-item',
  imports: [AeIcon, AeProgress],
  template: `
    <ae-icon size="lg" [name]="icon()" />
    <div class="ae-checklist__text">
      <span class="ae-ui ae-muted">{{ heading() }}</span>
      &ngsp;<span class="ae-heading ae-num">{{ state() }}</span>
      @if (detail()) {
        &ngsp;<span class="ae-ui ae-muted">{{ detail() }}</span>
      }
    </div>
    @if (progress() !== undefined) {
      <ae-progress
        class="ae-checklist__progress"
        [label]="heading()"
        [value]="progress()!"
      />
    }
    <ng-content select="[aeActions]" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-checklist__item', role: 'listitem' },
})
export class AeChecklistItem {
  readonly icon = input.required<IconName>();
  readonly heading = input.required<string>();
  /** For example "28 sur 30" */
  readonly state = input.required<string>();
  readonly detail = input<string>();
  /** From 0 to 100 */
  readonly progress = input<number>();
}

/**
 * Names that are about to be created, before anything is saved. Those that already exist say so.
 */
@Component({
  selector: 'ae-name-preview',
  template: `
    <ul class="ae-names" tabindex="0" [attr.aria-label]="label()">
      @for (name of names(); track name) {
        <li [class.is-taken]="taken().includes(name)">
          {{ name }}
          @if (taken().includes(name)) {
            &ngsp;<span class="ae-caption">existe déjà</span>
          }
        </li>
      }
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AeNamePreview {
  readonly label = input('Aperçu');
  readonly names = input.required<string[]>();
  readonly taken = input<string[]>([]);
}
