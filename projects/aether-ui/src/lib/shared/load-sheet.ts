const sheets = new Map<string, Promise<void>>();

const add = (url: string) =>
  new Promise<void>((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = url;
    link.onload = () => resolve();
    link.onerror = () => {
      link.remove();
      sheets.delete(url);
      reject(new Error(`The sheet ${url} could not be loaded`));
    };
    document.head.append(link);
  });

/**
 * Adds a sheet to the page, once, and waits until it applies: a page loaded on demand brings its
 * styles with it. It is a file of the site, so it needs no inline style. After a failure, it can be
 * asked for again.
 */
export function loadSheet(url: string) {
  const sheet = sheets.get(url) ?? add(url);
  sheets.set(url, sheet);
  return sheet;
}
