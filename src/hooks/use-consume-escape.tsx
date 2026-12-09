'use client';

import * as React from 'react';

type OpenChangeHandler<TDetails> = (open: boolean, details: TDetails) => void;

/**
 * Open overlays that consume Escape, oldest first. Only the last one (the
 * topmost layer) reacts to a keystroke, so a tooltip inside a popover closes
 * before the popover does.
 */
const openLayers: symbol[] = [];

/**
 * An open Select/Combobox listbox or menu closes itself on Escape, whether or
 * not focus has reached it yet, and must be dismissed before this layer.
 */
const OPEN_TRANSIENT_POPUP =
  '[role="menu"][data-open],[role="listbox"][data-open],[data-open] [role="listbox"]';

/**
 * Owns the open state (controlled or uncontrolled) of a hover/focus overlay
 * root and makes its first Escape close it without closing the Dialog or Sheet
 * around it. Spread the result onto the Base UI root as `open` and
 * `onOpenChange`.
 *
 * Base UI routes Escape to the focused element's React `onKeyDown` first. A
 * tooltip or popover that does not hold focus therefore lets the surrounding
 * dialog close on the same keystroke (mui/base-ui#4022). A capture listener on
 * `window` runs before React and document listeners, so we close the overlay
 * ourselves and stop the event there. WCAG 1.4.13 (Dismissible).
 *
 * The overlay is left alone (Escape is not consumed) when:
 * - it is not the topmost open layer,
 * - a Select, Combobox or menu popup is open and handles Escape itself,
 * - it is controlled without an `onOpenChange`, so nothing could close it.
 *
 * Remove once Base UI orders Escape across layers.
 */
function useConsumeEscape<TDetails>(props: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: OpenChangeHandler<TDetails>;
}): { open: boolean; onOpenChange: OpenChangeHandler<TDetails> } {
  const { open: openProp, defaultOpen = false, onOpenChange } = props;
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolled;
  const canClose = openProp === undefined || onOpenChange !== undefined;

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
      if (document.querySelector(OPEN_TRANSIENT_POPUP)) return;

      let canceled = false;
      const details = {
        reason: 'escape-key',
        event,
        get isCanceled() {
          return canceled;
        },
        cancel() {
          canceled = true;
        },
        isPropagationAllowed: false,
        allowPropagation() {},
      };

      // Ask the consumer first; only commit our own state if they allow it.
      onOpenChangeRef.current?.(false, details as unknown as TDetails);
      if (!canceled) setUncontrolled(false);
      event.stopPropagation();
    };

    window.addEventListener('keydown', onKeyDown, true);

    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      const index = openLayers.indexOf(layer);
      if (index !== -1) openLayers.splice(index, 1);
    };
  }, [open, canClose]);

  return { open, onOpenChange: handleOpenChange };
}

export { useConsumeEscape };
