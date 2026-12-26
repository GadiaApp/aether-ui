# @gadia/aether-ui

Angular components of the Gadia design system. Fonts and icons come with the package: nothing is loaded from another site.

## Install

The package is attached to each [release](https://github.com/GadiaApp/aether-ui/releases):

```bash
bun add https://github.com/GadiaApp/aether-ui/releases/download/v0.4.0/gadia-aether-ui-0.4.0.tgz
```

Then import the styles, with or without Tailwind 4:

```css
@import "tailwindcss";
@import "@gadia/aether-ui/aether.css";
@import "@gadia/aether-ui/tailwind.css";
```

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
- `AeAppearance` holds the theme (`system`, `light`, `dark`) and the density, and remembers them on the device.
- A part of a page can have its own: `data-theme="dark"`, `data-density="compact"`, `data-contrast="more"`. With `data-controls="full"`, a compact part keeps the height of its buttons, fields and lines.

The [showcase](../showcase) has an example of every component.
