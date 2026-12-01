---
title: November 2026 - Popover drops the size prop
description: PopoverContent no longer takes a size. Width is fixed at 280px and set with className when you need another.
date: 2026-11-10
---

**`PopoverContent` no longer accepts `size`.** If you pass it, remove it. Everything else keeps working.

The popup is now a fixed 280px wide, with 16px side padding and 20px top and bottom padding. The `PopoverSize` type is removed.

## What changed

- The `size` prop and the `PopoverSize` type are removed.
- `data-size` is no longer set on the popup.
- Padding is one fixed set. `sm` used 16px top and bottom, and `lg` and `xl` used 20px sides.

## Existing projects

Re-run `npx shadcn@latest add @qbds/popover` to get the new file, then remove `size` from every `PopoverContent`. If you need a different width, pass it through `className`.

```tsx
// Before
<PopoverContent size="lg">...</PopoverContent>

// After
<PopoverContent className="w-[360px]">...</PopoverContent>
```

Old size to width mapping:

- `sm`: 256px
- `default`: 280px
- `md`: 320px
- `lg`: 360px
- `xl`: 592px

Also delete any `PopoverSize` imports and any selectors that depend on `data-size`.
