'use client';

import * as React from 'react';

type OpenChangeHandler<TDetails> = (open: boolean, details: TDetails) => void;

/** The elements a root owns, registered by its Trigger and Content parts. */
type EscapeOwner = {
  trigger: HTMLElement | null;
  popup: HTMLElement | null;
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

/**
 * True when another popup is open above `owner`: any open layer that is not
 * `owner`'s own popup, sits inside it, or contains its trigger (a layer that
 * contains the trigger surrounds the overlay, so it is below it).
 */
function hasLayerAbove(owner: EscapeOwner) {
  const { trigger, popup } = owner;

  for (const layer of document.querySelectorAll(OPEN_LAYER)) {
    if (popup && popup.contains(layer)) continue;
    if (layer.contains(popup) || (trigger && layer.contains(trigger))) continue;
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

  const owner = React.useRef<EscapeOwner>({ trigger: null, popup: null });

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
 * Ref callback for a root part (`trigger` or `popup`) that registers its
 * element with the root's owner and forwards to the caller's own ref.
 */
function useEscapeOwnerRef<T extends HTMLElement>(
  part: keyof EscapeOwner,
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

export { EscapeOwnerProvider, useConsumeEscape, useEscapeOwnerRef };
