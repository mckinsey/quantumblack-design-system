# api — props

QBDS binding for step `api`. Generic rules: [react-components/props.md](../react-components/props.md). Parts/slots → [composition.md](./composition.md).

The API has two parts: **composition** (the parts a consumer assembles) and **props** (for each part). Both start from shadcn and grow only deliberately.

**Baseline**

- Start from the closest shadcn component's props, names and defaults. Pass-through props (`className`, `children`, DOM and Base UI props) come with it.
- Prefer shadcn prop names. Never use Figma property names in public React props or emitted JSX. Code Connect templates may read Figma property names (e.g. `getBoolean('hasLeadingIcon')`) to map them to children or props.

**Adding a prop** — run in order, stop at the first that applies

1. A consumer can get it by passing `className` (Tailwind utilities, `data-*` or `group-*` selectors)? → **no prop.**
2. It needs more than a class → a prop is allowed. "More than a class" means one of:
   - behaviour or state logic (controlled/uncontrolled value, selection, expansion)
   - accessibility wiring (roles, `aria-*`, keyboard handling)
   - one choice that restyles several descendants in coordination (`size`, `variant`), done with group selectors or context
   - a non-trivial token mapping that a single class cannot express
3. Record every extra prop in the api_gate table with its reason. No reason → drop it.

**Size**

- React sizes: `xxs`, `xs`, `sm`, `md`, `default`, `lg`, `xl`
- Ship the subset the Figma set lists — map to the closest React size above
- Common Figma → React: `reg` → `default`, `xlg` → `xl`, `xxsm` → `xxs`, `xsm` → `xs`
- Never use Figma size names in public React props or emitted JSX; Code Connect may read them to map to React sizes

**Variant**

- For `variant`, use `default` instead of `primary`

**Don't prop these**

- `show*` booleans → children or named parts
- Icons → child or named part
- Slots → children or sub-components
- Interaction states → CSS / `data-state` (except `disabled`)
- Anything a `className` already covers (spacing, width, one-off colours, alignment)
