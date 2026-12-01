---
title: September 2026 - Dropdown menu moves to Base UI
description: Dropdown menu now uses Base UI instead of Radix. Triggers use render, items use onClick, and a few defaults changed.
date: 2026-09-29
---

**`dropdown-menu` now uses `@base-ui/react/menu` instead of `@radix-ui/react-dropdown-menu`.** The look is unchanged, but the trigger and item props and a few defaults are different, so existing usage needs updating.

The content structure is Portal, Positioner, Popup. QBDS styling, size context, trailing done radio, left checkbox and the 8px divider are the same.

## What changed

- `asChild` on triggers is now `render`.
- `onSelect` on items is now `onClick`.
- Checkbox and radio items stay open after a click, because Base UI `closeOnClick` defaults to false.
- `loopFocus` defaults to true.
- Content default `align` is `start` (it was `center`).
- Opening the menu does not move focus into it.
- Open-state attributes changed. The trigger gets `data-popup-open`, and the popup content gets `data-open` and `data-closed`. Neither uses `data-state="open"` any more.

## Existing projects

Re-run `npx shadcn@latest add @qbds/dropdown-menu`, then update your usage.

```tsx
// Before
<DropdownMenuTrigger asChild>
  <Button>Open</Button>
</DropdownMenuTrigger>
<DropdownMenuItem onSelect={handleSelect}>Edit</DropdownMenuItem>

// After
<DropdownMenuTrigger render={<Button>Open</Button>} />
<DropdownMenuItem onClick={handleSelect}>Edit</DropdownMenuItem>
```

- Triggers that are not a native button need `nativeButton={false}` on `DropdownMenuTrigger`.
- Pass `align` explicitly if you relied on the old centered default.
- Update custom selectors that matched `data-state="open"`: use `data-popup-open` on triggers and `data-open` or `data-closed` on popup content.
- Remove `@radix-ui/react-dropdown-menu` from your dependencies once nothing else imports it.
