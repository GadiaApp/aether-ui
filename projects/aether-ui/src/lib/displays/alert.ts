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
import { IconOption } from '../forms/icon-picker';
import { provideValueAccessor, ValueControl } from '../forms/value-control';
import { nextId } from '../shared/ids';

/** "green" only says that an alert is over */
export type AlertColor = 'red' | 'blue' | 'black' | 'purple' | 'green';

/** A longer order cannot be read from ten metres any more */
export const ALERT_READABLE_LENGTH = 45;

/** Icons that a school can choose for an alert */
export const ALERT_ICONS: IconOption[] = [
  { icon: 'person-simple-run', label: 'Personne qui court' },
  { icon: 'door-open', label: 'Porte ouverte' },
  { icon: 'house', label: 'Maison' },
  { icon: 'shield-check', label: 'Bouclier' },
  { icon: 'lock', label: 'Cadenas' },
  { icon: 'warning', label: 'Triangle' },
  { icon: 'fire', label: 'Feu' },
  { icon: 'cloud-warning', label: 'Nuage dangereux' },
  { icon: 'hand-palm', label: 'Main levée' },
  { icon: 'megaphone', label: 'Mégaphone' },
];

/** From how many letters the order is written smaller */
const SIZES = [
  { upTo: 24, size: 'xl' },
  { upTo: 38, size: 'lg' },
  { upTo: 48, size: 'md' },
];

/**
 * Security alert, alone on the screen and read from ten metres. Nothing moves or blinks. A screen can
 * be off: it completes the siren and does not replace it. Never say where the danger is. An intrusion
 * is only for the places where the public does not go: it would also inform the intruder.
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
          <h1>{{ heading() }}</h1>
        </div>
        <strong class="ae-screendrill__bottom">EXERCICE</strong>
      </div>
    } @else {
      <div class="ae-screenalert__inner" role="alert">
        <ae-icon weight="fill" [name]="icon()" />
        <div class="ae-screenalert__text">
          <h1>{{ heading() }}</h1>
          @if (text()) {
            <p>{{ text() }}</p>
          }
        </div>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': "'ae-screen ae-screenalert ae-screenalert--' + color()",
    '[class.ae-screen--portrait]': "orientation() === 'portrait'",
    '[attr.data-size]': 'size()',
    'data-theme': 'light',
  },
})
export class AeAlertScreen {
  /** What to do, for example "Évacuez par la sortie la plus proche" */
  readonly heading = input.required<string>();
  /** Second line, without any detail about the danger */
  readonly text = input<string>();
  readonly icon = input<IconName>('warning');
  readonly color = input<AlertColor>('red');
  /** Says twice, in very large, that it is not a real alert. The icon and the colour are not used */
  readonly drill = input(false, { transform: booleanAttribute });
  readonly orientation = input<'landscape' | 'portrait'>('landscape');

  protected readonly size = computed(
    () => SIZES.find(({ upTo }) => this.heading().length <= upTo)?.size ?? 'sm',
  );
}

const COLORS: { value: AlertColor; label: string }[] = [
  { value: 'red', label: 'Rouge' },
  { value: 'blue', label: 'Bleu' },
  { value: 'black', label: 'Noir' },
  { value: 'purple', label: 'Violet' },
];

/**
 * Colour of an alert. Green is not offered: it only says that an alert is over.
 */
@Component({
  selector: 'ae-alert-color-picker',
  template: `
    <span class="ae-label" aria-hidden="true">{{ label() }}</span>
    <div class="ae-alertcolors__list">
      @for (color of colors; track color.value) {
        <label
          class="ae-alertcolors__one"
          [class.is-selected]="color.value === value()"
          [class.is-disabled]="isDisabled()"
        >
          <input
            #control
            type="radio"
            class="ae-sr"
            [name]="group"
            [checked]="color.value === value()"
            [disabled]="isDisabled()"
            (change)="change(color.value)"
          />
          <span
            data-theme="light"
            [class]="'ae-alertcolors__sample ae-screenalert--' + color.value"
          ></span>
          {{ color.label }}
        </label>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(() => AeAlertColorPicker)],
  host: {
    class: 'ae-alertcolors',
    role: 'radiogroup',
    '[attr.aria-label]': 'label()',
  },
})
export class AeAlertColorPicker extends ValueControl<AlertColor> {
  readonly value = model<AlertColor>('red');
  readonly label = input('Couleur');

  protected readonly colors = COLORS;
  protected readonly group = nextId('ae-alertcolors');

  constructor() {
    super();
    this.mirror((control, index) => {
      control.checked = COLORS[index].value === this.value();
    });
  }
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
