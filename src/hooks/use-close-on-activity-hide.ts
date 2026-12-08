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
 *   `actionsRef.current.close()` closes the root. Base UI re-attaches its
 *   actions only when the subtree is shown again, so the close is repeated then.
 * - If the close is not accepted (a controlled root that stays open), the
 *   popup is made visible again once the subtree is shown.
 */

type OverlayActions = { close: () => void };
type OverlayActionsRef = React.RefObject<OverlayActions | null>;

const ActivityHideContext = React.createContext<OverlayActionsRef | null>(null);

const ActivityHideProvider = ActivityHideContext.Provider;

/** Time to wait for a requested close to take effect before restoring. */
const CLOSE_SETTLE_MS = 100;

type SavedDisplay = { value: string; priority: string };
const savedDisplay = new WeakMap<HTMLElement, SavedDisplay>();

function hideNode(node: HTMLElement) {
  if (node.dataset.hiddenWithBody === undefined) {
    savedDisplay.set(node, {
      value: node.style.getPropertyValue('display'),
      priority: node.style.getPropertyPriority('display'),
    });
  }
  node.style.setProperty('display', 'none', 'important');
  node.dataset.hiddenWithBody = '';
}

function restoreNode(node: HTMLElement) {
  const saved = savedDisplay.get(node);
  if (saved?.value) {
    node.style.setProperty('display', saved.value, saved.priority);
  } else {
    node.style.removeProperty('display');
  }
  savedDisplay.delete(node);
  delete node.dataset.hiddenWithBody;
}

/**
 * After a close was requested, undo the hiding when the node is still open
 * (a controlled root that rejected the close) or opens again later (popups
 * such as Select's stay mounted after closing).
 */
function restoreIfStillOpen(node: HTMLElement) {
  let sawClosed = !node.hasAttribute('data-open');
  const observer = new MutationObserver(() => {
    if (node.dataset.hiddenWithBody === undefined) {
      observer.disconnect();
      return;
    }
    if (!node.hasAttribute('data-open')) {
      sawClosed = true;
    } else if (sawClosed && node.dataset.qbdsAttached === 'true') {
      observer.disconnect();
      restoreNode(node);
    }
  });
  observer.observe(node, { attributes: true, attributeFilter: ['data-open'] });

  setTimeout(() => {
    if (!node.isConnected) return observer.disconnect();
    if (node.dataset.hiddenWithBody === undefined) return observer.disconnect();
    // Hidden again by Activity since the timer started: stay hidden.
    if (node.dataset.qbdsAttached !== 'true') return;
    if (node.hasAttribute('data-open')) {
      observer.disconnect();
      restoreNode(node);
    }
  }, CLOSE_SETTLE_MS);
}

/**
 * Returns a ref for a root's `actionsRef` prop that also writes through to the
 * caller's own `actionsRef`, so consumers keep full access to Base UI's actions.
 * It is recreated when the caller's ref changes, so Base UI re-populates it.
 */
function useOverlayActionsRef<TActions extends OverlayActions>(
  userRef?: React.RefObject<TActions | null> | null,
): React.RefObject<TActions | null> {
  return React.useMemo(() => {
    let current: TActions | null = null;
    return {
      get current() {
        return current;
      },
      set current(value: TActions | null) {
        current = value;
        if (userRef) userRef.current = value;
      },
    };
  }, [userRef]);
}

/**
 * For roots whose Base UI actions have no `close()` (Select, Combobox): own the
 * open state (controlled or uncontrolled) so the popup can close the root. Pass
 * the returned `open` and `onOpenChange` to the Base UI root and the returned
 * `actionsRef` to `ActivityHideProvider`.
 */
function useOverlayOpenState<TDetails>(props: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean, details: TDetails) => void;
}) {
  const { open: openProp, defaultOpen = false, onOpenChange } = props;
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolled;

  const openRef = React.useRef(open);
  openRef.current = open;
  const onOpenChangeRef = React.useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;

  const handleOpenChange = React.useCallback(
    (next: boolean, details: TDetails) => {
      // Let the consumer cancel the change first, as Base UI does.
      onOpenChangeRef.current?.(next, details);
      const canceled = (details as { isCanceled?: boolean } | undefined)
        ?.isCanceled;
      if (!canceled) setUncontrolled(next);
    },
    [],
  );

  const actionsRef = React.useMemo<OverlayActionsRef>(
    () => ({
      current: {
        close: () => {
          if (!openRef.current) return;
          // Base UI does not expose a way to build real event details, so this
          // mirrors their shape, with a working `cancel()`.
          let canceled = false;
          let propagation = false;
          handleOpenChange(false, {
            reason: 'none',
            event: new Event('activity-hide'),
            cancel() {
              canceled = true;
            },
            allowPropagation() {
              propagation = true;
            },
            get isCanceled() {
              return canceled;
            },
            get isPropagationAllowed() {
              return propagation;
            },
          } as unknown as TDetails);
        },
      },
    }),
    [handleOpenChange],
  );

  return { open, onOpenChange: handleOpenChange, actionsRef };
}

type DetachHandlers = {
  /** Called once when a hide is detected. */
  onHide?: () => void;
  /** Called when the node re-attaches after having been hidden. */
  onShow?: () => void;
};

/** Shared ref logic: composes the caller's ref and detects Activity hides. */
function useActivityAwareRef<T extends HTMLElement>(
  userRef: React.Ref<T> | undefined,
  handlers: DetachHandlers,
) {
  const handlersRef = React.useRef(handlers);
  handlersRef.current = handlers;
  const currentRef = React.useRef<T | null>(null);
  // Cleanup returned by the caller's ref callback. Kept across invocations so
  // it runs exactly once whether detachment arrives as `null` or as our own
  // returned cleanup.
  const userCleanupRef = React.useRef<void | (() => void)>(undefined);
  const userAttachedRef = React.useRef(false);

  return React.useCallback(
    (node: T | null) => {
      const detachUser = () => {
        if (!userAttachedRef.current) return;
        userAttachedRef.current = false;
        const cleanup = userCleanupRef.current;
        userCleanupRef.current = undefined;
        if (typeof cleanup === 'function') cleanup();
        else if (typeof userRef === 'function') userRef(null);
        else if (userRef) (userRef as React.RefObject<T | null>).current = null;
      };

      const onDetach = (detached: T) => {
        detachUser();
        if (currentRef.current === detached) currentRef.current = null;
        delete detached.dataset.qbdsAttached;
        queueMicrotask(() => {
          // Unmounted: node is gone. Nothing to do.
          if (!detached.isConnected) return;
          // Re-attached (StrictMode double attach, re-render): still live.
          if (detached.dataset.qbdsAttached === 'true') return;
          hideNode(detached);
          handlersRef.current.onHide?.();
        });
      };

      // Base UI may merge refs and call them with `null` instead of using the
      // cleanup form, so both detach paths are handled.
      if (!node) {
        const prev = currentRef.current;
        if (prev) onDetach(prev);
        else detachUser();
        return;
      }

      // Attach (a re-attach without a detach first releases the old one).
      detachUser();
      userAttachedRef.current = true;
      if (typeof userRef === 'function') {
        userCleanupRef.current = userRef(node) as void | (() => void);
      } else if (userRef) {
        (userRef as React.RefObject<T | null>).current = node;
      }

      currentRef.current = node;
      node.dataset.qbdsAttached = 'true';
      if (node.dataset.hiddenWithBody !== undefined) {
        // Shown again after an Activity hide. The node stays hidden until the
        // close unmounts it, or is restored if the close is not accepted.
        queueMicrotask(() => {
          handlersRef.current.onShow?.();
          restoreIfStillOpen(node);
        });
      }

      return () => onDetach(node);
    },
    [userRef],
  );
}

/** Ref callback for the popup node. Compose with the caller's ref. */
function usePopupActivityRef<T extends HTMLElement>(userRef?: React.Ref<T>) {
  const actionsRef = React.useContext(ActivityHideContext);
  const close = () => actionsRef?.current?.close();
  return useActivityAwareRef<T>(userRef, { onHide: close, onShow: close });
}

/**
 * For a backdrop rendered beside the popup (Dialog, Sheet). It hides itself
 * with the popup; the popup closes the root, which unmounts the backdrop.
 */
function useBackdropActivityRef<T extends HTMLElement>(userRef?: React.Ref<T>) {
  return useActivityAwareRef<T>(userRef, {});
}

export {
  ActivityHideProvider,
  useBackdropActivityRef,
  useOverlayActionsRef,
  useOverlayOpenState,
  usePopupActivityRef,
};
