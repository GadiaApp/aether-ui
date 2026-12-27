import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AeCopyField } from '.';

const LINK = 'https://gadia.test/api/calendars/secret.ics';

describe('AeCopyField', () => {
  let fixture: ComponentFixture<AeCopyField>;
  let write: jasmine.Spy;
  const find = <Found extends HTMLElement>(selector: string) =>
    (fixture.nativeElement as HTMLElement).querySelector<Found>(selector)!;
  const press = async () => {
    find('button').click();
    await fixture.whenStable();
  };
  const said = () => find('[aria-live]').textContent!.trim();

  beforeEach(async () => {
    write = spyOn(navigator.clipboard, 'writeText').and.resolveTo();
    fixture = TestBed.createComponent(AeCopyField);
    fixture.componentRef.setInput('label', 'Adresse');
    fixture.componentRef.setInput('value', LINK);
    fixture.componentRef.setInput('help', 'Gardez-la pour vous');
    document.body.append(fixture.nativeElement);
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  afterEach(() => fixture.destroy());

  it('shows a value that nobody can change', () => {
    const field = find<HTMLInputElement>('input');
    expect(field.value).toBe(LINK);
    expect(field.readOnly).toBeTrue();
    expect(find<HTMLLabelElement>('label').htmlFor).toBe(field.id);
    expect(find('button').getAttribute('aria-label')).toBe('Copier : Adresse');
    expect(said()).toBe('Gardez-la pour vous');
  });

  it('copies it and says so', async () => {
    await press();
    expect(write).toHaveBeenCalledOnceWith(LINK);
    expect(said()).toBe('Copié');
    fixture.componentRef.setInput('value', 'other');
    await fixture.whenStable();
    expect(said()).toBe('Gardez-la pour vous');
  });

  it('selects it when the browser refuses to copy', async () => {
    write.and.rejectWith(new Error('refused'));
    await press();
    const field = find<HTMLInputElement>('input');
    expect(document.activeElement).toBe(field);
    expect(field.selectionEnd).toBe(LINK.length);
    expect(said()).toContain('La copie est refusée');
  });
});
