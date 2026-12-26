import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AeLink } from './button';

@Component({
  imports: [AeLink],
  template: `
    <form>
      <a aeLink href="#">Lien</a>
      <button aeLink>Action</button>
      <button aeLink type="submit">Envoyer</button>
    </form>
  `,
})
class Host {}

describe('a link inside a text', () => {
  it('can be a button, which does not send the form around it', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const parts = fixture.nativeElement.querySelectorAll('.ae-link');
    const types = Array.from<Element, string | null>(parts, (part) =>
      part.getAttribute('type'),
    );
    expect(types).toEqual([null, 'button', 'submit']);
  });
});
