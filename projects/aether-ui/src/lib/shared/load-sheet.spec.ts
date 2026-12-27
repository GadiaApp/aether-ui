import { loadSheet } from './load-sheet';

describe('loadSheet', () => {
  const links = (url: string) => document.querySelectorAll(`[href="${url}"]`);

  it('applies the sheet before it answers, and adds it once', async () => {
    const url = URL.createObjectURL(
      new Blob(['.loaded-on-demand { order: 7 }'], { type: 'text/css' }),
    );
    const part = document.createElement('div');
    part.className = 'loaded-on-demand';
    document.body.append(part);
    await Promise.all([loadSheet(url), loadSheet(url)]);
    expect(getComputedStyle(part).order).toBe('7');
    expect(links(url).length).toBe(1);
    links(url)[0].remove();
    part.remove();
  });

  it('can be asked again after a failure', async () => {
    const url = 'blob:nothing-here';
    const first = loadSheet(url);
    await expectAsync(first).toBeRejected();
    expect(links(url).length).toBe(0);
    const second = loadSheet(url);
    expect(second).not.toBe(first);
    await expectAsync(second).toBeRejected();
  });
});
