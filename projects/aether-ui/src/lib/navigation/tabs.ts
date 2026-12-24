import {
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  ElementRef,
  inject,
  input,
  model,
} from '@angular/core';

import { AeIcon } from '../core/icon';
import { IconName } from '../core/icon-name';
import { nextId } from '../shared/ids';

export interface Tab {
  value: string;
  label: string;
  icon?: IconName;
  count?: number;
  disabled?: boolean;
}

/**
 * Parts of one page. The arrows go from one to the other.
 */
@Component({
  selector: 'ae-tabs',
  imports: [AeIcon],
  template: `
    @for (tab of tabs(); track tab.value) {
      <button
        type="button"
        role="tab"
        class="ae-tab"
        [id]="id + '-tab-' + tab.value"
        [class.is-active]="tab.value === value()"
        [class.is-disabled]="tab.disabled"
        [disabled]="tab.disabled"
        [tabindex]="tab.value === reachable() ? 0 : -1"
        [attr.aria-selected]="tab.value === value()"
        [attr.aria-controls]="id + '-panel-' + tab.value"
        (click)="value.set(tab.value)"
        (keydown)="move($event)"
      >
        @if (tab.icon; as icon) {
          <ae-icon
            size="sm"
            [name]="icon"
            [weight]="tab.value === value() ? 'fill' : 'regular'"
          />
        }
        {{ tab.label }}
        @if (tab.count !== undefined) {
          <span class="ae-badge">{{ tab.count }}</span>
        }
      </button>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ae-tabs',
    role: 'tablist',
    '[class.ae-tabs--pills]': "variant() === 'pills'",
    '[attr.aria-label]': 'label()',
  },
})
export class AeTabs {
  readonly tabs = input.required<Tab[]>();
  readonly label = input.required<string>();
  readonly variant = input<'underline' | 'pills'>('underline');
  readonly value = model<string>();

  readonly id = nextId('ae-tabs');
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;
  private readonly usable = computed(() =>
    this.tabs().filter(({ disabled }) => !disabled),
  );
  protected readonly reachable = computed(() => {
    const isChosen = ({ value }: Tab) => value === this.value();
    return (this.usable().find(isChosen) ?? this.usable()[0])?.value;
  });

  protected move(event: KeyboardEvent) {
    const usable = this.usable();
    const current = usable.findIndex(({ value }) => value === this.reachable());
    const targets: Record<string, number> = {
      ArrowRight: (current + 1) % usable.length,
      ArrowLeft: (current - 1 + usable.length) % usable.length,
      Home: 0,
      End: usable.length - 1,
    };
    const target = usable[targets[event.key]];
    if (!target) return;
    event.preventDefault();
    this.value.set(target.value);
    const id = `${this.id}-tab-${target.value}`;
    this.element.querySelector<HTMLElement>(`#${CSS.escape(id)}`)?.focus();
  }
}

/**
 * What a tab shows: <div [aeTabPanel]="tabs" value="notes">.
 */
@Directive({
  selector: '[aeTabPanel]',
  host: {
    role: 'tabpanel',
    tabindex: '0',
    '[id]': "aeTabPanel().id + '-panel-' + value()",
    '[attr.aria-labelledby]': "aeTabPanel().id + '-tab-' + value()",
    '[hidden]': 'aeTabPanel().value() !== value()',
  },
})
export class AeTabPanel {
  readonly aeTabPanel = input.required<AeTabs>();
  readonly value = input.required<string>();
}
