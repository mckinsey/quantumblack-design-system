# api — props

Step `api` (props). Parts/slots → [composition.md](./composition.md).

- From the alignment table for `{name}`, decide which design axes become React props
- Start from the reference library's props; add an extra prop only when a `className` cannot express it, and state why
- Return a prop table per component: `Prop | Type | Default | Source | Notes`, where `Source` is `library` or `extra`
- Prefer library prop names over design-tool property names
- Interaction states → CSS / `data-*` attributes, not a new public state prop (unless the library already ships one)
- Shared variant axes → root props or context; parts read them via group selectors or context — not duplicated per part
- Pair with the part list from [composition.md](./composition.md)
- Do not write component, demo, or test files until both are shown
- Prop table approved before step `build`
