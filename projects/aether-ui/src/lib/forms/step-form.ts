import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  input,
  output,
  untracked,
  viewChild,
} from '@angular/core';

import { AeButton, AeIconButton } from '../core/button';
import { AeIcon } from '../core/icon';

/**
 * Short form on the whole screen of a phone, one question at a time. The page owns the answers and
 * shows the question of the current step inside: going back, or a sending that fails, loses nothing.
 */
@Component({
  selector: 'ae-step-form',
  imports: [AeButton, AeIcon, AeIconButton],
  template: `
    <div class="ae-stepform__head">
      <button
        aeIconButton
        [icon]="step() > 1 ? 'arrow-left' : 'x'"
        [label]="step() > 1 ? 'Étape précédente' : 'Fermer'"
        (click)="step() > 1 ? back.emit() : closed.emit()"
      ></button>
      <div class="ae-stepform__about">
        <span class="ae-ui ae-strong">{{ about() }}</span>
        <span class="ae-small ae-muted">
          Étape {{ step() }} sur {{ steps() }}
        </span>
      </div>
    </div>
    <form class="ae-stepform__form" (submit)="submit($event)">
      <div class="ae-stepform__body">
        <h1 #title class="ae-heading" tabindex="-1">{{ heading() }}</h1>
        <ng-content />
        @if (error()) {
          <p class="ae-stepform__error" role="alert">
            <ae-icon size="sm" weight="fill" name="warning-octagon" />{{
              error()
            }}
          </p>
        }
      </div>
      <div class="ae-stepform__foot">
        <button
          aeButton
          block
          type="submit"
          variant="primary"
          size="lg"
          [disabled]="!ready()"
          [loading]="sending()"
        >
          {{ action() }}
        </button>
      </div>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-stepform' },
})
export class AeStepForm {
  /** What the form is about, for example "Absence du 9 mars, Zoé" */
  readonly about = input.required<string>();
  /** Question of the current step */
  readonly heading = input.required<string>();
  /** From 1 */
  readonly step = input.required<number>();
  readonly steps = input.required<number>();
  /** Verb of the button: "Continuer", then "Envoyer" */
  readonly action = input('Continuer');
  /** Whether the current step has its answer */
  readonly ready = input(true, { transform: booleanAttribute });
  readonly sending = input(false, { transform: booleanAttribute });
  /** Why the sending failed, for example "Pas de réseau. Votre texte est gardé." */
  readonly error = input<string>();
  readonly next = output<void>();
  readonly back = output<void>();
  readonly closed = output<void>();

  private readonly title = viewChild.required<ElementRef<HTMLElement>>('title');
  private shownStep?: number;

  constructor() {
    effect(() => {
      const step = this.step();
      const title = untracked(this.title).nativeElement;
      const moved = this.shownStep !== undefined && this.shownStep !== step;
      this.shownStep = step;
      if (moved) title.focus();
    });
  }

  protected submit(event: Event) {
    event.preventDefault();
    if (this.ready() && !this.sending()) this.next.emit();
  }
}
