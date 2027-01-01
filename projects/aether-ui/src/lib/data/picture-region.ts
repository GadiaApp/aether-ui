import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
} from '@angular/core';

import { AeIcon } from '../core/icon';

/**
 * A place on a picture, in parts of its width and of its height, from 0 to 1.
 */
export interface PictureArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A place to look at, with the word that says why */
export interface PictureMark extends PictureArea {
  label: string;
}

const WHOLE: PictureArea = { x: 0, y: 0, width: 1, height: 1 };

const percent = (part: number) => `${100 * part}%`;

/**
 * A part of a picture, as large as its container: a small part is magnified. The marks are only
 * drawn: "alt" says what matters, doubts included. The picture stays on white in the dark theme.
 */
@Component({
  selector: 'ae-picture-region',
  imports: [AeIcon],
  template: `
    @if (size() === 'failed') {
      <p class="ae-region__missing ae-ui">
        <ae-icon name="warning-circle" weight="fill" />{{ missing() }}
      </p>
    } @else {
      <div class="ae-region__frame" [style.aspect-ratio]="ratio()">
        <div class="ae-region__view">
          <img
            #picture
            [src]="src()"
            [alt]="alt()"
            [style.width]="place().width"
            [style.left]="place().left"
            [style.top]="place().top"
            (load)="
              size.set({
                width: picture.naturalWidth,
                height: picture.naturalHeight,
              })
            "
            (error)="size.set('failed')"
          />
        </div>
        @if (size()) {
          @for (mark of drawn(); track $index) {
            <span
              class="ae-region__mark"
              aria-hidden="true"
              [class.is-low]="mark.isLow"
              [class.is-last]="mark.isLast"
              [style.left]="mark.left"
              [style.top]="mark.top"
              [style.width]="mark.width"
              [style.height]="mark.height"
              ><strong>{{ mark.label }}</strong></span
            >
          }
        }
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ae-region' },
})
export class AePictureRegion {
  readonly src = input.required<string>();
  readonly alt = input.required<string>();
  readonly region = input<PictureArea>(WHOLE);
  readonly marks = input<PictureMark[]>([]);
  readonly missing = input('L’image ne s’affiche pas.');

  /** Nothing is known of another picture until it is loaded */
  protected readonly size = linkedSignal<
    string,
    { width: number; height: number } | 'failed' | null
  >({ source: this.src, computation: () => null });
  protected readonly ratio = computed(() => {
    const size = this.size();
    const { width, height } = this.region();
    return size && size !== 'failed'
      ? (size.width * width) / (size.height * height)
      : null;
  });
  protected readonly place = computed(() => {
    const { x, y, width, height } = this.region();
    return {
      width: percent(1 / width),
      left: percent(-x / width),
      top: percent(-y / height),
    };
  });
  /** The word stays near the picture: above a low mark, and to the left of one at the end */
  protected readonly drawn = computed(() => {
    const { x, y, width, height } = this.region();
    return this.marks().map((mark) => ({
      label: mark.label,
      isLow: mark.y + mark.height > y + 0.8 * height,
      isLast: mark.x > x + 0.6 * width,
      left: percent((mark.x - x) / width),
      top: percent((mark.y - y) / height),
      width: percent(mark.width / width),
      height: percent(mark.height / height),
    }));
  });
}
