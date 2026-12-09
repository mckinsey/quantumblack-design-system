'use client';

import * as React from 'react';

/**
 * Escape key ordering across overlays.
 *
 * Base UI sends Escape to the focused element first, so an overlay that does
 * not hold focus (a hover tooltip, a hover popover, a popover opened from an
 * input) lets the Dialog or Sheet around it close on the same keystroke
 * (mui/base-ui#4022). Radix and React Aria avoid this with one ordered list of
 * open layers where only the topmost reacts to Escape. This is that list.
 *
 * - Every overlay we own joins it while open: `<EscapeLayer />` for the ones
 *   that hold focus and handle Escape natively (Dialog, Sheet, menus, Select),
 *   `useEscapeDismiss` for Tooltip and Popover, which close themselves.
 * - One capture listener on `window` hands Escape to the topmost layer. A layer
 *   without a handler does nothing, so Base UI handles the key as usual.
 *
 * Remove once Base UI orders Escape across layers.
 */

type Layer = {
  /** Open order. A later `order` is a higher layer. */
  order: number;
  onEscape?: (event: KeyboardEvent) => void;
  /** Layers that stay mounted while closed report whether they are open. */
  isOpen?: () => boolean;
};

const layers: Layer[] = [];
let lastOrder = 0;

const nextOrder = () => ++lastOrder;

function onKeyDown(event: KeyboardEvent) {
  if (event.key !== 'Escape' || event.defaultPrevented) return;
  if (event.isComposing) return;

  const top = layers.findLast(layer => layer.isOpen?.() ?? true);
  top?.onEscape?.(event);
}

function addLayer(layer: Layer) {
  layers.push(layer);
  layers.sort((a, b) => a.order - b.order);
  if (layers.length === 1) window.addEventListener('keydown', onKeyDown, true);

  return () => {
    const index = layers.indexOf(layer);
    if (index !== -1) layers.splice(index, 1);
    if (layers.length === 0) {
      window.removeEventListener('keydown', onKeyDown, true);
    }
  };
}

/**
 * Marks a layer open. Render it inside the popup's portal. Without `onEscape`
 * the layer only keeps the ones below it from consuming Escape, and it counts
 * while the portal holds a `data-open` element: Base UI keeps some popups
 * (Select, say) mounted after they close.
 */
function EscapeLayer({
  onEscape,
}: {
  onEscape?: (event: KeyboardEvent) => void;
}) {
  // Assigned while rendering: parents render before children, so a layer
  // that opens inside another one lands above it even in the same commit.
  const [order] = React.useState(nextOrder);
  const onEscapeRef = React.useRef(onEscape);
  onEscapeRef.current = onEscape;
  const hasHandler = onEscape !== undefined;
  const marker = React.useRef<HTMLSpanElement>(null);

  React.useEffect(
    () =>
      addLayer({
        order,
        onEscape: hasHandler
          ? event => onEscapeRef.current?.(event)
          : undefined,
        isOpen: hasHandler
          ? undefined
          : () =>
              Boolean(
                marker.current?.parentElement?.querySelector('[data-open]'),
              ),
      }),
    [order, hasHandler],
  );

  return hasHandler ? null : <span ref={marker} hidden />;
}

type OpenChangeHandler<TDetails> = (open: boolean, details: TDetails) => void;

const EscapePopupContext =
  React.createContext<React.RefObject<HTMLElement | null> | null>(null);

/**
 * Owns the open state (controlled or uncontrolled) of a hover/focus overlay
 * root so Escape can close it. Spread `open` and `onOpenChange` onto the Base
 * UI root and wrap the root in `EscapeDismissRoot`.
 *
 * The topmost layer closes itself on Escape unless focus is inside its popup,
 * where Base UI and the focused content (an input cancelling an edit, say)
 * handle it. A controlled root without `onOpenChange` is left alone, since
 * nothing could close it.
 */
function useEscapeDismiss<TDetails>(props: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: OpenChangeHandler<TDetails>;
}) {
  const { open: openProp, defaultOpen = false, onOpenChange } = props;
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolled;
  const canClose = openProp === undefined || onOpenChange !== undefined;
  const popup = React.useRef<HTMLElement | null>(null);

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

  const onEscape = React.useCallback((event: KeyboardEvent) => {
    const { target } = event;
    if (target instanceof Node && popup.current?.contains(target)) return;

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
  }, []);

  return {
    open,
    onOpenChange: handleOpenChange,
    popup,
    layer: open && canClose ? onEscape : null,
  };
}

/** Joins the layer list while the root is open and shares its popup ref. */
function EscapeDismissRoot({
  state,
  children,
}: {
  state: Pick<ReturnType<typeof useEscapeDismiss>, 'popup' | 'layer'>;
  children: React.ReactNode;
}) {
  return (
    <EscapePopupContext.Provider value={state.popup}>
      {/* Before the children, so overlays nested in this one sit above it. */}
      {state.layer && <EscapeLayer onEscape={state.layer} />}
      {children}
    </EscapePopupContext.Provider>
  );
}

/**
 * Ref callback for a root's popup. It records the element so Escape pressed
 * inside it is left to Base UI, and forwards to the caller's own ref.
 */
function useEscapePopupRef<T extends HTMLElement>(userRef?: React.Ref<T>) {
  const popup = React.useContext(EscapePopupContext);

  return React.useCallback(
    (node: T | null) => {
      if (popup) popup.current = node;

      let cleanup: void | (() => void);
      if (typeof userRef === 'function') cleanup = userRef(node);
      else if (userRef) (userRef as React.RefObject<T | null>).current = node;

      // React calls this instead of `ref(null)` once a ref returns a function.
      return () => {
        if (popup) popup.current = null;
        if (typeof cleanup === 'function') cleanup();
        else if (typeof userRef === 'function') userRef(null);
        else if (userRef) (userRef as React.RefObject<T | null>).current = null;
      };
    },
    [popup, userRef],
  );
}

export { EscapeDismissRoot, EscapeLayer, useEscapeDismiss, useEscapePopupRef };
