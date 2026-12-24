import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';

/**
 * Person shown by a photo, or by two initials.
 */
export interface AvatarPerson {
  name: string;
  src?: string;
}

const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(([first = '']) => first)
    .join('')
    .toLocaleUpperCase('fr');

/**
 * Photo or initials of a person. Mark it as decorative when the name is written next to it.
 */
@Component({
  selector: 'ae-avatar',
  template: `
    @if (src(); as address) {
      <img class="ae-avatar__img" [src]="address" alt="" />
    } @else {
      {{ initials() }}
    }
    @if (status(); as tone) {
      <span
        class="ae-avatar__dot"
        [style.background]="'var(--color-' + tone + ')'"
      ></span>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
    '[class.ae-avatar--square]': 'square()',
    '[attr.role]': "decorative() ? null : 'img'",
    '[attr.aria-label]': 'decorative() ? null : name()',
    '[attr.aria-hidden]': 'decorative() || null',
  },
})
export class AeAvatar {
  readonly name = input.required<string>();
  readonly src = input<string>();
  readonly size = input<AvatarSize>('md');
  readonly square = input(false, { transform: booleanAttribute });
  readonly status = input<'success' | 'warning' | 'danger'>();
  readonly decorative = input(false, { transform: booleanAttribute });

  protected readonly initials = computed(() => initialsOf(this.name()));
  protected readonly classes = computed(
    () => `ae-avatar ae-avatar--${this.size()}`,
  );
}

/**
 * First people of a group, then how many others there are.
 */
@Component({
  selector: 'ae-avatar-stack',
  imports: [AeAvatar],
  template: `
    @for (person of shown(); track $index) {
      <ae-avatar [name]="person.name" [src]="person.src" [size]="size()" />
    }
    @if (others() > 0) {
      <span
        class="ae-avatar ae-avatarstack__more"
        [class.ae-avatar--sm]="size() === 'sm'"
      >
        +{{ others() }}
      </span>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-avatarstack' },
})
export class AeAvatarStack {
  readonly people = input<AvatarPerson[]>([]);
  readonly max = input(4);
  readonly size = input<'sm' | 'md'>('sm');

  protected readonly shown = computed(() => this.people().slice(0, this.max()));
  protected readonly others = computed(
    () => this.people().length - this.shown().length,
  );
}
