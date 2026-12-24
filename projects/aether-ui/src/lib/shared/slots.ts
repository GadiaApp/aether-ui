import { Directive } from '@angular/core';

/**
 * Marks the buttons of a card, a banner, an empty state or a page header.
 */
@Directive({ selector: '[aeActions]' })
export class AeActions {}

/**
 * Marks what goes at the bottom of a card or a window.
 */
@Directive({ selector: '[aeFooter]' })
export class AeFooter {}
