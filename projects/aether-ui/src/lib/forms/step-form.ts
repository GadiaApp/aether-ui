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
import { AeBanner } from '../feedback/messages';

/**
 * Short form on the whole screen of a phone, one question at a time. The page owns the answers and
 * shows the question of the current step inside: going back, or a sending that fails, loses nothing.
 * With a single step, it is a plain form: no step is counted, and the question can be left out.
 */
@Component({
  selector: 'ae-step-form',
  imports: [AeBanner, AeButton, AeIconButton],
  template: `
    <div class="ae-stepform__head">
      <button
        aeIconButton
        icon="arrow-left"
        [label]="step() > 1 ? 'Étape précédente' : 'Revenir'"
        (click)="step() > 1 ? back.emit() : closed.emit()"
      ></button>
      <h2 class="ae-subheading">{{ heading() }}</h2>
    </div>
    <form class="ae-stepform__form" (submit)="submit($event)">
      <div class="ae-stepform__body">
        @if (error()) {
          <ae-banner tone="warning" [heading]="error()">
            Votre texte est gardé. Vérifiez le réseau, puis réessayez.
          </ae-banner>
        }
        @if (about()) {
          <p class="ae-stepform__about">{{ about() }}</p>
        }
        @if (steps() > 1 || question()) {
          <div>
            @if (steps() > 1) {
              <span class="ae-small ae-muted"
                >Étape {{ step() }} sur {{ steps() }}</span
              >
            }
            @if (question()) {
              <h3 #title class="ae-heading" tabindex="-1">{{ question() }}</h3>
            }
          </div>
        }
        <ng-content />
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
  /** For example "Justifier une absence" */
  readonly heading = input.required<string>();
  /** What the form is about, for example "Émile, jeudi 4 mars, de 10 h 05 à 11 h 55" */
  readonly about = input<string>();
  readonly question = input<string>();
  /** From 1 */
  readonly step = input(1);
  readonly steps = input(1);
  /** "Continuer", then "Envoyer au lycée". Before an answer: "Choisissez un motif" */
  readonly action = input('Continuer');
  /** Whether the current step has its answer */
  readonly ready = input(true, { transform: booleanAttribute });
  readonly sending = input(false, { transform: booleanAttribute });
  /** After a sending that failed, for example "Le justificatif n’est pas parti" */
  readonly error = input<string>();
  readonly next = output<void>();
  readonly back = output<void>();
  readonly closed = output<void>();

  private readonly title = viewChild<ElementRef<HTMLElement>>('title');
  private shownStep?: number;

  constructor() {
    effect(() => {
      const step = this.step();
      const title = untracked(this.title)?.nativeElement;
      const moved = this.shownStep !== undefined && this.shownStep !== step;
      this.shownStep = step;
      if (moved) title?.focus();
    });
  }

  protected submit(event: Event) {
    event.preventDefault();
    if (this.ready() && !this.sending()) this.next.emit();
  }
}
