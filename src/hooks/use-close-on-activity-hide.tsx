'use client';

import * as React from 'react';

/**
 * React `<Activity mode="hidden">` hides a subtree's own DOM and detaches its
 * refs, but anything portalled to <body> stays on screen. An overlay open when
 * its subtree is hidden is therefore left floating (and cannot be dismissed,
 * since its listeners went with the hidden effects).
 *
 * Signal used to tell a hide from an unmount: when React detaches the popup
 * ref the node is still connected to the document. On a real unmount it is
 * removed. We close the overlay in that case and hide the node immediately.
 */

type OpenChangeHandler<TDetails> = (open: boolean, details: TDetails) => void;

type OverlayRootState<TDetails> = {
  open: boolean;
  onOpenChange: OpenChangeHandler<TDetails>;
  close: () => void;
};

const CloseOnHideContext = React.createContext<(() => void) | null>(null);

/**
 * Owns the open state (controlled or uncontrolled) for an overlay root and
 * exposes `close` for the popup to call when its subtree is hidden.
 */
function useOverlayRootState<TDetails>(props: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: OpenChangeHandler<TDetails>;
}): OverlayRootState<TDetails> {
  const { open: openProp, defaultOpen = false, onOpenChange } = props;
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolled;

  const openRef = React.useRef(open);
  openRef.current = open;
  const onOpenChangeRef = React.useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;

  const handleOpenChange = React.useCallback<OpenChangeHandler<TDetails>>(
    (next, details) => {
      setUncontrolled(next);
      onOpenChangeRef.current?.(next, details);
    },
    [],
  );

  const close = React.useCallback(() => {
    if (!openRef.current) return;
    handleOpenChange(false, {
      reason: 'none',
      cancel() {},
      allowPropagation() {},
    } as unknown as TDetails);
  }, [handleOpenChange]);

  return { open, onOpenChange: handleOpenChange, close };
}

/** Provider for the root to publish `close` to its popup part. */
const CloseOnHideProvider = CloseOnHideContext.Provider;

/**
 * Ref callback for the popup node, composed with the caller's ref. Base UI may
 * merge refs and call them with `null` instead of using the cleanup form, so
 * both detach paths are handled: a `null` call and a returned cleanup.
 */
function usePopupActivityRef<T extends HTMLElement>(userRef?: React.Ref<T>) {
  const close = React.useContext(CloseOnHideContext);
  const closeRef = React.useRef(close);
  closeRef.current = close;
  const currentRef = React.useRef<T | null>(null);

  return React.useCallback(
    (node: T | null) => {
      let release: void | (() => void);
      if (typeof userRef === 'function') {
        release = userRef(node) as void | (() => void);
      } else if (userRef) {
        (userRef as React.RefObject<T | null>).current = node;
      }

      const onDetach = (detached: T) => {
        if (currentRef.current === detached) currentRef.current = null;
        delete detached.dataset.qbdsAttached;
        queueMicrotask(() => {
          // Unmounted: node is gone. Nothing to do.
          if (!detached.isConnected) return;
          // Re-attached (StrictMode double attach, re-render): still live.
          if (detached.dataset.qbdsAttached === 'true') return;
          detached.style.setProperty('display', 'none', 'important');
          detached.dataset.hiddenWithBody = '';
          closeRef.current?.();
        });
      };

      if (!node) {
        const prev = currentRef.current;
        if (prev) onDetach(prev);
        return;
      }

      currentRef.current = node;
      node.dataset.qbdsAttached = 'true';
      delete node.dataset.hiddenWithBody;
      node.style.removeProperty('display');

      return () => {
        if (typeof release === 'function') release();
        else if (typeof userRef === 'function') userRef(null);
        else if (userRef) (userRef as React.RefObject<T | null>).current = null;
        onDetach(node);
      };
    },
    [userRef],
  );
}

export { CloseOnHideProvider, usePopupActivityRef, useOverlayRootState };
