'use client';

import * as React from 'react';

type OpenChangeHandler<TDetails> = (open: boolean, details: TDetails) => void;

/** The elements a root owns, registered by its Trigger and Content parts. */
type EscapeOwner = {
  trigger: HTMLElement | null;
  popup: HTMLElement | null;
  /** Positioning anchor of a popover that has no Trigger part. */
  anchor: unknown;
  /** The overlay root this one is rendered inside, across portals. */
  parent: React.RefObject<EscapeOwner> | null;
};

const EscapeOwnerContext =
  React.createContext<React.RefObject<EscapeOwner> | null>(null);

/**
 * Open overlays that consume Escape, oldest first. Only the last one (the
 * topmost layer) reacts to a keystroke, so a tooltip inside a popover closes
 * before the popover does.
 */
const openLayers: symbol[] = [];

/**
 * Open popups that close themselves on Escape: menus, Select/Combobox lists,
 * dialogs and sheets. Select wraps its listbox in a presentation element.
 */
const OPEN_LAYER =
  '[role="menu"][data-open],[role="presentation"][data-open] [role="listbox"],[role="dialog"][data-open],[role="alertdialog"][data-open]';

function resolveAnchor(anchor: unknown): HTMLElement | null {
  const value: unknown = typeof anchor === 'function' ? anchor() : anchor;
  const element =
    value && typeof value === 'object' && 'current' in value
      ? value.current
      : value;

  return element instanceof HTMLElement ? element : null;
}

/**
 * True when another popup is open above `owner`: any open layer that is not
 * `owner`'s own popup or inside it, and that does not surround the overlay. A
 * layer surrounds it when it contains the trigger, anchor or popup of the
 * overlay or of any overlay it is rendered inside (React ancestry, so it holds
 * across portals).
 */
function hasLayerAbove(owner: EscapeOwner) {
  const surrounded: HTMLElement[] = [];
  for (let o: EscapeOwner | null = owner; o; o = o.parent?.current ?? null) {
    for (const node of [o.trigger, resolveAnchor(o.anchor), o.popup]) {
      if (node) surrounded.push(node);
    }
  }

  for (const layer of document.querySelectorAll(OPEN_LAYER)) {
    if (owner.popup?.contains(layer)) continue;
    if (surrounded.some(node => layer.contains(node))) continue;
    return true;
  }

  return false;
}

/**
 * Owns the open state (controlled or uncontrolled) of a hover/focus overlay
 * root and makes its first Escape close it without closing the Dialog or Sheet
 * around it. Spread `open` and `onOpenChange` onto the Base UI root, provide
 * `owner` with `EscapeOwnerProvider`, and register the Trigger and Content
 * elements with `useEscapeOwnerRef`.
 *
 * Base UI routes Escape to the focused element's React `onKeyDown` first. A
 * tooltip or popover that does not hold focus therefore lets the surrounding
 * dialog close on the same keystroke (mui/base-ui#4022). A capture listener on
 * `window` runs before React and document listeners, so we close the overlay
 * ourselves and stop the event there. WCAG 1.4.13 (Dismissible).
 *
 * Escape is left to Base UI and the focused content (not consumed) when:
 * - focus is inside the overlay's own trigger or popup,
 * - it is not the topmost open layer, or another popup is open above it,
 * - it is controlled without an `onOpenChange`, so nothing could close it.
 *
 * Remove once Base UI orders Escape across layers.
 */
function useConsumeEscape<TDetails>(props: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: OpenChangeHandler<TDetails>;
}): {
  open: boolean;
  onOpenChange: OpenChangeHandler<TDetails>;
  owner: React.RefObject<EscapeOwner>;
} {
  const { open: openProp, defaultOpen = false, onOpenChange } = props;
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolled;
  const canClose = openProp === undefined || onOpenChange !== undefined;

  const parent = React.useContext(EscapeOwnerContext);
  const owner = React.useRef<EscapeOwner>({
    trigger: null,
    popup: null,
    anchor: null,
    parent,
  });
  owner.current.parent = parent;

  const onOpenChangeRef = React.useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;

  const handleOpenChange = React.useCallback<OpenChangeHandler<TDetails>>(
    (next, details) => {
      // Ask the consumer first; keep our state if they cancel the change.
      onOpenChangeRef.current?.(next, details);
      if ((details as { isCanceled?: boolean } | null)?.isCanceled) return;
      setUncontrolled(next);
    },
    [],
  );

  React.useEffect(() => {
    if (!open || !canClose) return;

    const layer = Symbol('escape-layer');
    openLayers.push(layer);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (event.isComposing) return;
      if (openLayers[openLayers.length - 1] !== layer) return;

      // Focus inside the overlay: Base UI and the focused content (an input
      // cancelling an edit, say) handle Escape natively, in that order.
      const { trigger, popup } = owner.current;
      const target = event.target;
      if (
        target instanceof Node &&
        (popup?.contains(target) || trigger?.contains(target))
      ) {
        return;
      }

      if (hasLayerAbove(owner.current)) return;

      let canceled = false;
      let propagationAllowed = false;
      const details = {
        reason: 'escape-key',
        event,
        get isCanceled() {
          return canceled;
        },
        cancel() {
          canceled = true;
        },
        get isPropagationAllowed() {
          return propagationAllowed;
        },
        allowPropagation() {
          propagationAllowed = true;
        },
      };

      // Ask the consumer first; only commit our own state if they allow it.
      onOpenChangeRef.current?.(false, details as unknown as TDetails);
      if (!canceled) setUncontrolled(false);
      if (!propagationAllowed) event.stopPropagation();
    };

    window.addEventListener('keydown', onKeyDown, true);

    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      const index = openLayers.indexOf(layer);
      if (index !== -1) openLayers.splice(index, 1);
    };
  }, [open, canClose]);

  return { open, onOpenChange: handleOpenChange, owner };
}

const EscapeOwnerProvider = EscapeOwnerContext.Provider;

/**
 * Registers the positioning anchor of a root that has no Trigger part (a
 * popover opened from an input, say). It only widens which layers count as
 * surrounding the overlay; focus on it is not treated as focus inside.
 */
function useEscapeOwnerAnchor(anchor: unknown) {
  const owner = React.useContext(EscapeOwnerContext);

  React.useEffect(() => {
    const current = owner?.current;
    if (!current) return;
    current.anchor = anchor;

    return () => {
      current.anchor = null;
    };
  }, [owner, anchor]);
}

/**
 * Ref callback for a root part (`trigger` or `popup`) that registers its
 * element with the root's owner and forwards to the caller's own ref.
 */
function useEscapeOwnerRef<T extends HTMLElement>(
  part: 'trigger' | 'popup',
  userRef?: React.Ref<T>,
) {
  const owner = React.useContext(EscapeOwnerContext);

  return React.useCallback(
    (node: T | null) => {
      if (owner?.current) owner.current[part] = node;

      if (typeof userRef === 'function') return userRef(node);
      if (userRef) (userRef as React.RefObject<T | null>).current = node;
    },
    [owner, part, userRef],
  );
}

export {
  EscapeOwnerProvider,
  useConsumeEscape,
  useEscapeOwnerAnchor,
  useEscapeOwnerRef,
};
