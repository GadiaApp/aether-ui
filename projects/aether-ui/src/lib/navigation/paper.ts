import { Directive } from '@angular/core';

/**
 * A page of paper, on the screen and once printed: each one starts on a new page. The application
 * chooses the size of the paper and its margins, with @page.
 */
@Directive({ selector: '[aePaper]', host: { class: 'ae-paper' } })
export class AePaper {}

/**
 * Names and values, in two columns, on a page of paper.
 */
@Directive({ selector: 'dl[aePaperFacts]', host: { class: 'ae-paper__facts' } })
export class AePaperFacts {}
