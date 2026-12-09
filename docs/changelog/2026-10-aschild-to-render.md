---
title: October 2026 - asChild replaced by Base UI render
description: IconShell and the Sidebar and SidebarNav button parts take a render prop instead of asChild.
date: 2026-10-02
---

**`asChild` is gone from `IconShell` and from the Sidebar and SidebarNav button parts.** Pass the element to render through the `render` prop instead. Code that still uses `asChild` on these needs updating.

These components no longer use Radix `Slot`, so `@radix-ui/react-slot` is not needed by them.

## What changed

- `asChild` is removed and `render` is added on `IconShell`.
- The same change applies to these sidebar parts: `SidebarMenuButton`, `SidebarMenuSubButton`, `SidebarMenuAction`, `SidebarGroupLabel`, `SidebarGroupAction`, `SidebarNavIconButton`, `SidebarNavUtilityButton`, `SidebarNavMenuButton` and `SidebarNavMenuSubButton`.
- `Sidebar` and `SidebarNav` themselves are containers and do not take `render`.
- `Tag` keeps the same props. It has a fixed `div` root, and only its internal remove button changed.

## Existing projects

Re-run `npx shadcn@latest add @qbds/icon-shell @qbds/sidebar`. The `sidebar` item includes `sidebar-nav`. Then move each child element into `render`.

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

`SidebarNavMenuButton` and `SidebarNavMenuSubButton` build their label layout from `children`, so keep the label and icons as direct children and pass an empty host element in `render`.

```tsx
// Before
<SidebarNavMenuButton asChild>
  <a href="/settings">Settings</a>
</SidebarNavMenuButton>

// After
<SidebarNavMenuButton render={<a href="/settings" />}>
  Settings
</SidebarNavMenuButton>
```

Search your code for `asChild` on the components listed above and convert each one.
