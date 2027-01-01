import { Directive } from '@angular/core';

/**
 * A key of the keyboard, drawn.
 */
@Directive({ selector: 'kbd[aeKbd]', host: { class: 'ae-kbd' } })
export class AeKbd {}
