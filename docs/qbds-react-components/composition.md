# api — composition

QBDS binding for step `api` (parts). Generic rules: [react-components/composition.md](../react-components/composition.md). Pair with [props.md](./props.md).

- Authority for export vs slot vs Figma frame — other docs link here; do not redefine
- Map Figma slots and `show*` booleans to QBDS parts and children for `{name}`
- Map each Figma axis to: **prop | child | demo-only | no export**
- Do not write files until prop table + part list are both shown

**Baseline**

- Start from the closest shadcn component's parts, with the same names and nesting. Slot content is `children` of the existing part.
- Extra parts are added deliberately (below). An extra part is a composition element a consumer places and builds on, not a prop or a boolean.

**Adding a part** — run in order, stop at the first that applies

1. A consumer can build it from existing parts, their own markup and `className`? → **no new part.** This covers Figma group frames, auto-layout wrappers, spacing containers and slot containers with no standalone meaning. Style via the parent part or demo markup.
2. It needs more than markup → add a named part. "More than markup" means one of:
   - it owns behaviour or accessibility wiring (`aria-*`, keyboard, focus)
   - it shares context with its parent or siblings
   - it is a repeating region whose styling is coordinated with the parent through group selectors
3. Keep each part minimal: one element, takes `className` and `children`, no content props, styling inherited from the parent via group selectors or context.
4. Record every extra part in the api_gate table with its reason. No reason → drop it. Each extra part also gets a demo example and a test.

**Other rules**

- Figma `show*` booleans → structure only (include/omit children). Never a React prop — see [props.md](./props.md). Code Connect templates may use `show*`.
- Form labels → sibling `<Label htmlFor>` + control `id`, outside the leaf
- Host swap → Base UI `render` on the element that owns focus
- Field footer → `FieldDescription` or `FieldError`, not both
