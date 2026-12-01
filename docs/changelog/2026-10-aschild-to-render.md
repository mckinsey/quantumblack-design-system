---
title: October 2026 - asChild replaced by Base UI render
description: IconShell, Sidebar, SidebarNav and Tag take a render prop instead of asChild.
date: 2026-10-02
---

**`asChild` is gone from `IconShell`, `Sidebar`, `SidebarNav` and `Tag`.** Pass the element to render through the Base UI `render` prop instead. Code that still uses `asChild` needs updating.

These components no longer use Radix `Slot`, so `@radix-ui/react-slot` is not needed by them.

## What changed

- `asChild` is removed from `icon-shell`, `sidebar`, `sidebar-nav` and `tag`.
- The element to render goes in `render`, with its own props.
- The registry items declare their Base UI dependencies, so `npx shadcn add` installs them.

## Existing projects

Re-run `npx shadcn@latest add @qbds/icon-shell @qbds/sidebar @qbds/sidebar-nav @qbds/tag`, then move each child element into `render`.

```tsx
// Before
<IconShell asChild size="sm">
  <button type="button" onClick={onRemove}>
    <Icon icon="close" />
  </button>
</IconShell>

// After
<IconShell
  size="sm"
  render={
    <button type="button" onClick={onRemove}>
      <Icon icon="close" />
    </button>
  }
/>
```

Search your code for `asChild` on these components and convert each one. If the rendered element is not a native button, also set `nativeButton={false}`.
