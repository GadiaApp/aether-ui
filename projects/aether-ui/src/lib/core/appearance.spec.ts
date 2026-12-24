import { TestBed } from '@angular/core/testing';

import { AeAppearance } from './appearance';

describe('AeAppearance', () => {
  const root = document.documentElement;
  const start = () => TestBed.inject(AeAppearance);

  beforeEach(() => localStorage.clear());
  afterEach(() => {
    localStorage.clear();
    delete root.dataset['theme'];
    delete root.dataset['density'];
  });

  it('follows the device until something is chosen', () => {
    expect(start().theme()).toBe('system');
    TestBed.tick();
    expect(root.dataset['theme']).toBeUndefined();
  });

  it('applies a choice, and remembers it', () => {
    start().theme.set('dark');
    start().density.set('compact');
    TestBed.tick();
    expect(root.dataset['theme']).toBe('dark');
    expect(root.dataset['density']).toBe('compact');
    TestBed.resetTestingModule();
    expect(start().theme()).toBe('dark');
    expect(start().density()).toBe('compact');
  });

  it('ignores a remembered value it does not know', () => {
    localStorage.setItem('ae-theme', 'pink');
    expect(start().theme()).toBe('system');
  });

  it('still works when the browser refuses to remember', () => {
    spyOn(Storage.prototype, 'getItem').and.throwError('refused');
    spyOn(Storage.prototype, 'setItem').and.throwError('refused');
    start().theme.set('light');
    TestBed.tick();
    expect(root.dataset['theme']).toBe('light');
  });
});
