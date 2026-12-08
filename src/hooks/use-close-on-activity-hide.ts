'use client';

import * as React from 'react';

/**
 * React `<Activity mode="hidden">` hides a subtree's own DOM and detaches its
 * refs, but anything portalled to <body> stays on screen. An overlay open when
 * its subtree is hidden is left floating and cannot be dismissed, because its
 * listeners went with the hidden effects.
 *
 * How this works, using only Base UI's public API:
 * - Each overlay root passes an `actionsRef` (composed with the caller's own)
 *   and publishes it through context.
 * - The popup composes `usePopupActivityRef` onto its ref. When React detaches
 *   that ref but the node is still connected to the document, the subtree was
 *   hidden (a real unmount removes the node). The popup is hidden at once and
 *   `actionsRef.current.close()` closes the root. Base UI re-attaches its actions
 *   only when the subtree is shown again, so the close is repeated then.
 */

type OverlayActions = { close: () => void };
type OverlayActionsRef = React.RefObject<OverlayActions | null>;

const ActivityHideContext = React.createContext<OverlayActionsRef | null>(null);

const ActivityHideProvider = ActivityHideContext.Provider;

/**
 * Returns a ref for a root's `actionsRef` prop that also writes through to the
 * caller's own `actionsRef`, so consumers keep full access to Base UI's actions.
 */
function useOverlayActionsRef<TActions extends OverlayActions>(
  userRef?: React.RefObject<TActions | null> | null,
): React.RefObject<TActions | null> {
  const userRefRef = React.useRef(userRef);
  userRefRef.current = userRef;

  return React.useMemo(() => {
    let current: TActions | null = null;
    return {
      get current() {
        return current;
      },
      set current(value: TActions | null) {
        current = value;
        if (userRefRef.current) userRefRef.current.current = value;
      },
    };
  }, []);
}

/**
 * Ref callback for the popup node, composed with the caller's ref. Base UI may
 * merge refs and call them with `null` instead of using the cleanup form, so
 * both detach paths are handled.
 */
function usePopupActivityRef<T extends HTMLElement>(userRef?: React.Ref<T>) {
  const actionsRef = React.useContext(ActivityHideContext);
  const actionsRefRef = React.useRef(actionsRef);
  actionsRefRef.current = actionsRef;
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
          actionsRefRef.current?.current?.close();
        });
      };

      if (!node) {
        const prev = currentRef.current;
        if (prev) onDetach(prev);
        return;
      }

      currentRef.current = node;
      node.dataset.qbdsAttached = 'true';
      if (node.dataset.hiddenWithBody !== undefined) {
        // Shown again after an Activity hide. Base UI's actions are re-attached
        // only now (its effects were torn down while hidden), so close here.
        // The node stays hidden until the close unmounts it.
        queueMicrotask(() => actionsRefRef.current?.current?.close());
      }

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

/**
 * For a backdrop rendered beside the popup (Dialog, Sheet). It only hides
 * itself while the subtree is hidden; the popup closes the root, which
 * unmounts the backdrop.
 */
function useBackdropActivityRef<T extends HTMLElement>(userRef?: React.Ref<T>) {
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
          if (!detached.isConnected) return;
          if (detached.dataset.qbdsAttached === 'true') return;
          detached.style.setProperty('display', 'none', 'important');
          detached.dataset.hiddenWithBody = '';
        });
      };

      if (!node) {
        const prev = currentRef.current;
        if (prev) onDetach(prev);
        return;
      }

      currentRef.current = node;
      node.dataset.qbdsAttached = 'true';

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

export {
  ActivityHideProvider,
  useBackdropActivityRef,
  useOverlayActionsRef,
  usePopupActivityRef,
};
