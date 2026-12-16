'use client';

import * as React from 'react';

type Layer = {
  order: number;
  onEscape?: (event: KeyboardEvent) => void;
  isOpen?: () => boolean;
};

const layers: Layer[] = [];
let lastOrder = 0;

// Orders handed out during the current task, cleared once it ends.
let taskOrders: number[] = [];
let taskResetScheduled = false;

const nextOrder = () => {
  const order = ++lastOrder;
  taskOrders.push(order);

  if (!taskResetScheduled) {
    taskResetScheduled = true;
    setTimeout(() => {
      taskOrders = [];
      taskResetScheduled = false;
    }, 0);
  }

  return order;
};

// A popup that reopens ranks below the layers that mounted in the same task:
// they render inside it, so they belong above it, but their order was handed
// out during render, before the DOM change that tells us it reopened.
const reopenOrder = (current: number) => {
  const mounted = taskOrders.filter(order => order !== current);

  return mounted.length ? Math.min(...mounted) - 0.5 : nextOrder();
};

function onKeyDown(event: KeyboardEvent) {
  if (event.key !== 'Escape' || event.defaultPrevented) return;
  if (event.isComposing) return;

  for (let i = layers.length - 1; i >= 0; i--) {
    const layer = layers[i];
    if (layer.isOpen && !layer.isOpen()) continue;
    layer.onEscape?.(event);
    return;
  }
}

const sortLayers = () => layers.sort((a, b) => a.order - b.order);

function addLayer(layer: Layer) {
  layers.push(layer);
  sortLayers();
  if (layers.length === 1) window.addEventListener('keydown', onKeyDown, true);

  return () => {
    const index = layers.indexOf(layer);
    if (index !== -1) layers.splice(index, 1);
    if (layers.length === 0) {
      window.removeEventListener('keydown', onKeyDown, true);
    }
  };
}

function EscapeLayer({
  onEscape,
}: {
  onEscape?: (event: KeyboardEvent) => void;
}) {
  const [order] = React.useState(nextOrder);
  const onEscapeRef = React.useRef(onEscape);
  onEscapeRef.current = onEscape;
  const hasHandler = onEscape !== undefined;
  const marker = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    const parent = marker.current?.parentElement;
    const layer: Layer = {
      order,
      onEscape: hasHandler ? event => onEscapeRef.current?.(event) : undefined,
      isOpen: hasHandler
        ? undefined
        : () => Boolean(parent?.querySelector('[data-open]')),
    };
    const remove = addLayer(layer);
    if (!parent || !layer.isOpen) return remove;

    let wasOpen = layer.isOpen();
    const observer = new MutationObserver(() => {
      const isOpen = layer.isOpen?.() ?? true;
      if (isOpen && !wasOpen) {
        layer.order = reopenOrder(layer.order);
        sortLayers();
      }
      wasOpen = isOpen;
    });
    observer.observe(parent, {
      subtree: true,
      attributes: true,
      attributeFilter: ['data-open'],
    });

    return () => {
      observer.disconnect();
      remove();
    };
  }, [order, hasHandler]);

  return hasHandler ? null : <span ref={marker} hidden />;
}

type OpenChangeHandler<TDetails> = (open: boolean, details: TDetails) => void;

type EscapeOwner = {
  popup: React.RefObject<HTMLElement | null>;
  trigger: React.RefObject<HTMLElement | null>;
};

const EscapeOwnerContext = React.createContext<EscapeOwner | null>(null);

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
  const trigger = React.useRef<HTMLElement | null>(null);
  const owner = React.useMemo(() => ({ popup, trigger }), []);

  const onOpenChangeRef = React.useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;

  const handleOpenChange = React.useCallback<OpenChangeHandler<TDetails>>(
    (next, details) => {
      onOpenChangeRef.current?.(next, details);
      if ((details as { isCanceled?: boolean } | null)?.isCanceled) return;
      setUncontrolled(next);
    },
    [],
  );

  const onEscape = React.useCallback((event: KeyboardEvent) => {
    const { target } = event;
    if (
      target instanceof Node &&
      (popup.current?.contains(target) || trigger.current?.contains(target))
    ) {
      return;
    }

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

    onOpenChangeRef.current?.(false, details as unknown as TDetails);
    if (!canceled) setUncontrolled(false);
    if (!propagationAllowed) event.stopPropagation();
  }, []);

  return {
    open,
    onOpenChange: handleOpenChange,
    owner,
    layer: open && canClose ? onEscape : null,
  };
}

function EscapeDismissRoot({
  state,
  children,
}: {
  state: Pick<ReturnType<typeof useEscapeDismiss>, 'owner' | 'layer'>;
  children: React.ReactNode;
}) {
  return (
    <EscapeOwnerContext.Provider value={state.owner}>
      {state.layer && <EscapeLayer onEscape={state.layer} />}
      {children}
    </EscapeOwnerContext.Provider>
  );
}

function useEscapeRef<T extends HTMLElement>(
  part: 'popup' | 'trigger',
  userRef?: React.Ref<T>,
) {
  const owner = React.useContext(EscapeOwnerContext);
  const target = owner?.[part];

  return React.useCallback(
    (node: T | null) => {
      if (target) target.current = node;

      let cleanup: void | (() => void);
      if (typeof userRef === 'function') cleanup = userRef(node);
      else if (userRef) (userRef as React.RefObject<T | null>).current = node;

      return () => {
        if (target) target.current = null;
        if (typeof cleanup === 'function') cleanup();
        else if (typeof userRef === 'function') userRef(null);
        else if (userRef) (userRef as React.RefObject<T | null>).current = null;
      };
    },
    [target, userRef],
  );
}

export { EscapeDismissRoot, EscapeLayer, useEscapeDismiss, useEscapeRef };
