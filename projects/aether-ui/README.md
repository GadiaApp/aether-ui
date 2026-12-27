# @gadia/aether-ui

Angular components of the Gadia design system. Fonts and icons come with the package: nothing is loaded from another site.

## Install

The package is attached to each [release](https://github.com/GadiaApp/aether-ui/releases):

```bash
bun add https://github.com/GadiaApp/aether-ui/releases/download/v0.6.0/gadia-aether-ui-0.6.0.tgz
```

Then import the styles, with or without Tailwind 4:

```css
@import "tailwindcss";
@import "@gadia/aether-ui/aether.css";
@import "@gadia/aether-ui/tailwind.css";
```

## Entries

Every page loads the base. The rest is only for the pages that use it: each entry has its code and its sheet.

| Import | Sheet | What it holds |
| --- | --- | --- |
| `@gadia/aether-ui` | `aether.css` | Buttons, forms, messages, windows, navigation, lists, tables, colours of the subjects |
| `@gadia/aether-ui/displays` | `displays.css` | Screens of a hall, screens of a door, alerts, and what manages them |
| `@gadia/aether-ui/timetable` | `timetable.css` | Timetable: reading it, changing it and building it |
| `@gadia/aether-ui/attendance` | `attendance.css` | Roll call, absences and what follows them |
| `@gadia/aether-ui/school` | `school.css` | Grades, homework, messages, meals and internships |

### Load the sheet with the page

`loadSheet` adds the sheet when the page is opened, and waits for it. The sheet is a file of the site with a hash in its name: `style-src 'self'` is enough, where the `styleUrl` of a component would add an inline style.

```ts
import { loadSheet } from '@gadia/aether-ui';
import displays from '@gadia/aether-ui/displays.css' with { loader: 'file' };

export const routes: Routes = [
  {
    path: 'ecran',
    loadComponent: async () => {
      const [page] = await Promise.all([import('./screen'), loadSheet(displays)]);
      return page.Screen;
    },
  },
];
```

TypeScript needs to know what such an import is, once, in a `.d.ts` file:

```ts
declare module '*.css' {
  const url: string;
  export default url;
}
```

Two rules keep the page out of the first load: its component is only imported with `import()`, and `styles.css` does not import its sheet.

The sheets are in the layer `components`, so the utilities of Tailwind still win. The icons stay in the base: `ae-icon` takes any name, so no sheet can know which ones a page needs. The browser only fetches the font of a weight that is used.

## Use

```html
<ae-field label="Identifiant" [error]="error()">
  <input aeInput autocomplete="username" [formControl]="login" />
</ae-field>
<button aeButton variant="primary" icon="check" [loading]="sending()">Se connecter</button>
```

- What the browser already knows stays native: `aeButton`, `aeInput` and `aeLink` are attributes of `button`, `input` and `a`. On a `button`, `aeLink` is for an action that stays on the page.
- Checkboxes, switches and choices work with `[(value)]` and with Angular forms.
- `aeActions` and `aeFooter` go directly inside their component. To submit a form from the footer of a window, give the form an id: `<form id="note">`, then `<button aeFooter aeButton type="submit" form="note">`.
- For a drawer, give `placement="side"` to `ae-modal`. `ae-side-panel` is for details next to a list that stays usable.
- Put one `<ae-toaster />` in the application, then call `AeToaster.show()`.
- Lists on a phone: `aeLines` and `aeLine` go on the `ul`, `li`, `a` and `button` of the browser, so a line keeps its role and its place with the keyboard.
- Page: `aeSkipLink`, `aeMenuColumn` and `aeStickyBar` hold its frame. `isWideScreen()` says whether a table fits, `injectFocus()` moves the focus once the page has changed.
- `AeAppearance` holds the theme (`system`, `light`, `dark`) and the density, and remembers them on the device.
- A part of a page can have its own: `data-theme="dark"`, `data-density="compact"`, `data-contrast="more"`. With `data-controls="full"`, a compact part keeps the height of its buttons, fields and lines.

Names that start with `ɵ` are shared by the entries, not for applications.

The [showcase](../showcase) has an example of every component.
