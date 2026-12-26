import {
  ChangeDetectionStrategy,
  booleanAttribute,
  Component,
  computed,
  input,
} from '@angular/core';

import { AeIcon } from '../core/icon';
import { IconName } from '../core/icon-name';

export type AlertKind = 'evacuate' | 'shelter' | 'intrusion' | 'over';

const SHORT_HEADING = 40;

const ALERTS: Record<
  AlertKind,
  { icon: IconName; heading: string; text?: string }
> = {
  evacuate: {
    icon: 'person-simple-run',
    heading: 'Évacuez par la sortie la plus proche',
  },
  shelter: {
    icon: 'house',
    heading: 'Mettez-vous à l’abri',
    text: 'Rentrez, puis fermez portes et fenêtres.',
  },
  intrusion: {
    icon: 'warning',
    heading: 'Alerte intrusion',
    text: 'Appliquez la consigne de sûreté.',
  },
  over: {
    icon: 'check-circle',
    heading: 'Fin de l’alerte',
    text: 'Suivez les adultes.',
  },
};

/**
 * Security alert, alone on the screen and read from ten metres. It never blinks, and never says
 * where the danger is. A screen can be off: it completes the siren and does not replace it. Only show
 * "intrusion" where the public does not go: it would also inform the intruder.
 */
@Component({
  selector: 'ae-alert-screen',
  imports: [AeIcon],
  template: `
    @if (drill()) {
      <div class="ae-screendrill" role="alert">
        <strong class="ae-screendrill__top">EXERCICE</strong>
        <div class="ae-screendrill__body">
          <strong>Ceci n’est pas une vraie alerte.</strong>
          <h1 [class.is-long]="long()">{{ title() }}</h1>
        </div>
        <strong class="ae-screendrill__bottom">EXERCICE</strong>
      </div>
    } @else {
      <div class="ae-screenalert__inner" role="alert">
        <ae-icon weight="fill" [name]="alert().icon" />
        <div class="ae-screenalert__text">
          <h1 [class.is-long]="long()">{{ title() }}</h1>
          @if (line()) {
            <p>{{ line() }}</p>
          }
        </div>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': "'ae-screen ae-screenalert ae-screenalert--' + kind()",
    '[class.ae-screen--portrait]': "orientation() === 'portrait'",
    'data-theme': 'light',
  },
})
export class AeAlertScreen {
  readonly kind = input.required<AlertKind>();
  /** Says twice, in very large, that it is not a real alert. A school cannot change these words */
  readonly drill = input(false, { transform: booleanAttribute });
  /** Order of the school, instead of the usual one. Short: it is read while leaving */
  readonly heading = input<string>();
  /** Second line of the school, instead of the usual one. Empty, there is none */
  readonly text = input<string>();
  readonly orientation = input<'landscape' | 'portrait'>('landscape');

  protected readonly alert = computed(() => ALERTS[this.kind()]);
  protected readonly title = computed(
    () => this.heading()?.trim() || this.alert().heading,
  );
  protected readonly line = computed(() => this.text() ?? this.alert().text);
  protected readonly long = computed(() => this.title().length > SHORT_HEADING);
}

/**
 * Alert that can be sent: what it looks like and how many screens will show it. The preview is an
 * ae-display-preview, and the action goes in aeActions.
 */
@Component({
  selector: 'ae-alert-card',
  template: `
    <ng-content select="ae-display-preview" />
    <div class="ae-alertcard__text">
      <h2 class="ae-heading">{{ heading() }}</h2>
      <p class="ae-ui"><strong>{{ reach() }}</strong> {{ detail() }}</p>
      <ng-content select="[aeActions]" />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-card ae-alertcard' },
})
export class AeAlertCard {
  readonly heading = input.required<string>();
  /** For example "11 écrans." */
  readonly reach = input.required<string>();
  readonly detail = input.required<string>();
}

export interface UnreachedDevice {
  name: string;
  /** For example "Hors ligne depuis 8 h 10" */
  detail: string;
}

/**
 * Which screens show an alert and, above all, the places to warn in another way.
 */
@Component({
  selector: 'ae-delivery-report',
  imports: [AeIcon],
  template: `
    <strong class="ae-delivery__heading" role="status">{{ heading() }}</strong>
    <p class="ae-body"><ng-content /></p>
    @if (unreached().length) {
      <ul>
        @for (device of unreached(); track $index) {
          <li>
            <ae-icon weight="fill" name="cloud-slash" />
            <span class="ae-delivery__device">
              <strong class="ae-ui">{{ device.name }}</strong>
              &ngsp;<span class="ae-small ae-muted">{{ device.detail }}</span>
            </span>
          </li>
        }
      </ul>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-card ae-delivery' },
})
export class AeDeliveryReport {
  /** For example "9 écrans sur 11 ont reçu l’alerte" */
  readonly heading = input.required<string>();
  readonly unreached = input<UnreachedDevice[]>([]);
}
